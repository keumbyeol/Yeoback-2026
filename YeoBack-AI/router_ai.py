import os
import json
from datetime import datetime
from fastapi import APIRouter
from google import genai    
from google.genai import types
from schemas import TravelPlanRequest, AIPlanResponse


router = APIRouter(prefix="/api/ai", tags=["AI 일정"])

API_KEY = os.getenv("GEMINI_API_KEY")
client=genai.Client(api_key=API_KEY) if API_KEY else None

@router.post("/generate-plan")
def generate_travel_plan(request_data: TravelPlanRequest):
    print(f"🤖 AI 일정 요청 수신 -> 지역: {request_data.region}, 기간: {request_data.totalDays}일, 예산:{request_data.budgetRange}원, 스타일: {request_data.styles}")

   
    current_date = datetime.now().strftime("%Y년 %m월 %d일")

  
    prompt = (
        f"기준 현재 날짜는 {current_date} 입니다.\n"
        f"사용자가 {request_data.region}으로 {request_data.totalDays}일 동안 여행을 가고 싶어해.\n"
        f"사용자가 지정한 {request_data.budgetRange} 범위 내에서 벗어나지 않은 예산을 써야해.\n"
        f"선택한 여행 스타일은 {', '.join(request_data.styles)} 야.\n\n"
        f"🎯 [필수 반영 요청 사항]\n"
        f"1. 현재 날짜({current_date})의 계절감과 날씨적 특성을 각 장소 추천에 적극 반영해줘.\n"
        f"2. 각 장소의 정확한 위치(상세 구역이나 주소)와 입장료 정보(금액 또는 무료)를 포함해줘.\n"
        f"3. 'seasonTip', 'recommendFood', 'clothingGuide' 이 3가지 필드는 절대 '줍니다', '추천합니다' 같은 장황한 설명이나 종결 어미를 쓰지 마.\n"
        f"   핵심 단어/키워드로만 짧게 딱 끊어서 작성해줘.\n\n"
        f"📢 [출력 예시 포맷 (반드시 이 스타일을 따를 것)]\n"
        f"- seasonTip 예시: \"전통 거리\" 또는 \"저녁 야경 명소\"\n"
        f"- recommendFood 예시: \"녹차 젤라또\" 또는 \"돈코츠 라멘\"\n"
        f"- clothingGuide 예시: \"산뜻한 봄옷\" 또는 \"가벼운 가디건\"\n\n"
        f"이 조건들에 맞는 최적의 동선과 일정을 일차별 순서에 맞게 짜줘."
    )

    try:
        if not client:
            raise Exception("Gemini API key가 누락되었습니다.")
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AIPlanResponse,
            ),
        )

        json_result = json.loads(response.text)

        return {
            "status": "success",
            "region": request_data.region,
            "totalDays": request_data.totalDays,
            "recommendedDetails": json_result["recommendedDetails"]
        }
        
    except Exception as e:
        print(f"오류 발생 : {e}")
        return {"status": "error", "message": str(e)}