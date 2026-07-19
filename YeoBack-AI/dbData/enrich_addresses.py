import time
import sys
import requests

from database import SessionLocal
from models import Place, Restaurant, Accommodation
from translation_rules import translate_place_name

NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"
HEADERS = {"User-Agent": "YeoBack-AI-Collector/1.0"}  # 실제 연락처나 앱 이름으로 바꿔도 됨

ADDRESS_KEYS = ("state", "city", "town", "city_district", "suburb", "neighbourhood", "road")

TARGET_MODELS = [
    (Place, "place_name"),
    (Restaurant, "res_name"),
    (Accommodation, "acc_name"),
]

REGION_BBOX = {
    "도쿄":     (35.65, 139.69, 35.71, 139.77),
    "오사카":   (34.65, 135.45, 34.72, 135.55),
    "교토":     (34.98, 135.72, 35.05, 135.78),
    "후쿠오카": (33.56, 130.36, 33.62, 130.45),
    "홋카이도": (42.95, 141.20, 43.15, 141.50),
    "오키나와": (26.19, 127.63, 26.25, 127.72),
}


def reverse_geocode(lat, lon):
    params = {
        "format": "jsonv2",
        "lat": lat,
        "lon": lon,
        "accept-language": "ja",
        "zoom": 16,
    }
    response = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=15)

    if response.status_code != 200:
        return None

    address = response.json().get("address", {})
    parts = [translate_place_name(address[key]) for key in ADDRESS_KEYS if address.get(key)]

    return " ".join(parts) if parts else None


def enrich_addresses(region_name=None):
    session = SessionLocal()
    bbox = REGION_BBOX.get(region_name) if region_name else None

    for model, name_field in TARGET_MODELS:
        query = session.query(model).filter(
            (model.address.is_(None)) | (model.address == "")
        )

        if bbox:
            south, west, north, east = bbox
            query = query.filter(
                model.latitude.between(south, north),
                model.longitude.between(west, east),
            )

        targets = query.all()

        label = f"{model.__tablename__}" + (f"/{region_name}" if region_name else "")
        print(f"[{label}] 주소 보강 대상: {len(targets)}개")

        for i, row in enumerate(targets, 1):
            name = getattr(row, name_field)

            if row.latitude is None or row.longitude is None:
                continue

            address_ko = reverse_geocode(row.latitude, row.longitude)

            if address_ko:
                row.address = address_ko
                session.commit()
                print(f"[{label} {i}/{len(targets)}] {name} -> {address_ko}")
            else:
                print(f"[{label} {i}/{len(targets)}] {name} -> 주소 못 찾음")

            time.sleep(1)  # Nominatim 사용 정책: 초당 1건

    session.close()
    print("주소 보강 완료")


if __name__ == "__main__":
    region = sys.argv[1] if len(sys.argv) > 1 else None
    enrich_addresses(region)