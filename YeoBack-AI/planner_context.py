"""여백 플래너를 AI 분석용 컨텍스트로 변환합니다.

이 모듈은 읽기 전용입니다. API 라우터를 노출하지 않으며, 호출 측(Spring Boot)은
인증/인가를 선행해야 합니다. user_id는 서버에서 검증된 값만 전달하세요.
"""

from collections import defaultdict
from datetime import timedelta
from typing import Optional

from sqlalchemy import bindparam, text
from sqlalchemy.orm import Session

from schemas import (
    PlannerContext,
    PlannerDayContext,
    PlannerDetailContext,
    PlannerMemberContext,
)


class PlannerNotFoundError(ValueError):
    """플래너가 없거나 현재 사용자에게 조회 권한이 없습니다."""


def _rows(db: Session, sql: str, params: Optional[dict] = None):
    return db.execute(text(sql), params or {}).mappings().all()


def _place_lookup(db: Session, details: list) -> dict:
    """장소 유형별로 묶어 조회하여 N+1 쿼리를 방지합니다."""
    table_config = {
        "PLACE": ("places", "place_id", "place_name"),
        "RESTAURANT": ("restaurants", "res_id", "res_name"),
        "ACCOMMODATION": ("accommodations", "acc_id", "acc_name"),
    }
    ids_by_type = defaultdict(set)
    for item in details:
        kind = (item["place_type"] or "").upper()
        if kind in table_config and item["place_id"] is not None:
            ids_by_type[kind].add(item["place_id"])

    result = {}
    for kind, ids in ids_by_type.items():
        table, pk, name_col = table_config[kind]
        # 테이블/컬럼 이름은 사용자 입력이 아니라 위 고정된 매핑에서만 가져옵니다.
        statement = text(
            f"SELECT {pk} AS id, {name_col} AS title, address AS location, "
            "latitude, longitude, category, description, "
            "place_image_url AS image_url "
            f"FROM {table} WHERE {pk} IN :ids"
        ).bindparams(bindparam("ids", expanding=True))
        for row in db.execute(statement, {"ids": sorted(ids)}).mappings():
            result[(kind, row["id"])] = row
    return result


def get_planner_context(db: Session, planner_id: int, user_id: int) -> PlannerContext:
    """플래너/테마/멤버/일정을 읽고 날짜별로 구성합니다.

    Args:
        db: database.SessionLocal()에서 생성한 SQLAlchemy Session.
        planner_id: 조회 대상 플래너 ID.
        user_id: 인증된 사용자 ID (클라이언트가 보낸 값을 그대로 사용하지 말 것).

    Raises:
        ValueError: 잘못된 ID.
        PlannerNotFoundError: 존재하지 않거나 접근할 수 없는 플래너.
    """
    if not isinstance(planner_id, int) or isinstance(planner_id, bool) or planner_id < 1:
        raise ValueError("planner_id는 1 이상의 정수여야 합니다.")
    if not isinstance(user_id, int) or isinstance(user_id, bool) or user_id < 1:
        raise ValueError("user_id는 1 이상의 정수여야 합니다.")

    # owner 또는 planner_member에 등록된 사용자만 조회 가능.
    # 수정 권한은 이 함수에서 판단하지 않습니다.
    planner_rows = _rows(
        db,
        """
        SELECT p.planner_id, p.title, p.user_id, p.start_date, p.end_date,
               p.region, p.shared, p.companion_type, p.total_budget,
               p.note_content, p.cover_image_url
        FROM planners p
        WHERE p.planner_id = :planner_id
          AND (p.user_id = :user_id OR EXISTS (
              SELECT 1 FROM planner_member pm
              WHERE pm.planner_id = p.planner_id AND pm.user_id = :user_id
          ))
        """,
        {"planner_id": planner_id, "user_id": user_id},
    )
    if not planner_rows:
        raise PlannerNotFoundError("플래너를 찾을 수 없거나 조회 권한이 없습니다.")
    planner = planner_rows[0]

    theme_rows = _rows(
        db,
        "SELECT theme FROM planner_themes WHERE planner_id = :planner_id ORDER BY theme",
        {"planner_id": planner_id},
    )
    member_rows = _rows(
        db,
        """SELECT member_id, user_id, role FROM planner_member
           WHERE planner_id = :planner_id ORDER BY member_id""",
        {"planner_id": planner_id},
    )
    detail_rows = _rows(
        db,
        """SELECT detail_id, day_number, travel_order, time, place_type, place_id,
                  duration, price, currency, memo, custom_title, custom_location,
                  custom_tag, custom_image_url
           FROM travel_detail WHERE planner_id = :planner_id
           ORDER BY CASE WHEN day_number IS NULL THEN 1 ELSE 0 END,
                    day_number,
                    CASE WHEN travel_order IS NULL THEN 1 ELSE 0 END,
                    travel_order, detail_id""",
        {"planner_id": planner_id},
    )
    places = _place_lookup(db, detail_rows)

    by_day = defaultdict(list)
    for detail in detail_rows:
        kind = (detail["place_type"] or "").upper()
        place = places.get((kind, detail["place_id"]))
        custom_title = detail["custom_title"]
        custom_location = detail["custom_location"]
        custom_image = detail["custom_image_url"]
        by_day[detail["day_number"]].append(
            PlannerDetailContext(
                detailId=detail["detail_id"],
                dayNumber=detail["day_number"],
                travelOrder=detail["travel_order"],
                time=detail["time"],
                placeType=detail["place_type"],
                placeId=detail["place_id"],
                title=custom_title or (place["title"] if place else None),
                location=custom_location or (place["location"] if place else None),
                latitude=place["latitude"] if place else None,
                longitude=place["longitude"] if place else None,
                category=detail["custom_tag"] or (place["category"] if place else None),
                description=place["description"] if place else None,
                imageUrl=custom_image or (place["image_url"] if place else None),
                duration=detail["duration"],
                price=detail["price"],
                currency=detail["currency"],
                memo=detail["memo"],
                customTitle=custom_title,
                customLocation=custom_location,
                customTag=detail["custom_tag"],
                customImageUrl=custom_image,
            )
        )

    start, end = planner["start_date"], planner["end_date"]
    valid_day_numbers = {day for day in by_day if isinstance(day, int) and day >= 1}
    if start and end and end >= start:
        valid_day_numbers.update(range(1, (end - start).days + 2))
    # 날짜가 없더라도 저장된 일정을 반환합니다. 일차가 없는 데이터는
    # 스키마의 dayNumber>=1 제약에 맞춰 days에 넣을 수 없으므로 별도 오류 처리합니다.
    if None in by_day or any(not isinstance(day, int) or day < 1 for day in by_day):
        raise ValueError("day_number가 비어 있거나 유효하지 않은 일정이 있습니다.")

    days = [
        PlannerDayContext(
            dayNumber=day,
            date=(start + timedelta(days=day - 1)).isoformat() if start else None,
            details=by_day.get(day, []),
        )
        for day in sorted(valid_day_numbers)
    ]

    return PlannerContext(
        plannerId=planner["planner_id"],
        title=planner["title"],
        userId=planner["user_id"],
        startDate=start.isoformat() if start else None,
        endDate=end.isoformat() if end else None,
        region=planner["region"],
        shared=bool(planner["shared"]),
        companionType=planner["companion_type"],
        totalBudget=planner["total_budget"],
        noteContent=planner["note_content"],
        coverImageUrl=planner["cover_image_url"],
        themes=[row["theme"] for row in theme_rows],
        members=[
            PlannerMemberContext(memberId=row["member_id"], userId=row["user_id"], role=row["role"])
            for row in member_rows
        ],
        days=days,
    )
