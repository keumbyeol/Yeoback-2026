import json
import os
from collections import Counter

from fastapi import APIRouter

from google import genai
from google.genai import types

from database import SessionLocal

from models import (
    Accommodation,
    Place,
    Restaurant,
)

from schemas import (
    AIPlanResponse,
    TravelPlanRequest,
)


# =========================================================
# Router
# =========================================================

router = APIRouter(
    prefix="/api/ai",
    tags=["AI 일정"],
)


# =========================================================
# Gemini
# =========================================================

API_KEY = os.getenv(
    "GEMINI_API_KEY"
)

client = (
    genai.Client(
        api_key=API_KEY
    )
    if API_KEY
    else None
)


# =========================================================
# 장소 타입 축약
#
# Gemini 입력 토큰 절약을 위해
# 후보에는 P / R / A 사용
# =========================================================

TYPE_TO_SHORT = {
    "PLACE": "P",
    "RESTAURANT": "R",
    "ACCOMMODATION": "A",
}

SHORT_TO_TYPE = {
    "P": "PLACE",
    "R": "RESTAURANT",
    "A": "ACCOMMODATION",
}


# =========================================================
# 테마별 의미
# =========================================================

THEME_RULES = {
    "자연":
        "공원, 해변, 산, 숲, 호수, 자연경관을 우선한다.",

    "맛집":
        "식사 시간에 지역 음식점과 식당 방문 비중을 높인다.",

    "쇼핑":
        "시장, 상권, 쇼핑거리, 쇼핑시설 방문을 우선한다.",

    "역사/문화":
        "유적, 전통공간, 박물관, 미술관, 문화시설을 우선한다.",

    "액티비티":
        "체험, 레저, 스포츠 등 활동적인 장소를 우선한다.",

    "힐링":
        "자연, 산책, 휴식 장소를 우선하고 이동을 줄인다.",

    "야경":
        "전망, 야간 산책, 야경에 적합한 장소를 저녁 일정에 우선한다.",

    "카페":
        "카페, 커피, 디저트와 휴식 장소의 비중을 높인다.",
}


# =========================================================
# 테마별 Python 후보 검색 키워드
# =========================================================

THEME_KEYWORDS = {
    "자연": [
        "공원",
        "해변",
        "해수욕장",
        "산",
        "숲",
        "수목원",
        "호수",
        "강",
        "계곡",
        "섬",
        "정원",
        "생태",
        "자연",
        "둘레길",
        "올레",
    ],

    "맛집": [
        "맛집",
        "한식",
        "식당",
        "음식",
        "요리",
        "횟집",
        "고기",
        "국밥",
        "시장",
    ],

    "쇼핑": [
        "시장",
        "백화점",
        "쇼핑",
        "아울렛",
        "몰",
        "상가",
        "거리",
    ],

    "역사/문화": [
        "박물관",
        "미술관",
        "문화",
        "역사",
        "유적",
        "궁",
        "성",
        "사찰",
        "전통",
        "기념관",
        "전시",
    ],

    "액티비티": [
        "체험",
        "레저",
        "스포츠",
        "놀이",
        "테마파크",
        "서핑",
        "카약",
        "승마",
        "짚라인",
        "클라이밍",
    ],

    "힐링": [
        "산책",
        "공원",
        "숲",
        "정원",
        "휴양",
        "온천",
        "스파",
        "자연",
        "힐링",
    ],

    "야경": [
        "전망",
        "타워",
        "야경",
        "대교",
        "해변",
        "광장",
        "공원",
        "산",
    ],

    "카페": [
        "카페",
        "커피",
        "디저트",
        "베이커리",
        "브런치",
        "tea",
        "coffee",
    ],
}


# =========================================================
# 여행 강도 규칙
# =========================================================

INTENSITY_RULES = {
    "휴식":
        "하루 3개 안팎. 이동을 최소화하고 휴식 시간을 충분히 둔다.",

    "산책":
        "하루 3~4개. 산책, 카페, 동네 구경 중심으로 여유롭게 구성한다.",

    "보통":
        "하루 4~5개. 관광과 휴식의 균형을 맞춘다.",

    "관광":
        "하루 5개 안팎. 대표 관광지를 적극적으로 방문한다.",

    "정복":
        "하루 5~6개. 아침부터 저녁까지 알차게 구성하되 무리한 이동은 피한다.",
}


# =========================================================
# 동행 규칙
# =========================================================

COMPANION_RULES = {
    "혼자":
        "혼자 이동하고 이용하기 편한 일정을 우선한다.",

    "친구":
        "관광, 음식, 체험을 균형 있게 구성한다.",

    "가족":
        "다양한 연령이 함께 이용하기 좋고 이동이 무리하지 않게 구성한다.",

    "부모님과":
        "장시간 도보와 촘촘한 이동을 줄이고 휴식 시간을 충분히 둔다.",

    "아이와":
        "어린이가 방문하기 부담 없는 장소와 짧은 이동 동선을 우선한다.",

    "연인":
        "산책, 풍경, 식사, 카페, 야경을 적절히 포함한다.",

    "동료/선후배":
        "여러 명이 함께 방문하고 식사하기 편한 장소를 우선한다.",

    "반려 동물":
        "반려동물 출입 가능 여부를 임의로 단정하지 않고 야외 장소 비중만 고려한다.",
}


# =========================================================
# 광역 지역
# =========================================================

BROAD_REGIONS = {
    "경기",
    "강원",
    "충청",
    "전라",
    "경상",
    "제주",
}


# =========================================================
# 문자열 Helper
# =========================================================

def clean_text(value):
    if value is None:
        return ""

    return str(value).strip()


def normalized_text(value):
    return clean_text(
        value
    ).lower()


# =========================================================
# Gemini용 짧은 주소
#
# 서울특별시 종로구 사직로 ...
# ->
# 서울특별시 종로구
# =========================================================

def compact_address(
    address,
):
    address = clean_text(
        address
    )

    if not address:
        return ""

    parts = address.split()

    return " ".join(
        parts[:2]
    )


# =========================================================
# 주소 2차 행정구역
#
# 경기도 수원시 ...
# ->
# 수원시
# =========================================================

def get_subregion(
    address,
):
    address = clean_text(
        address
    )

    if not address:
        return ""

    parts = address.split()

    if len(parts) >= 2:
        return parts[1]

    return ""


# =========================================================
# 사용 가능한 지역 조회
# =========================================================

@router.get("/regions")
def get_available_regions():

    db = SessionLocal()

    try:
        regions = set()

        # 관광지
        for (address,) in (
            db.query(
                Place.address
            )
            .filter(
                Place.address.isnot(None)
            )
            .all()
        ):
            address = clean_text(
                address
            )

            if len(address) >= 2:
                regions.add(
                    address[:2]
                )

        # 식당
        for (address,) in (
            db.query(
                Restaurant.address
            )
            .filter(
                Restaurant.address.isnot(None)
            )
            .all()
        ):
            address = clean_text(
                address
            )

            if len(address) >= 2:
                regions.add(
                    address[:2]
                )

        # 숙소
        for (address,) in (
            db.query(
                Accommodation.address
            )
            .filter(
                Accommodation.address.isnot(None)
            )
            .all()
        ):
            address = clean_text(
                address
            )

            if len(address) >= 2:
                regions.add(
                    address[:2]
                )

        result = sorted(
            regions
        )

        print(
            "📍 AI 여행 가능 지역:",
            result,
        )

        return {
            "status": "success",
            "regions": result,
        }

    except Exception as e:

        print(
            f"❌ 지역 목록 조회 실패: {e}"
        )

        return {
            "status": "error",
            "regions": [],
            "message": str(e),
        }

    finally:
        db.close()


# =========================================================
# Python 후보 점수 계산
# =========================================================

def calculate_candidate_score(
    candidate,
    themes,
):

    score = 0

    # -----------------------------------------------------
    # 기본 데이터 품질
    # -----------------------------------------------------

    if candidate.get(
        "latitude"
    ) is not None:
        score += 1

    if candidate.get(
        "longitude"
    ) is not None:
        score += 1

    if candidate.get(
        "imageUrl"
    ):
        score += 1

    if candidate.get(
        "category"
    ):
        score += 1

    # -----------------------------------------------------
    # Python 내부 검색용 텍스트
    # -----------------------------------------------------

    search_text = " ".join([
        normalized_text(
            candidate.get(
                "name"
            )
        ),

        normalized_text(
            candidate.get(
                "category"
            )
        ),

        normalized_text(
            candidate.get(
                "description"
            )
        ),

        normalized_text(
            candidate.get(
                "extra"
            )
        ),
    ])

    # -----------------------------------------------------
    # 테마 점수
    # -----------------------------------------------------

    for theme in themes:

        keywords = (
            THEME_KEYWORDS.get(
                theme,
                [],
            )
        )

        matched_count = 0

        for keyword in keywords:

            if (
                keyword.lower()
                in search_text
            ):
                matched_count += 1

        score += min(
            matched_count,
            3,
        ) * 3

        # 맛집 선택
        if (
            theme == "맛집"
            and candidate[
                "placeType"
            ] == "RESTAURANT"
        ):
            score += 4

        # 카페 선택
        if (
            theme == "카페"
            and candidate[
                "placeType"
            ] == "RESTAURANT"
        ):
            score += 1

        # 관광지 비중
        if (
            theme in {
                "자연",
                "쇼핑",
                "역사/문화",
                "액티비티",
                "야경",
            }
            and candidate[
                "placeType"
            ] == "PLACE"
        ):
            score += 1

        # 힐링 시 숙소 비중
        if (
            theme == "힐링"
            and candidate[
                "placeType"
            ] == "ACCOMMODATION"
        ):
            score += 2

    return score


# =========================================================
# 여행 기간별 후보 제한
# =========================================================

def candidate_limits(
    duration,
):

    duration = max(
        1,
        duration,
    )

    place_limit = min(
        30 + duration * 5,
        80,
    )

    restaurant_limit = min(
        20 + duration * 4,
        60,
    )

    accommodation_limit = min(
        8 + duration * 2,
        25,
    )

    return {
        "PLACE":
            place_limit,

        "RESTAURANT":
            restaurant_limit,

        "ACCOMMODATION":
            accommodation_limit,
    }


# =========================================================
# 후보 선택
# =========================================================

def select_candidates(
    candidates,
    themes,
    duration,
):

    limits = candidate_limits(
        duration
    )

    selected = []

    for place_type in [
        "PLACE",
        "RESTAURANT",
        "ACCOMMODATION",
    ]:

        type_candidates = [
            item
            for item in candidates
            if item[
                "placeType"
            ] == place_type
        ]

        for item in type_candidates:

            item["_score"] = (
                calculate_candidate_score(
                    item,
                    themes,
                )
            )

        type_candidates.sort(
            key=lambda item: (
                -item["_score"],
                item["placeId"],
            )
        )

        limit = limits[
            place_type
        ]

        selected.extend(
            type_candidates[
                :limit
            ]
        )

    return selected


# =========================================================
# 광역 지역 집중
# =========================================================

def filter_focus_regions(
    candidates,
    selected_region,
    duration,
):

    if (
        selected_region
        not in BROAD_REGIONS
    ):
        return candidates

    subregion_counter = Counter()

    for item in candidates:

        subregion = (
            get_subregion(
                item.get(
                    "address"
                )
            )
        )

        if subregion:
            subregion_counter[
                subregion
            ] += 1

    if not subregion_counter:
        return candidates

    if duration <= 3:
        focus_count = 1

    elif duration <= 6:
        focus_count = 2

    else:
        focus_count = 3

    focus_regions = {
        name
        for (
            name,
            _,
        ) in subregion_counter.most_common(
            focus_count
        )
    }

    print(
        "🗺️ 집중 지역:",
        sorted(
            focus_regions
        ),
    )

    filtered = [
        item
        for item in candidates
        if get_subregion(
            item.get(
                "address"
            )
        )
        in focus_regions
    ]

    # 후보가 너무 적어질 경우
    # 원래 전체 후보 사용
    if len(filtered) < 20:
        return candidates

    return filtered


# =========================================================
# Gemini용 후보 압축
#
# t = P/R/A
# id = 실제 DB ID
# n = 이름
# a = 짧은 주소
# lat/lng = 좌표
# c = category
# =========================================================

def make_ai_candidates(
    candidates,
):

    result = []

    for item in candidates:

        compact = {
            "t":
                TYPE_TO_SHORT[
                    item[
                        "placeType"
                    ]
                ],

            "id":
                item[
                    "placeId"
                ],

            "n":
                item[
                    "name"
                ],

            "a":
                compact_address(
                    item.get(
                        "address"
                    )
                ),
        }

        latitude = item.get(
            "latitude"
        )

        longitude = item.get(
            "longitude"
        )

        if latitude is not None:
            compact[
                "lat"
            ] = round(
                float(
                    latitude
                ),
                4,
            )

        if longitude is not None:
            compact[
                "lng"
            ] = round(
                float(
                    longitude
                ),
                4,
            )

        category = clean_text(
            item.get(
                "category"
            )
        )

        if category:
            compact[
                "c"
            ] = category

        result.append(
            compact
        )

    return result


# =========================================================
# AI 여행 일정 생성
# =========================================================

@router.post("/generate-plan")
def generate_travel_plan(
    request_data:
        TravelPlanRequest,
):

    print(
        "\n🤖 AI 일정 요청"
    )

    print(
        f"지역={request_data.place}, "
        f"기간={request_data.duration}, "
        f"일행={request_data.companions}, "
        f"테마={request_data.themes}, "
        f"강도={request_data.travelIntensity}, "
        f"예산={request_data.budget}"
    )

    # =====================================================
    # Gemini API Key
    # =====================================================

    if not client:

        return {
            "status": "error",
            "message":
                "Gemini API key가 누락되었습니다.",
            "recommendedDetails": [],
        }

    db = SessionLocal()

    try:

        # =================================================
        # 1. 선택 지역 DB 조회
        # =================================================

        places = (
            db.query(Place)
            .filter(
                Place.address.startswith(
                    request_data.place
                )
            )
            .all()
        )

        restaurants = (
            db.query(Restaurant)
            .filter(
                Restaurant.address.startswith(
                    request_data.place
                )
            )
            .all()
        )

        accommodations = (
            db.query(
                Accommodation
            )
            .filter(
                Accommodation.address.startswith(
                    request_data.place
                )
            )
            .all()
        )

        print(
            "📍 DB 원본 후보 -> "
            f"관광지 {len(places)}, "
            f"식당 {len(restaurants)}, "
            f"숙소 {len(accommodations)}"
        )

        # =================================================
        # 2. Python 내부 후보 생성
        # =================================================

        all_candidates = []

        # -------------------------------------------------
        # 관광지
        # -------------------------------------------------

        for place in places:

            all_candidates.append({
                "placeType":
                    "PLACE",

                "placeId":
                    int(
                        place.place_id
                    ),

                "name":
                    place.place_name,

                "address":
                    place.address,

                "latitude":
                    place.latitude,

                "longitude":
                    place.longitude,

                "category":
                    place.category,

                "description":
                    place.description,

                "extra":
                    "",

                "imageUrl":
                    place.place_image_url,
            })

        # -------------------------------------------------
        # 식당
        # -------------------------------------------------

        for restaurant in restaurants:

            all_candidates.append({
                "placeType":
                    "RESTAURANT",

                "placeId":
                    int(
                        restaurant.res_id
                    ),

                "name":
                    restaurant.res_name,

                "address":
                    restaurant.address,

                "latitude":
                    restaurant.latitude,

                "longitude":
                    restaurant.longitude,

                "category":
                    restaurant.category,

                "description":
                    restaurant.description,

                "extra":
                    restaurant.signature_menu,

                "imageUrl":
                    restaurant.place_image_url,
            })

        # -------------------------------------------------
        # 숙소
        # -------------------------------------------------

        for accommodation in accommodations:

            all_candidates.append({
                "placeType":
                    "ACCOMMODATION",

                "placeId":
                    int(
                        accommodation.acc_id
                    ),

                "name":
                    accommodation.acc_name,

                "address":
                    accommodation.address,

                "latitude":
                    accommodation.latitude,

                "longitude":
                    accommodation.longitude,

                "category":
                    accommodation.category,

                "description":
                    accommodation.description,

                "extra":
                    "",

                "imageUrl":
                    accommodation.place_image_url,
            })

        # =================================================
        # 후보 없음
        # =================================================

        if not all_candidates:

            return {
                "status": "error",

                "message":
                    f"{request_data.place} 지역의 "
                    "장소 데이터가 없습니다.",

                "recommendedDetails":
                    [],
            }

        # =================================================
        # 3. 광역 지역 내부 집중
        # =================================================

        focused_candidates = (
            filter_focus_regions(
                all_candidates,
                request_data.place,
                request_data.duration,
            )
        )

        # =================================================
        # 4. Python 1차 후보 압축
        # =================================================

        selected_candidates = (
            select_candidates(
                focused_candidates,
                request_data.themes,
                request_data.duration,
            )
        )

        print(
            "✂️ Gemini 전달 후보 -> "
            f"{len(selected_candidates)}개"
        )

        type_counter = Counter(
            item["placeType"]
            for item
            in selected_candidates
        )

        print(
            "   관광지:",
            type_counter.get(
                "PLACE",
                0,
            ),
            "/ 식당:",
            type_counter.get(
                "RESTAURANT",
                0,
            ),
            "/ 숙소:",
            type_counter.get(
                "ACCOMMODATION",
                0,
            ),
        )

        # =================================================
        # 5. DB Lookup
        # =================================================

        candidate_lookup = {
            (
                item[
                    "placeType"
                ],
                item[
                    "placeId"
                ],
            ):
                item

            for item
            in selected_candidates
        }

        # =================================================
        # 6. Gemini compact 후보
        # =================================================

        ai_candidates = (
            make_ai_candidates(
                selected_candidates
            )
        )

        candidates_json = (
            json.dumps(
                ai_candidates,

                ensure_ascii=False,

                separators=(
                    ",",
                    ":",
                ),
            )
        )

        # =================================================
        # 7. Theme Rule
        # =================================================

        theme_lines = []

        for theme in (
            request_data.themes
        ):

            rule = (
                THEME_RULES.get(
                    theme
                )
            )

            if rule:
                theme_lines.append(
                    f"- {theme}: {rule}"
                )

        theme_instruction = (
            "\n".join(
                theme_lines
            )
            if theme_lines
            else
            "- 특별한 테마 없이 균형 있게 구성한다."
        )

        # =================================================
        # 8. Intensity Rule
        # =================================================

        intensity_instruction = (
            INTENSITY_RULES.get(
                request_data.travelIntensity,

                INTENSITY_RULES[
                    "보통"
                ],
            )
        )

        # =================================================
        # 9. Companion Rule
        # =================================================

        companion_instruction = (
            COMPANION_RULES.get(
                request_data.companions,

                "일반적인 여행 동선을 기준으로 구성한다.",
            )
        )

        # =================================================
        # 10. Budget Rule
        # =================================================

        budget = (
            request_data.budget
            or "상관없음"
        )

        if budget in {
            "상관없음",
            "상관 없음",
            "None",
            "",
        }:

            budget_instruction = (
                "예산 제한은 고려하지 않는다."
            )

        else:

            budget_instruction = (
                f"전체 여행 예산은 약 "
                f"{budget}원이다. "
                "DB에 실제 가격 정보가 없는 장소는 "
                "비용을 임의로 확정하지 않는다."
            )

        # =================================================
        # 11. Gemini Prompt
        # =================================================

        prompt = f"""
대한민국 국내여행 일정 설계자 역할을 한다.

[조건]
지역={request_data.place}
기간={request_data.duration}일
일행={request_data.companions}
강도={request_data.travelIntensity}
예산={budget}

[테마]
{theme_instruction}

[강도 기준]
{intensity_instruction}

[동행 기준]
{companion_instruction}

[예산 기준]
{budget_instruction}

[후보 형식]
t=P:관광지
t=R:식당
t=A:숙소
id=실제 DB ID
n=장소명
a=지역
lat,lng=좌표
c=DB 카테고리

[후보]
{candidates_json}

[매우 중요]
후보의 t 값은 P/R/A이지만
응답의 placeType에는 반드시 아래 정식 값을 사용한다.

P -> PLACE
R -> RESTAURANT
A -> ACCOMMODATION

응답 placeType에 P, R, A를 그대로 사용하지 않는다.

[규칙]
1. 위 후보에 있는 장소만 선택한다.
2. 후보의 id를 임의로 만들거나 변경하지 않는다.
3. {request_data.duration}일 모두 일정을 만든다.
4. dayNumber는 1부터 {request_data.duration}까지 사용한다.
5. travelOrder는 날짜마다 1부터 순서대로 매긴다.
6. 같은 장소를 반복하지 않는다.
7. 좌표를 이용해 같은 날 이동거리가 과도하지 않게 한다.
8. 식사 시간에는 RESTAURANT를 적절히 배치한다.
9. 숙박 여행이면 ACCOMMODATION을 필요에 맞게 배치한다.
10. 테마는 절대적인 장소 분류가 아니라 추천 우선순위다.
11. duration은 예상 체류시간이다.
12. price는 확실히 예상할 수 없으면 빈 문자열로 작성한다.
13. currency는 항상 ₩이다.
14. memo는 추천 이유만 짧게 작성하며 25자를 넘기지 않는다.
15. title, location, imageUrl은 생성하지 않는다.
"""

        print(
            "📝 Gemini Prompt 문자 수:",
            len(
                prompt
            ),
        )

        # =================================================
        # 12. Gemini 호출
        # =================================================

        response = (
            client.models.generate_content(
                model=
                    "gemini-2.5-flash",

                contents=prompt,

                config=
                    types.GenerateContentConfig(
                        response_mime_type=
                            "application/json",

                        response_schema=
                            AIPlanResponse,

                        temperature=
                            0.25,

                        max_output_tokens=
                            8192,
                    ),
            )
        )

        # =================================================
        # 13. 실제 토큰 사용량
        # =================================================

        usage = getattr(
            response,
            "usage_metadata",
            None,
        )

        if usage:

            prompt_tokens = getattr(
                usage,
                "prompt_token_count",
                None,
            )

            output_tokens = getattr(
                usage,
                "candidates_token_count",
                None,
            )

            total_tokens = getattr(
                usage,
                "total_token_count",
                None,
            )

            print(
                "📊 Gemini Token -> "
                f"입력={prompt_tokens}, "
                f"출력={output_tokens}, "
                f"전체={total_tokens}"
            )

        # =================================================
        # 14. Gemini JSON 파싱
        # =================================================

        parsed = getattr(
            response,
            "parsed",
            None,
        )

        if parsed is not None:

            if hasattr(
                parsed,
                "model_dump",
            ):

                ai_result = (
                    parsed.model_dump()
                )

            elif isinstance(
                parsed,
                dict,
            ):

                ai_result = parsed

            else:

                ai_result = (
                    json.loads(
                        response.text
                    )
                )

        else:

            ai_result = (
                json.loads(
                    response.text
                )
            )

        recommended_details = (
            ai_result.get(
                "recommendedDetails",
                [],
            )
        )

        print(
            "🤖 Gemini 원본 추천 개수:",
            len(
                recommended_details
            ),
        )

        # =================================================
        # 15. Gemini 결과 검증
        # =================================================

        valid_details = []

        used_places = set()

        for item in recommended_details:

            place_type = (
                item.get(
                    "placeType"
                )
            )

            place_id = (
                item.get(
                    "placeId"
                )
            )

            day_number = (
                item.get(
                    "dayNumber"
                )
            )

            # ---------------------------------------------
            # P/R/A가 반환된 경우
            # 정식 타입명으로 변환
            # ---------------------------------------------

            if (
                place_type
                in SHORT_TO_TYPE
            ):

                place_type = (
                    SHORT_TO_TYPE[
                        place_type
                    ]
                )

                item[
                    "placeType"
                ] = place_type

            # ---------------------------------------------
            # Type 검증
            # ---------------------------------------------

            if (
                place_type
                not in {
                    "PLACE",
                    "RESTAURANT",
                    "ACCOMMODATION",
                }
            ):

                print(
                    "⚠️ 잘못된 placeType 제외:",
                    place_type,
                )

                continue

            # ---------------------------------------------
            # placeId 정수 변환
            # ---------------------------------------------

            try:

                place_id = int(
                    place_id
                )

                item[
                    "placeId"
                ] = place_id

            except (
                TypeError,
                ValueError,
            ):

                print(
                    "⚠️ 잘못된 placeId 제외:",
                    place_id,
                )

                continue

            # ---------------------------------------------
            # dayNumber 정수 변환
            # ---------------------------------------------

            try:

                day_number = int(
                    day_number
                )

                item[
                    "dayNumber"
                ] = day_number

            except (
                TypeError,
                ValueError,
            ):

                print(
                    "⚠️ 잘못된 dayNumber 제외:",
                    day_number,
                )

                continue

            # ---------------------------------------------
            # 실제 후보인지 검증
            # ---------------------------------------------

            key = (
                place_type,
                place_id,
            )

            if (
                key
                not in candidate_lookup
            ):

                print(
                    "⚠️ DB 후보에 없는 장소 제외:",
                    key,
                )

                continue

            # ---------------------------------------------
            # 날짜 범위 검증
            # ---------------------------------------------

            if (
                day_number < 1
                or day_number >
                    request_data.duration
            ):

                print(
                    "⚠️ 잘못된 날짜 제외:",
                    day_number,
                )

                continue

            # ---------------------------------------------
            # 같은 장소 중복 방지
            # ---------------------------------------------

            if key in used_places:

                print(
                    "⚠️ 중복 장소 제외:",
                    key,
                )

                continue

            used_places.add(
                key
            )

            valid_details.append(
                item
            )

        print(
            "✅ 검증 통과 추천 개수:",
            len(
                valid_details
            ),
        )

        # =================================================
        # 16. 날짜 / travelOrder 정렬
        # =================================================

        valid_details.sort(
            key=lambda item: (
                item[
                    "dayNumber"
                ],
                item.get(
                    "travelOrder",
                    999,
                ),
            )
        )

        # =================================================
        # 17. travelOrder 서버 보정
        # =================================================

        order_by_day = {}

        for item in valid_details:

            day_number = (
                item[
                    "dayNumber"
                ]
            )

            order_by_day[
                day_number
            ] = (
                order_by_day.get(
                    day_number,
                    0,
                )
                + 1
            )

            item[
                "travelOrder"
            ] = (
                order_by_day[
                    day_number
                ]
            )

        # =================================================
        # 18. DB 실제 정보 붙이기
        # =================================================

        final_details = []

        for item in valid_details:

            key = (
                item[
                    "placeType"
                ],
                item[
                    "placeId"
                ],
            )

            db_item = (
                candidate_lookup[
                    key
                ]
            )

            final_details.append({
                "dayNumber":
                    item[
                        "dayNumber"
                    ],

                "travelOrder":
                    item[
                        "travelOrder"
                    ],

                "placeType":
                    item[
                        "placeType"
                    ],

                "placeId":
                    item[
                        "placeId"
                    ],

                "title":
                    db_item[
                        "name"
                    ],

                "location":
                    db_item.get(
                        "address"
                    ),

                "imageUrl":
                    db_item.get(
                        "imageUrl"
                    ),

                "duration":
                    item.get(
                        "duration"
                    ),

                "price":
                    item.get(
                        "price"
                    ),

                "currency":
                    item.get(
                        "currency"
                    )
                    or "₩",

                "memo":
                    item.get(
                        "memo"
                    ),
            })

        # =================================================
        # 19. 날짜 누락 확인
        # =================================================

        created_days = {
            item[
                "dayNumber"
            ]
            for item
            in final_details
        }

        expected_days = set(
            range(
                1,
                request_data.duration
                + 1,
            )
        )

        missing_days = (
            expected_days
            - created_days
        )

        if missing_days:

            print(
                "⚠️ Gemini 일정 날짜 누락:",
                sorted(
                    missing_days
                ),
            )

        print(
            "✅ AI 일정 생성 완료:",
            len(
                final_details
            ),
            "개 일정"
        )

        # =================================================
        # 20. 최종 응답
        # =================================================

        return {
            "status":
                "success",

            "place":
                request_data.place,

            "duration":
                request_data.duration,

            "recommendedDetails":
                final_details,
        }

    except Exception as e:

        print(
            f"❌ AI 일정 생성 오류: {e}"
        )

        return {
            "status":
                "error",

            "message":
                str(e),

            "recommendedDetails":
                [],
        }

    finally:

        db.close()