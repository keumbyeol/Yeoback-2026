from sqlalchemy import (
    BigInteger,
    Boolean,
    Column,
    Date,
    Enum,
    Float,
    ForeignKey,
    Integer,
    String,
    Table,
    Text,
)
from sqlalchemy.orm import relationship

from database import Base


# =========================================================
# 관광지 (기존 모델 유지)
# =========================================================

class Place(Base):
    __tablename__ = "places"

    place_id = Column(BigInteger, primary_key=True, autoincrement=True)
    place_name = Column(String(255), nullable=False)
    address = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    category = Column(String(50))
    description = Column(Text)
    place_image_url = Column(String(500))
    external_place_id = Column(String(255), unique=True)
    content_type_id = Column(String(10))


# =========================================================
# 식당 (기존 모델 유지)
# =========================================================

class Restaurant(Base):
    __tablename__ = "restaurants"

    res_id = Column(BigInteger, primary_key=True, autoincrement=True)
    res_name = Column(String(255), nullable=False)
    category = Column(String(50))
    address = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    place_image_url = Column(String(500))
    description = Column(Text)
    signature_menu = Column(String(255))
    external_place_id = Column(String(255), unique=True)
    content_type_id = Column(String(10))


# =========================================================
# 숙소 (기존 모델 유지)
# =========================================================

class Accommodation(Base):
    __tablename__ = "accommodations"

    acc_id = Column(BigInteger, primary_key=True, autoincrement=True)
    acc_name = Column(String(255), nullable=False)
    category = Column(String(50))
    address = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    place_image_url = Column(String(500))
    description = Column(Text)
    check_in = Column(String(255))
    check_out = Column(String(255))
    external_place_id = Column(String(255), unique=True)
    content_type_id = Column(String(10))


# =========================================================
# 플래너 테마
#
# planner_themes에는 PK가 없으므로 ORM 클래스로 만들지 않고
# Table로 정의합니다. 기존 DB 스키마는 변경하지 않습니다.
# =========================================================

planner_themes = Table(
    "planner_themes",
    Base.metadata,
    Column("planner_id", BigInteger, ForeignKey("planners.planner_id"), nullable=False),
    Column("theme", String(30), nullable=False),
)


# =========================================================
# 플래너 기본 정보
# =========================================================

class Planner(Base):
    __tablename__ = "planners"

    planner_id = Column(BigInteger, primary_key=True, autoincrement=True)
    end_date = Column(Date)
    invite_code = Column(String(50), unique=True)
    shared = Column(Boolean, nullable=False)
    start_date = Column(Date)
    title = Column(String(255), nullable=False)
    user_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    total_budget = Column(BigInteger)
    note_content = Column(Text)
    cover_image_url = Column(String(1000))
    region = Column(String(100))
    companion_type = Column(String(20))

    details = relationship("TravelDetail", back_populates="planner", order_by="TravelDetail.day_number, TravelDetail.travel_order", lazy="select")
    members = relationship("PlannerMember", back_populates="planner", lazy="select")


# =========================================================
# 여행 상세 일정
#
# place_id는 장소 유형별 테이블을 가리키므로 FK를 설정하지 않습니다.
# PLACE -> places, RESTAURANT -> restaurants,
# ACCOMMODATION -> accommodations
# =========================================================

class TravelDetail(Base):
    __tablename__ = "travel_detail"

    detail_id = Column(BigInteger, primary_key=True, autoincrement=True)
    day_number = Column(Integer)
    memo = Column(Text)
    travel_order = Column(Integer)
    place_id = Column(BigInteger)
    place_type = Column(String(20))
    planner_id = Column(BigInteger, ForeignKey("planners.planner_id"), nullable=False)
    currency = Column(String(10))
    custom_location = Column(String(255))
    custom_tag = Column(String(20))
    custom_title = Column(String(255))
    duration = Column(String(50))
    price = Column(String(50))
    time = Column(String(20))
    custom_image_url = Column(String(1000))

    planner = relationship("Planner", back_populates="details")


# =========================================================
# 플래너 참여자
# =========================================================

class PlannerMember(Base):
    __tablename__ = "planner_member"

    member_id = Column(BigInteger, primary_key=True, autoincrement=True)
    role = Column(Enum("OWNER", "MEMBER", name="planner_member_role"), nullable=False)
    planner_id = Column(BigInteger, ForeignKey("planners.planner_id"), nullable=False)
    user_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)

    planner = relationship("Planner", back_populates="members")
