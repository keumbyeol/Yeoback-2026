import requests
import random
import json
import os
import time

from sqlalchemy.exc import IntegrityError

from translation_rules import (
    translate_place_name,
    translate_address,
    get_category,
    get_restaurant_category,
    save_unmatched_log,
)
from database import SessionLocal, engine
from models import Base, Place, Restaurant, Accommodation

TARGET_REGIONS = {
    "도쿄":     (35.65, 139.69, 35.71, 139.77),
    "오사카":   (34.65, 135.45, 34.72, 135.55),
    "교토":     (34.98, 135.72, 35.05, 135.78),
    "후쿠오카": (33.56, 130.36, 33.62, 130.45),
    "홋카이도": (42.95, 141.20, 43.15, 141.50),
    "오키나와": (26.19, 127.63, 26.25, 127.72),
}

MAX_PER_CATEGORY = 100
CACHE_DIR = "cache"

OVERPASS_MIRRORS = [
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.openstreetmap.ru/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]


# =======================================================================
# 1. Overpass 수집 (카테고리별로 쪼개서 요청 + 캐싱 + 재시도)
# =======================================================================
CATEGORY_FILTERS = {
    "attraction":    'node["tourism"="attraction"]({s},{w},{n},{e});',
    "restaurant":    'node["amenity"="restaurant"]({s},{w},{n},{e});',
    "accommodation": 'node["tourism"~"^(hotel|guest_house|hostel|motel)$"]({s},{w},{n},{e});',
}


def fetch_category_elements(region_name, category_label, bbox, use_cache=True, retries=2):
    os.makedirs(CACHE_DIR, exist_ok=True)
    cache_path = os.path.join(CACHE_DIR, f"{region_name}_{category_label}.json")

    if use_cache and os.path.exists(cache_path):
        print(f"{region_name}-{category_label} 캐시 파일에서 로드")
        with open(cache_path, "r", encoding="utf-8") as f:
            return json.load(f)

    south, west, north, east = bbox
    filter_line = CATEGORY_FILTERS[category_label].format(s=south, w=west, n=north, e=east)

    overpass_query = f"""
    [out:json][timeout:25];
    {filter_line}
    out body;
    """

    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

    for attempt in range(retries):
        for overpass_url in OVERPASS_MIRRORS:
            print(f"{region_name}-{category_label} 요청 중... ({overpass_url})")
            start = time.time()

            try:
                response = requests.post(overpass_url, data=overpass_query, headers=headers, timeout=40)
            except requests.exceptions.RequestException as e:
                print(f"  실패: {e}")
                continue

            elapsed = time.time() - start

            if response.status_code == 200:
                elements = response.json().get("elements", [])
                print(f"  성공 ({elapsed:.1f}초, {len(elements)}개)")
                with open(cache_path, "w", encoding="utf-8") as f:
                    json.dump(elements, f, ensure_ascii=False)
                return elements

            print(f"  실패 (상태 코드: {response.status_code}, {elapsed:.1f}초)")

        if attempt < retries - 1:
            wait = 5 * (attempt + 1)
            print(f"모든 서버 실패, {wait}초 대기 후 재시도")
            time.sleep(wait)

    print(f"{region_name}-{category_label} 전체 재시도 실패")
    return []


def fetch_region_elements(region_name, bbox, use_cache=True):
    all_elements = []
    for category_label in CATEGORY_FILTERS:
        elements = fetch_category_elements(region_name, category_label, bbox, use_cache=use_cache)
        all_elements.extend(elements)
        time.sleep(2)  # 카테고리 요청 사이 텀
    return all_elements


# =======================================================================
# 2. OSM 태그로 어느 테이블로 갈지 분류
# =======================================================================
def classify(tags):
    if tags.get("amenity") == "restaurant":
        return "restaurant"
    if tags.get("tourism") in ("hotel", "guest_house", "hostel", "motel"):
        return "accommodation"
    if tags.get("tourism") == "attraction":
        return "place"
    return None


# =======================================================================
# 3. DB 저장
# =======================================================================
def load_existing_osm_ids(session, model):
    return {row[0] for row in session.query(model.osm_id).all()}


def save_region_to_db(region_name, elements):
    session = SessionLocal()

    buckets = {"place": [], "restaurant": [], "accommodation": []}
    for el in elements:
        target = classify(el.get("tags", {}))
        if target:
            buckets[target].append(el)

    existing = {
        "place": load_existing_osm_ids(session, Place),
        "restaurant": load_existing_osm_ids(session, Restaurant),
        "accommodation": load_existing_osm_ids(session, Accommodation),
    }

    inserted_counts = {"place": 0, "restaurant": 0, "accommodation": 0}

    for target, els in buckets.items():
        valid = []
        for el in els:
            tags = el.get("tags", {})
            jp_name = tags.get("name:ja") or tags.get("name")
            if jp_name and el["id"] not in existing[target]:
                valid.append((el, tags, jp_name))

        if len(valid) > MAX_PER_CATEGORY:
            valid = random.sample(valid, MAX_PER_CATEGORY)

        for el, tags, jp_name in valid:
            name_ko = tags.get("name:ko") or translate_place_name(jp_name)
            address_ko = translate_address(tags)
            category_ko = get_category(tags)
            lat, lon = el.get("lat"), el.get("lon")

            if target == "place":
                row = Place(
                    osm_id=el["id"],
                    place_name=name_ko,
                    category=category_ko,
                    address=address_ko,
                    latitude=lat,
                    longitude=lon,
                    place_image_url=tags.get("image"),
                )
            elif target == "restaurant":
                row = Restaurant(
                    osm_id=el["id"],
                    res_name=name_ko,
                    category=get_restaurant_category(tags),
                    address=address_ko,
                    latitude=lat,
                    longitude=lon,
                    price_range=None,
                )
            else:
                row = Accommodation(
                    osm_id=el["id"],
                    acc_name=name_ko,
                    address=address_ko,
                    latitude=lat,
                    longitude=lon,
                    acc_type=tags.get("tourism"),
                    check_in_out=tags.get("check_in") or None,
                )

            session.add(row)
            try:
                session.flush()
                inserted_counts[target] += 1
            except IntegrityError:
                session.rollback()

    session.commit()
    session.close()

    print(f"[{region_name}] 저장 완료 -> 관광지 {inserted_counts['place']}개, "
          f"식당 {inserted_counts['restaurant']}개, 숙소 {inserted_counts['accommodation']}개")


# =======================================================================
# 4. 실행부
# =======================================================================
def collect_all_regions():
    Base.metadata.create_all(bind=engine)  # 없는 테이블만 새로 생성 (기존 테이블/컬럼은 안 건드림)

    for region_name, bbox in TARGET_REGIONS.items():
        print(f"\n=== {region_name} 수집 시작 ===")
        elements = fetch_region_elements(region_name, bbox)
        if not elements:
            print(f"{region_name} 데이터 없음, 건너뜀")
            continue
        save_region_to_db(region_name, elements)
        time.sleep(3)  # 연속 요청으로 인한 레이트리밋 완화

    save_unmatched_log("unmatched_suffixes.txt")


if __name__ == "__main__":
    collect_all_regions()