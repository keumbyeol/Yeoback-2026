"""여백(YeoBack) Python AI 서버 진입점."""

from dotenv import load_dotenv
from fastapi import FastAPI

load_dotenv()

from router_ai import router as ai_router
from router_planner import router as planner_router

app = FastAPI(title="여백(YeoBack) AI 추천 서버")

# 기존 AI 일정 자동 생성 및 지역 조회 API
app.include_router(ai_router)

# 신규 플래너 기반 AI 챗봇 (내부 인증 필요)
app.include_router(planner_router)


@app.get("/")
def root():
    return {"message": "여백 파이썬 AI 서버가 정상 구동 중입니다."}
