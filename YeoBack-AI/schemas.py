from pydantic import BaseModel
from typing import List


#스프링 부트에서 넘겨주는 AI 일정 생성 요청 데이터 모델
class TravelPlanRequest(BaseModel):
    region: str
    totalDays: int
    budgetRange: str
    styles:List[str]

#타임라인에 매핑될 데이터
class RecommendedPlace(BaseModel):
    dayNumber:int
    travelOrder:int
    placeName:str
    location:str
    admissionFee: str
    seasonTip: str     
    recommendFood: str  
    clothingGuide: str


class AIPlanResponse(BaseModel):
    recommendedDetails: List[RecommendedPlace]