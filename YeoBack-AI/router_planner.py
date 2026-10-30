"""여백 플래너 AI 챗봇 내부 API.

Spring Boot가 JWT 인증 및 플래너 접근 권한을 검증한 뒤 호출합니다.
Python 서버는 별도의 내부 공유 비밀키도 확인하고 DB 조회 권한을 재검증합니다.
사용자 승인 전에는 DB를 수정하지 않습니다.
"""

import hmac
import logging
import os
from typing import Literal, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import SessionLocal
from planner_ai import PlannerChatResult, chat_about_planner
from planner_context import PlannerNotFoundError, get_planner_context

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/ai/planner", tags=["Planner AI Chat"])


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class PlannerChatRequest(BaseModel):
    plannerId: int = Field(ge=1)
    userId: int = Field(ge=1, description="Spring Boot가 인증한 사용자 ID. 클라이언트 값을 그대로 전달하면 안 됨")
    message: str = Field(min_length=1, max_length=3000)
    history: list[ChatHistoryMessage] = Field(default_factory=list, max_length=10)


def verify_internal_key(x_internal_ai_key: Optional[str] = Header(default=None)) -> None:
    expected = os.getenv("AI_INTERNAL_API_KEY")
    if not expected:
        logger.error("AI_INTERNAL_API_KEY 환경변수가 설정되지 않았습니다.")
        raise HTTPException(status_code=503, detail="내부 AI 인증 설정이 완료되지 않았습니다.")
    if not x_internal_ai_key or not hmac.compare_digest(x_internal_ai_key, expected):
        raise HTTPException(status_code=401, detail="내부 AI API 인증에 실패했습니다.")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "/chat",
    response_model=PlannerChatResult,
    dependencies=[Depends(verify_internal_key)],
    summary="인증된 플래너의 현재 일정을 바탕으로 AI와 대화",
)
def planner_chat(request: PlannerChatRequest, db: Session = Depends(get_db)) -> PlannerChatResult:
    try:
        planner = get_planner_context(
            db=db,
            planner_id=request.plannerId,
            user_id=request.userId,
        )
    except PlannerNotFoundError as exc:
        # 존재 여부를 구별해서 노출하지 않음
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("플래너 컨텍스트 조회 실패: plannerId=%s", request.plannerId)
        raise HTTPException(status_code=500, detail="플래너 정보를 불러오지 못했습니다.") from exc

    try:
        return chat_about_planner(
            planner=planner,
            message=request.message,
            history=[item.model_dump() for item in request.history],
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Gemini 플래너 챗봇 호출 실패: plannerId=%s", request.plannerId)
        raise HTTPException(status_code=502, detail="AI 답변을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.") from exc
