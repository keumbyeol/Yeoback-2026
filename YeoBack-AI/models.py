from sqlalchemy import (
    BigInteger,
    Column,
    Float,
    String,
    Text,
)

from database import Base


# =========================================================
# 관광지
# =========================================================

class Place(Base):
    __tablename__ = "places"

    place_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    place_name = Column(
        String(255),
        nullable=False,
    )

    address = Column(
        String(255)
    )

    latitude = Column(
        Float
    )

    longitude = Column(
        Float
    )

    category = Column(
        String(50)
    )

    description = Column(
        Text
    )

    place_image_url = Column(
        String(500)
    )

    external_place_id = Column(
        String(255),
        unique=True,
    )

    content_type_id = Column(
        String(10)
    )


# =========================================================
# 식당
# =========================================================

class Restaurant(Base):
    __tablename__ = "restaurants"

    res_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    res_name = Column(
        String(255),
        nullable=False,
    )

    category = Column(
        String(50)
    )

    address = Column(
        String(255)
    )

    latitude = Column(
        Float
    )

    longitude = Column(
        Float
    )

    place_image_url = Column(
        String(500)
    )

    description = Column(
        Text
    )

    signature_menu = Column(
        String(255)
    )

    external_place_id = Column(
        String(255),
        unique=True,
    )

    content_type_id = Column(
        String(10)
    )


# =========================================================
# 숙소
# =========================================================

class Accommodation(Base):
    __tablename__ = "accommodations"

    acc_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    acc_name = Column(
        String(255),
        nullable=False,
    )

    category = Column(
        String(50)
    )

    address = Column(
        String(255)
    )

    latitude = Column(
        Float
    )

    longitude = Column(
        Float
    )

    place_image_url = Column(
        String(500)
    )

    description = Column(
        Text
    )

    check_in = Column(
        String(255)
    )

    check_out = Column(
        String(255)
    )

    external_place_id = Column(
        String(255),
        unique=True,
    )

    content_type_id = Column(
        String(10)
    )