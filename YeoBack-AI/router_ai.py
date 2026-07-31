import os
import json

from fastapi import APIRouter
from google import genai
from google.genai import types

from schemas import (
    TravelPlanRequest,
    AIPlanResponse,
    FinalAIPlanResponse,
)
from database import SessionLocal
from models import Place, Restaurant, Accommodation


router = APIRouter(prefix="/api/ai", tags=["AI 일정"])

API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=API_KEY) if API_KEY else None


@router.post("/generate-plan")
def generate_travel_plan(request_data: TravelPlanRequest):

    print(
        f"🤖 AI 일정 요청 수신 -> "
        f"장소: {request_data.place}, "
        f"기간: {request_data.duration}일, "
        f"일행: {request_data.companions}, "
        f"테마: {request_data.themes}, "
        f"여행 강도: {request_data.travelIntensity}, "
        f"예산: {request_data.budget}"
    )

    if not client:
        return {
            "status": "error",
            "message": "Gemini API key가 누락되었습니다."
        }

    db = SessionLocal()

    try:
        # ==================================================
        # 1. 지역에 해당하는 DB 데이터 조회
        # ==================================================

        places = (
            db.query(Place)
            .filter(Place.address.contains(request_data.place))
            .all()
        )

        restaurants = (
            db.query(Restaurant)
            .filter(Restaurant.address.contains(request_data.place))
            .all()
        )

        accommodations = (
            db.query(Accommodation)
            .filter(Accommodation.address.contains(request_data.place))
            .all()
        )

        print(
            f"📍 DB 조회 결과 -> "
            f"관광지: {len(places)}, "
            f"식당: {len(restaurants)}, "
            f"숙소: {len(accommodations)}"
        )

        # ==================================================
        # 2. Gemini에게 전달할 후보 데이터
        # ==================================================

        candidates = []

        for place in places:
            candidates.append({
                "placeType": "PLACE",
                "placeId": place.place_id,
                "name": place.place_name,
                "address": place.address,
                "category": place.category,
                "latitude": place.latitude,
                "longitude": place.longitude,
            })

        for restaurant in restaurants:
            candidates.append({
                "placeType": "RESTAURANT",
                "placeId": restaurant.res_id,
                "name": restaurant.res_name,
                "address": restaurant.address,
                "category": restaurant.category,
                "latitude": restaurant.latitude,
                "longitude": restaurant.longitude,
            })

        for accommodation in accommodations:
            candidates.append({
                "placeType": "ACCOMMODATION",
                "placeId": accommodation.acc_id,
                "name": accommodation.acc_name,
                "address": accommodation.address,
                "category": accommodation.category,
                "latitude": accommodation.latitude,
                "longitude": accommodation.longitude,
            })

        if not candidates:
            return {
                "status": "error",
                "message": f"{request_data.place} 지역의 장소 데이터가 없습니다."
            }

        # ==================================================
        # 3. Gemini Prompt
        # ==================================================

        candidates_json = json.dumps(
            candidates,
            ensure_ascii=False
        )

        prompt = f"""
당신은 대한민국 국내여행 일정 추천 AI입니다.

여행 조건:
- 장소: {request_data.place}
- 기간: {request_data.duration}일
- 일행: {request_data.companions}
- 테마: {', '.join(request_data.themes)}
- 여행 강도: {request_data.travelIntensity}
- 예산: {request_data.budget}

아래 DB 후보 중에서만 장소를 선택하세요.

[DB 후보]
{candidates_json}

규칙:
1. DB에 존재하는 placeType과 placeId만 사용하세요.
2. 새로운 장소를 만들어내지 마세요.
3. 여행 조건과 이동 동선을 고려하세요.
4. PLACE, RESTAURANT, ACCOMMODATION을 적절히 배치하세요.
5. 총 {request_data.duration}일 일정을 모두 구성하세요.
6. dayNumber는 1부터 시작하세요.
7. travelOrder는 하루마다 1부터 시작하세요.
8. duration은 예상 체류 시간입니다.
9. price는 예상 비용입니다. 정확히 알 수 없으면 빈 문자열로 작성하세요.
10. currency는 "₩"을 사용하세요.
11. memo는 짧은 추천 이유만 작성하세요.

중요:
title, location, imageUrl은 생성하지 않습니다.
장소의 실제 정보는 Python 서버가 DB에서 가져옵니다.
"""

        # ==================================================
        # 4. Gemini 호출
        # ==================================================

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AIPlanResponse,
            ),
        )

        ai_result = json.loads(response.text)

        # ==================================================
        # 5. Gemini 결과 검증
        # ==================================================

        recommended_details = ai_result["recommendedDetails"]

        valid_candidates = {
            (item["placeType"], item["placeId"])
            for item in candidates
        }

        valid_details = []

        for item in recommended_details:

            key = (
                item["placeType"],
                item["placeId"]
            )

            if key not in valid_candidates:
                print(
                    f"⚠️ 존재하지 않는 장소 제외: "
                    f"{item['placeType']} / {item['placeId']}"
                )
                continue

            valid_details.append(item)

        # ==================================================
        # 6. DB에서 실제 장소 정보 조회해서 붙이기
        # ==================================================

        final_details = []

        for item in valid_details:

            place_type = item["placeType"]
            place_id = item["placeId"]

            title = None
            location = None
            image_url = None

            if place_type == "PLACE":

                place = db.query(Place).filter(
                    Place.place_id == place_id
                ).first()

                if place:
                    title = place.place_name
                    location = place.address
                    image_url = place.place_image_url

            elif place_type == "RESTAURANT":

                restaurant = db.query(Restaurant).filter(
                    Restaurant.res_id == place_id
                ).first()

                if restaurant:
                    title = restaurant.res_name
                    location = restaurant.address
                    image_url = restaurant.place_image_url

            elif place_type == "ACCOMMODATION":

                accommodation = db.query(Accommodation).filter(
                    Accommodation.acc_id == place_id
                ).first()

                if accommodation:
                    title = accommodation.acc_name
                    location = accommodation.address
                    image_url = accommodation.place_image_url

            # DB에서 해당 장소를 찾지 못한 경우 제외
            if title is None:
                print(
                    f"⚠️ DB에서 장소를 찾을 수 없음: "
                    f"{place_type} / {place_id}"
                )
                continue

            final_details.append({
                "dayNumber": item["dayNumber"],
                "travelOrder": item["travelOrder"],

                "placeType": place_type,
                "placeId": place_id,

                "title": title,
                "location": location,
                "imageUrl": image_url,

                "duration": item.get("duration"),
                "price": item.get("price"),
                "currency": item.get("currency", "₩"),

                "memo": item.get("memo"),
            })

        # ==================================================
        # 7. 최종 응답
        # ==================================================

        return {
            "status": "success",
            "place": request_data.place,
            "duration": request_data.duration,
            "recommendedDetails": final_details,
        }

    except Exception as e:

        print(f"❌ AI 일정 생성 오류: {e}")

        return {
            "status": "error",
            "message": str(e),
        }

    finally:
        db.close()