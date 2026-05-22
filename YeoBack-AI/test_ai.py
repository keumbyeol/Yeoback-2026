import os
from google import genai
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    print("❌ 에러: .env 파일에서 GEMINI_API_KEY를 찾을 수 없습니다!")
else:

    client = genai.Client(api_key=API_KEY)

    def start_test():
        print("🤖 [최종 확인 버전] 여백 AI 테스트를 시작합니다...")
        
        try:
    
            response = client.models.generate_content(
               model="gemini-2.5-flash",
                contents="사용자가 '제주도 2박 3일 힐링 여행'을 가고 싶대. 적절한 일정을 짜줘."
            )
            
            print("\n✨ 제미나이의 답변:")
            print("-" * 30)
            print(response.text)
            print("-" * 30)
            
        except Exception as e:
            print(f"❌ 오류가 발생했어요: {e}")

    if __name__ == "__main__":
        start_test()