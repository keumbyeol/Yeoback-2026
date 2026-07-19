import time
import requests
from urllib.parse import quote

from database import SessionLocal
from models import Place

WIKIDATA_URL = "https://www.wikidata.org/wiki/Special:EntityData/{qid}.json"
HEADERS = {"User-Agent": "YeoBack-AI-Collector/1.0"}


def get_wikidata_image_url(qid):
    response = requests.get(WIKIDATA_URL.format(qid=qid), headers=HEADERS, timeout=15)

    if response.status_code != 200:
        return None

    entity = response.json().get("entities", {}).get(qid, {})
    claims = entity.get("claims", {})
    p18 = claims.get("P18")

    if not p18:
        return None

    filename = p18[0]["mainsnak"]["datavalue"]["value"]
    return f"https://commons.wikimedia.org/wiki/Special:FilePath/{quote(filename)}"


def enrich_images():
    session = SessionLocal()
    targets = session.query(Place).filter(
        Place.wikidata_id.isnot(None),
        (Place.place_image_url.is_(None)) | (Place.place_image_url == "")
    ).all()

    print(f"이미지 보강 대상: {len(targets)}개")

    for i, place in enumerate(targets, 1):
        image_url = get_wikidata_image_url(place.wikidata_id)

        if image_url:
            place.place_image_url = image_url
            session.commit()
            print(f"[{i}/{len(targets)}] {place.place_name} -> 이미지 찾음")
        else:
            print(f"[{i}/{len(targets)}] {place.place_name} -> 이미지 없음")

        time.sleep(0.5)

    session.close()
    print("이미지 보강 완료")


if __name__ == "__main__":
    enrich_images()