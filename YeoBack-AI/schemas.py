from typing import List, Optional

from pydantic import BaseModel, Field


# =========================================================
# Spring Boot -> Python : 기존 AI 일정 생성 요청
# =========================================================

class TravelPlanRequest(BaseModel):
    place: str = Field(min_length=1, description="여행 지역")
    duration: int = Field(ge=1, description="여행 기간(일수)")
    themes: List[str] = Field(default_factory=list, description="여행 테마")


# =========================================================
# Gemini -> Python : 기존 AI 일정 생성 결과
# =========================================================

class AIRecommendedPlace(BaseModel):
    dayNumber: int
    travelOrder: int
    placeType: str
    placeId: int
    duration: Optional[str] = None
    price: Optional[str] = None
    currency: Optional[str] = "₩"
    memo: Optional[str] = None


class AIPlanResponse(BaseModel):
    recommendedDetails: List[AIRecommendedPlace]


# =========================================================
# Python -> Spring Boot -> React : 기존 추천 장소
# =========================================================

class RecommendedPlace(BaseModel):
    dayNumber: int
    travelOrder: int
    placeType: str
    placeId: int
    title: str
    location: Optional[str] = None
    imageUrl: Optional[str] = None
    duration: Optional[str] = None
    price: Optional[str] = None
    currency: Optional[str] = "₩"
    memo: Optional[str] = None


class FinalAIPlanResponse(BaseModel):
    status: str
    place: Optional[str] = None
    duration: Optional[int] = None
    recommendedDetails: List[RecommendedPlace] = Field(default_factory=list)
    message: Optional[str] = None


# =========================================================
# 플래너 컨텍스트 : 공동 여행 참여자
# planner_member 테이블 기준
# =========================================================

class PlannerMemberContext(BaseModel):
    memberId: int
    userId: int
    role: str = Field(description="OWNER 또는 MEMBER")


# =========================================================
# 플래너 컨텍스트 : 일정 상세
# travel_detail + places/restaurants/accommodations 기준
#
# placeType/placeId는 직접 추가 일정에서 null일 수 있음.
# 좌표는 장소 DB에서 확인되는 경우에만 채움.
# =========================================================

class PlannerDetailContext(BaseModel):
    detailId: int
    dayNumber: Optional[int] = None
    travelOrder: Optional[int] = None
    time: Optional[str] = None

    placeType: Optional[str] = None
    placeId: Optional[int] = None

    # 표시용 장소 정보: 기존 장소 DB 또는 사용자 직접 입력값
    title: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None
    imageUrl: Optional[str] = None

    # travel_detail 원본 정보
    duration: Optional[str] = None
    price: Optional[str] = None
    currency: Optional[str] = None
    memo: Optional[str] = None
    customTitle: Optional[str] = None
    customLocation: Optional[str] = None
    customTag: Optional[str] = None
    customImageUrl: Optional[str] = None


# =========================================================
# 플래너 컨텍스트 : 날짜별 일정
# =========================================================

class PlannerDayContext(BaseModel):
    dayNumber: int = Field(ge=1)
    date: Optional[str] = Field(
        default=None,
        description="해당 일차의 날짜 (YYYY-MM-DD). 시작일이 없으면 null",
    )
    details: List[PlannerDetailContext] = Field(default_factory=list)


# =========================================================
# 플래너 컨텍스트 : 여행 전체
# planners + planner_themes + planner_member + travel_detail
# =========================================================

class PlannerContext(BaseModel):
    plannerId: int
    title: str
    userId: int = Field(description="플래너 생성자 ID")
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    region: Optional[str] = None
    shared: bool = False
    companionType: Optional[str] = None
    totalBudget: Optional[int] = None
    noteContent: Optional[str] = None
    coverImageUrl: Optional[str] = None
    themes: List[str] = Field(default_factory=list)
    members: List[PlannerMemberContext] = Field(default_factory=list)
    days: List[PlannerDayContext] = Field(default_factory=list)


# =========================================================
# 플래너 컨텍스트 조회 결과
# 현재 단계: 데이터 조회/직렬화 전용. AI 수정은 수행하지 않음.
# =========================================================

class PlannerContextResponse(BaseModel):
    status: str = Field(description="success 또는 error")
    planner: Optional[PlannerContext] = None
    message: Optional[str] = None
