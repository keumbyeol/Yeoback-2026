import sys

# Windows 콘솔이 cp949라서 한글/이모지 print()가 그대로 죽는 문제 방지 (UTF-8 강제)
sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

from fastapi import FastAPI
from dotenv import load_dotenv
import uvicorn

load_dotenv()

from router_ai import router as ai_router

app = FastAPI(title="여백(YeoBack) AI 추천 서버")

app.include_router(ai_router)

@app.get("/")
def root():
    return {"message": "여백 파이썬 AI 서버가 정상 구동 중입니다."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)