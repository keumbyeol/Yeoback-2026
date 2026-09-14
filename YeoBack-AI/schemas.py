from typing import List, Optional

from pydantic import (
    BaseModel,
    Field,
)


# =========================================================
# Spring Boot -> Python
# =========================================================

class TravelPlanRequest(BaseModel):
    place: str
    duration: int

    companions: str

    themes: List[str] = Field(
        default_factory=list
    )

    travelIntensity: str

    budget: Optional[str] = "상관없음"


# =========================================================
# Gemini -> Python
#
# Gemini가 직접 생성하는 데이터.
#
# 실제 이름 / 주소 / 이미지 정보는 생성하지 않는다.
# =========================================================

class AIRecommendedPlace(BaseModel):
    dayNumber: int

    travelOrder: int

    # 실제 DB 장소
    placeType: str
    placeId: int

    # AI가 일정에 따라 판단
    duration: Optional[str] = None

    price: Optional[str] = None

    currency: Optional[str] = "₩"

    # 짧은 추천 이유
    memo: Optional[str] = None


class AIPlanResponse(BaseModel):
    recommendedDetails: List[
        AIRecommendedPlace
    ]


# =========================================================
# Python -> Spring -> React Native
# =========================================================

class RecommendedPlace(BaseModel):
    dayNumber: int

    travelOrder: int

    placeType: str
    placeId: int

    # DB 실제 데이터
    title: str

    location: Optional[str] = None

    imageUrl: Optional[str] = None

    # Gemini 생성 데이터
    duration: Optional[str] = None

    price: Optional[str] = None

    currency: Optional[str] = "₩"

    memo: Optional[str] = None


# =========================================================
# 최종 API 응답
# =========================================================

class FinalAIPlanResponse(BaseModel):
    status: str

    place: Optional[str] = None

    duration: Optional[int] = None

    recommendedDetails: List[
        RecommendedPlace
    ] = Field(
        default_factory=list
    )

    message: Optional[str] = None