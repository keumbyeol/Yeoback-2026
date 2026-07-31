from pydantic import BaseModel
from typing import List, Optional


# =========================================================
# Spring Boot → Python AI 서버
# =========================================================

class TravelPlanRequest(BaseModel):
    place: str
    duration: int
    companions: str
    themes: List[str]
    travelIntensity: str
    budget: str


# =========================================================
# Gemini → Python
#
# Gemini는 DB에 있는 장소를 선택하고
# 일정에 필요한 AI 정보만 결정한다.
# =========================================================

class AIRecommendedPlace(BaseModel):
    dayNumber: int
    travelOrder: int

    # 실제 DB 데이터 식별
    placeType: str
    placeId: int

    # AI가 결정하는 정보
    duration: Optional[str] = None
    price: Optional[str] = None
    currency: Optional[str] = "₩"

    # TravelDetail.memo에 저장할 내용
    memo: Optional[str] = None


class AIPlanResponse(BaseModel):
    recommendedDetails: List[AIRecommendedPlace]


# =========================================================
# Python → Spring Boot → React Native
#
# DB에서 실제 장소 정보를 조회해서 붙인 최종 응답
# =========================================================

class RecommendedPlace(BaseModel):
    dayNumber: int
    travelOrder: int

    # 실제 DB 식별
    placeType: str
    placeId: int

    # DB에서 가져오는 실제 정보
    title: str
    location: Optional[str] = None
    imageUrl: Optional[str] = None

    # Gemini가 결정
    duration: Optional[str] = None
    price: Optional[str] = None
    currency: Optional[str] = "₩"

    # TravelDetail.memo
    memo: Optional[str] = None


class FinalAIPlanResponse(BaseModel):
    recommendedDetails: List[RecommendedPlace]