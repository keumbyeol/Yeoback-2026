import os
import sys

from dotenv import load_dotenv


# =========================================================
# Windows UTF-8
# =========================================================

if hasattr(
    sys.stdout,
    "reconfigure",
):
    sys.stdout.reconfigure(
        encoding="utf-8"
    )

if hasattr(
    sys.stderr,
    "reconfigure",
):
    sys.stderr.reconfigure(
        encoding="utf-8"
    )


# =========================================================
# Environment
# =========================================================

load_dotenv()


# 환경변수를 먼저 불러온 다음
# router/database 등을 import
from fastapi import FastAPI
import uvicorn

from router_ai import (
    router as ai_router,
)


# =========================================================
# FastAPI
# =========================================================

app = FastAPI(
    title="여백(YeoBack) AI 추천 서버"
)


app.include_router(
    ai_router
)


@app.get("/")
def root():
    return {
        "message":
            "여백 파이썬 AI 서버가 정상 구동 중입니다."
    }


# =========================================================
# Run
# =========================================================

if __name__ == "__main__":

    port = int(
        os.getenv(
            "PYTHON_AI_PORT",
            "8001",
        )
    )

    uvicorn.run(
        "main:app",

        host="0.0.0.0",

        port=port,

        reload=True,
    )