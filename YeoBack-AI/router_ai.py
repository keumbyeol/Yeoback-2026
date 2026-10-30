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
# 카페 / 식당 분류 (DB 타입은 RESTAURANT 유지)
# =========================================================

CAFE_KEYWORDS = (
    "카페", "커피", "디저트", "베이커리", "제과", "제빵",
    "케이크", "빙수", "찻집", "티룸", "coffee", "cafe",
    "café", "bakery", "dessert", "roastery", "로스터리",
)


def restaurant_kind(candidate):
    if candidate.get("placeType") != "RESTAURANT":
        return ""
    category = normalized_text(candidate.get("category"))
    name = normalized_text(candidate.get("name"))
    description = normalized_text(candidate.get("description"))
    extra = normalized_text(candidate.get("extra"))
    # DB 카테고리를 가장 신뢰하고, 이름/메뉴를 보조 정보로 사용한다.
    if any(word in category for word in CAFE_KEYWORDS):
        return "CAFE"
    if any(word in name for word in CAFE_KEYWORDS):
        return "CAFE"
    if any(word in (description + " " + extra) for word in CAFE_KEYWORDS):
        # 설명에 '카페 근처'처럼 언급만 있는 식당의 오분류 가능성이 있어
        # 카테고리가 명백히 식당이면 식당으로 유지한다.
        meal_keywords = ("한식", "중식", "일식", "양식", "고기", "식당", "음식점", "횟집")
        if not any(word in category for word in meal_keywords):
            return "CAFE"
    return "MEAL"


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
            and candidate["placeType"] == "RESTAURANT"
            and restaurant_kind(candidate) == "MEAL"
        ):
            score += 4

        # 카페 선택
        if (
            theme == "카페"
            and candidate["placeType"] == "RESTAURANT"
            and restaurant_kind(candidate) == "CAFE"
        ):
            score += 5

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
        22 + duration * 4,
        55,
    )

    restaurant_limit = min(
        18 + duration * 4,
        45,
    )

    accommodation_limit = min(
        6 + duration,
        16,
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

        if place_type == "RESTAURANT":
            meals = [c for c in type_candidates if restaurant_kind(c) == "MEAL"]
            cafes = [c for c in type_candidates if restaurant_kind(c) == "CAFE"]
            # 카페 테마가 없어도 일정에 카페 후보가 충분히 들어가도록 분리 선택
            cafe_limit = min(len(cafes), max(4, limit // 3))
            meal_limit = max(0, limit - cafe_limit)
            chosen = meals[:meal_limit] + cafes[:cafe_limit]
            chosen_keys = {(c["placeType"], c["placeId"]) for c in chosen}
            if len(chosen) < limit:
                chosen += [c for c in type_candidates if (c["placeType"], c["placeId"]) not in chosen_keys][:limit-len(chosen)]
            selected.extend(chosen)
        else:
            selected.extend(type_candidates[:limit])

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
            compact["c"] = category

        if item["placeType"] == "RESTAURANT":
            compact["k"] = "C" if restaurant_kind(item) == "CAFE" else "M"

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
        f"테마={request_data.themes}"
    )

    if request_data.duration < 1:
        return {"status": "error", "message": "여행 기간은 1일 이상이어야 합니다.", "recommendedDetails": []}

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

        if request_data.duration >= 2 and not accommodations:
            return {
                "status": "error",
                "message": f"{request_data.place} 지역의 숙소 데이터가 없어 숙박 일정을 생성할 수 없습니다.",
                "recommendedDetails": [],
            }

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
        # 11. Gemini Prompt
        # =================================================

        prompt = f"""당신은 대한민국 국내여행 일정 설계자입니다.

[입력 - 이 세 가지 조건만 사용]
여행 지역: {request_data.place}
여행 기간: {request_data.duration}일 ({max(0, request_data.duration - 1)}박 {request_data.duration}일)
여행 테마: {', '.join(request_data.themes) if request_data.themes else '일반 관광'}

[테마 우선순위]
{theme_instruction}

[후보 데이터]
t=P: 관광지, t=R: 식음료 업소, t=A: 숙소
R의 k=M: 식사 가능한 음식점, k=C: 카페/디저트 가게
id: 실제 DB ID, n: 이름, a: 지역, lat/lng: 좌표, c: DB 카테고리
{candidates_json}

[필수 규칙]
1. 후보 데이터에 있는 장소와 ID만 사용합니다. 새 장소를 만들어내지 않습니다.
2. 반드시 {request_data.duration}일 전체 일정을 만듭니다. dayNumber는 1~{request_data.duration}입니다.
3. 각 날짜의 travelOrder는 1부터 방문 순서대로 부여합니다.
4. 관광지(PLACE), 음식점(RESTAURANT), 숙소(ACCOMMODATION)를 구분합니다.
5. 특히 RESTAURANT 후보 중 k=C는 카페/디저트 장소입니다. 점심·저녁 식사로 배치하지 마세요.
6. 점심과 저녁 식사는 가능한 한 k=M 음식점에서 선택하고, 카페는 별도의 휴식 일정으로 배치합니다.
7. 테마가 '맛집'이면 음식점(k=M) 비중을, '카페'이면 카페(k=C) 비중을 높입니다.
8. 숙박({request_data.duration}일 중 마지막 날을 제외한 날)이 있는 경우, **1일부터 {max(0, request_data.duration - 1)}일까지 매일 반드시 숙소(A)를 하루 일정의 맨 마지막에 1개씩 배치**합니다.
9. 숙소는 여러 날 같은 숙소를 재사용할 수 있습니다. 불필요하게 매일 다른 숙소로 바꾸지 마세요.
10. 당일치기(1일)에는 숙소를 넣지 않습니다.
11. 같은 관광지와 식음료 업소를 여행 전체에서 중복 방문하지 않습니다. 단, 숙소는 예외입니다.
12. 이동을 고려해 하루 방문 장소를 지리적으로 묶고 무리한 일정을 피합니다.
13. 특별한 요청이 없으므로 일반적인 보통 속도의 여행으로 하루 관광·식사·휴식 4~6개 안팎을 권장합니다(숙소 포함).
14. 응답 placeType에는 P/R/A 대신 반드시 PLACE/RESTAURANT/ACCOMMODATION 정식 문자열을 사용합니다.
15. duration은 예상 체류시간입니다. price는 근거가 없으면 빈 문자열, currency는 '₩'로 작성합니다.
16. memo는 짧은 추천 이유(25자 이내)입니다. title, location, imageUrl은 생성하지 않습니다.
17. 지정된 JSON 응답 스키마에 정확히 맞춥니다. 설명 문장을 별도로 출력하지 않습니다.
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

            if place_type == "ACCOMMODATION":
                if request_data.duration == 1 or day_number == request_data.duration:
                    continue
                # 한 날짜에 숙소는 1개만 허용
                if any(x["dayNumber"] == day_number and x["placeType"] == "ACCOMMODATION" for x in valid_details):
                    continue
            elif key in used_places:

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

        # 숙박일마다 숙소 강제 보완 (프롬프트 누락 대비)
        if request_data.duration >= 2:
            lodging_candidates = [
                c for c in selected_candidates if c["placeType"] == "ACCOMMODATION"
            ]
            if not lodging_candidates:
                return {"status": "error", "message": "선택 가능한 숙소가 없습니다.", "recommendedDetails": []}

            # 가능한 한 같은 숙소에서 연박
            default_lodging = lodging_candidates[0]
            for day in range(1, request_data.duration):
                existing = next((x for x in valid_details if x["dayNumber"] == day and x["placeType"] == "ACCOMMODATION"), None)
                if existing is None:
                    valid_details.append({
                        "dayNumber": day,
                        "travelOrder": 9999,
                        "placeType": "ACCOMMODATION",
                        "placeId": default_lodging["placeId"],
                        "duration": "숙박",
                        "price": "",
                        "currency": "₩",
                        "memo": "여행 중 숙박",
                    })
                    print(f"🏨 {day}일차 숙소 자동 추가: {default_lodging['name']}")
                else:
                    # 숙소를 해당 날짜의 마지막 일정으로 이동
                    existing["travelOrder"] = 9999

        # =================================================
        # 16. 날짜 / travelOrder 정렬
        # =================================================

        valid_details.sort(
            key=lambda item: (
                item[
                    "dayNumber"
                ],
                1 if item["placeType"] == "ACCOMMODATION" else 0,
                item.get("travelOrder", 999),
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