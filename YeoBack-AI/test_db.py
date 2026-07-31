from database import SessionLocal
from models import Place, Restaurant, Accommodation


db = SessionLocal()

try:
    # 관광지
    places = db.query(Place).limit(5).all()

    print("\n===== 관광지 =====")

    for place in places:
        print(
            f"id={place.place_id}, "
            f"name={place.place_name}, "
            f"address={place.address}, "
            f"category={place.category}"
        )

    # 식당
    restaurants = db.query(Restaurant).limit(5).all()

    print("\n===== 식당 =====")

    for restaurant in restaurants:
        print(
            f"id={restaurant.res_id}, "
            f"name={restaurant.res_name}, "
            f"address={restaurant.address}, "
            f"category={restaurant.category}"
        )

    # 숙소
    accommodations = db.query(Accommodation).limit(5).all()

    print("\n===== 숙소 =====")

    for accommodation in accommodations:
        print(
            f"id={accommodation.acc_id}, "
            f"name={accommodation.acc_name}, "
            f"address={accommodation.address}, "
            f"category={accommodation.category}"
        )

finally:
    db.close()