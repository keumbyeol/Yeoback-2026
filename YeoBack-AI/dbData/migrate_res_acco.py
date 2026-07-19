import json
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models import Restaurant, Accommodation
from translation_rules import translate_place_name, translate_address, get_restaurant_category

CACHE_DIR = "cache"


def load_elements(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        try:
            data = json.load(f)
        except json.JSONDecodeError:
            print(f"파일 읽기 실패: {file_path}")
            return []
    return data.get("elements", data if isinstance(data, list) else [])


def migrate_restaurants(session, file_path):
    elements = load_elements(file_path)
    inserted = 0

    for el in elements:
        osm_id = el.get("id")
        tags = el.get("tags", {})
        name = tags.get("name:ja") or tags.get("name")

        if not name:
            continue

        if session.query(Restaurant).filter(Restaurant.osm_id == osm_id).first():
            continue

        row = Restaurant(
            osm_id=osm_id,
            res_name=tags.get("name:ko") or translate_place_name(name),
            category=get_restaurant_category(tags),
            address=translate_address(tags) or None,
            latitude=el.get("lat"),
            longitude=el.get("lon"),
            price_range=None,
        )
        session.add(row)

        try:
            session.commit()
            inserted += 1
        except Exception as e:
            print(f"저장 실패 (ID: {osm_id}): {e}")
            session.rollback()

    print(f"--- {file_path}: {inserted}개 저장 (식당) ---")


def migrate_accommodations(session, file_path):
    elements = load_elements(file_path)
    inserted = 0

    for el in elements:
        osm_id = el.get("id")
        tags = el.get("tags", {})
        name = tags.get("name:ja") or tags.get("name")

        if not name:
            continue

        if session.query(Accommodation).filter(Accommodation.osm_id == osm_id).first():
            continue

        row = Accommodation(
            osm_id=osm_id,
            acc_name=tags.get("name:ko") or translate_place_name(name),
            address=translate_address(tags) or None,
            latitude=el.get("lat"),
            longitude=el.get("lon"),
            acc_type=tags.get("tourism"),
            check_in_out=tags.get("check_in") or None,
        )
        session.add(row)

        try:
            session.commit()
            inserted += 1
        except Exception as e:
            print(f"저장 실패 (ID: {osm_id}): {e}")
            session.rollback()

    print(f"--- {file_path}: {inserted}개 저장 (숙소) ---")


def migrate_res_acco():
    session = SessionLocal()

    for filename in os.listdir(CACHE_DIR):
        if not filename.endswith(".json"):
            continue

        file_path = os.path.join(CACHE_DIR, filename)
        lower = filename.lower()

        if lower.startswith("tokyo_restaurant"):
            migrate_restaurants(session, file_path)

    session.close()
    print("식당/숙소 데이터 적재 완료!")


if __name__ == "__main__":
    migrate_res_acco()