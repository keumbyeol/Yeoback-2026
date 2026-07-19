import json
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models import Place
from translation_rules import translate_place_name, translate_address, get_category


def migrate_cache_to_db():
    session = SessionLocal()
    cache_dir = "cache"

    for filename in os.listdir(cache_dir):
        if not filename.endswith(".json"):
            continue

        file_path = os.path.join(cache_dir, filename)
        print(f"--- 파일 처리 중: {filename} ---")

        with open(file_path, 'r', encoding='utf-8') as f:
            try:
                data = json.load(f)
                elements = data.get("elements", data if isinstance(data, list) else [])
            except json.JSONDecodeError:
                print(f"파일 읽기 실패: {filename}")
                continue

            for el in elements:
                osm_id = el.get("id")
                tags = el.get("tags", {})
                name = tags.get("name:ja") or tags.get("name")

                if not name:
                    continue

                exists = session.query(Place).filter(Place.osm_id == osm_id).first()
                if exists:
                    continue

                name_ko = tags.get("name:ko") or translate_place_name(name)
                category_ko = get_category(tags)
                address_ko = translate_address(tags)

                new_place = Place(
                    osm_id=osm_id,
                    place_name=name_ko,
                    category=category_ko,
                    latitude=el.get("lat"),
                    longitude=el.get("lon"),
                    address=address_ko or None,
                    place_image_url=tags.get("image"),
                    wikidata_id=tags.get("wikidata"),
                )

                session.add(new_place)

                try:
                    session.commit()
                except Exception as e:
                    print(f"저장 실패 (ID: {osm_id}): {e}")
                    session.rollback()

    session.close()
    print("모든 데이터 적재 시도 완료!")


if __name__ == "__main__":
    migrate_cache_to_db()