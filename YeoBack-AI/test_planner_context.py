from database import SessionLocal
from planner_context import get_planner_context


def main():
    db = SessionLocal()

    try:
        planner = get_planner_context(
            db=db,
            planner_id=46,
            user_id=16,
        )

        print("========== 플래너 조회 성공 ==========")
        print(planner.model_dump_json(indent=2))

    except Exception as e:
        print("========== 플래너 조회 실패 ==========")
        print(f"{type(e).__name__}: {e}")

    finally:
        db.close()


if __name__ == "__main__":
    main()