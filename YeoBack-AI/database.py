import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import (
    declarative_base,
    sessionmaker,
)


load_dotenv()


# =========================================================
# Database
# =========================================================

DB_URL = os.getenv("DB_URL")

if not DB_URL:
    raise RuntimeError(
        "DB_URL 환경변수가 없습니다. "
        ".env 파일에 DB_URL을 설정해 주세요."
    )


engine = create_engine(
    DB_URL,

    # 개발 중 SQL 로그가 너무 많으면 False 권장
    echo=False,

    # 오래된 MySQL 연결 자동 확인
    pool_pre_ping=True,
)


SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


Base = declarative_base()