from sqlalchemy import Column, BigInteger, String, DECIMAL
from database import Base


class Place(Base):
    """관광지"""
    __tablename__ = 'places'

    place_id = Column(BigInteger, primary_key=True, autoincrement=True, comment="장소 고유 번호")
    osm_id = Column(BigInteger, unique=True, nullable=False, comment="OSM 원본 노드 id (중복 수집 방지)")
    place_name = Column(String(255), nullable=False, comment="관광지 명")
    category = Column(String(50), comment="카테고리(힐링/자연 등)")
    address = Column(String(255), comment="위치 주소")
    latitude = Column(DECIMAL(10, 7), comment="위도")
    longitude = Column(DECIMAL(10, 7), comment="경도")
    place_image_url = Column(String(255), comment="장소 이미지 URL")
    wikidata_id = Column(String(20), comment="Wikidata QID (이미지 조회용)")


class Restaurant(Base):
    """식당"""
    __tablename__ = 'restaurants'

    res_id = Column(BigInteger, primary_key=True, autoincrement=True, comment="식당 고유 번호")
    osm_id = Column(BigInteger, unique=True, nullable=False, comment="OSM 원본 노드 id (중복 수집 방지)")
    res_name = Column(String(255), nullable=False, comment="식당 명")
    category = Column(String(50), comment="카테고리(양식/중식/일식 등)")
    rating = Column(DECIMAL(2, 1), comment="별점")
    address = Column(String(255), comment="위치 주소")
    latitude = Column(DECIMAL(10, 7), comment="위도")
    longitude = Column(DECIMAL(10, 7), comment="경도")
    price_range = Column(String(20), comment="가격대($, $$, $$$)")


class Accommodation(Base):
    """숙소"""
    __tablename__ = 'accommodations'

    acc_id = Column(BigInteger, primary_key=True, autoincrement=True, comment="숙소 고유 번호")
    osm_id = Column(BigInteger, unique=True, nullable=False, comment="OSM 원본 노드 id (중복 수집 방지)")
    acc_name = Column(String(255), nullable=False, comment="숙소 명")
    rating = Column(DECIMAL(2, 1), comment="별점")
    address = Column(String(255), comment="위치 주소")
    latitude = Column(DECIMAL(10, 7), comment="위도")
    longitude = Column(DECIMAL(10, 7), comment="경도")
    acc_type = Column(String(50), comment="숙소 유형(호텔/펜션 등)")
    check_in_out = Column(String(50), comment="체크인/아웃 시간")