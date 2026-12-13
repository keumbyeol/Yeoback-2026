# 여백 (YeoBaek)

> 여행의 빈 공간을 채우는 기록

**여행 성향에 맞춰 자유롭게 계획하고, 일행과 함께 완성하는 AI 기반 협업형 여행 플래너**


## 01. 프로젝트 소개

여백은 정형화된 여행 계획 방식에서 벗어나 사용자가 자신의 여행 성향에 맞게 일정을 구성하고 관리할 수 있도록 개발한 여행 플래너입니다.

생성형 AI를 활용하여 여행 일정의 초안을 생성하고, 동일한 여행 데이터를 다양한 템플릿으로 확인하고 편집할 수 있습니다. 또한 실시간 공동 편집을 통해 일행과 함께 여행을 준비할 수 있는 환경을 제공합니다.

| 구분 | 내용 |
| --- | --- |
| 개발 기간 | 2026.04 ~ 2026.12 |
| 프로젝트 유형 | 졸업작품 / 팀 프로젝트 |
| 팀명 | LSP (7팀) |
| 개발 인원 | 3명 |
| 개발 상태 | 완료 |
| 지원 환경 | Web / Mobile |

## 02. 주요 기능

### AI 맞춤형 여행 일정 생성
- 여행 지역, 기간, 일행, 테마 및 여행 성향을 기반으로 일정 생성
- Gemini API를 활용한 날짜별 여행 일정 추천
- AI 생성 결과를 편집 가능한 플래너 일정으로 변환

### 멀티 템플릿 및 데이터 동기화

| 템플릿 | 주요 특징 |
| --- | --- |
| 타임라인 | 날짜 및 방문 순서에 따른 일정 관리 |
| 노트 | 여행 정보와 계획을 자유롭게 정리 |
| 데이터 | 여행 일정 정보를 구조화하여 확인 |

- 동일한 여행 일정 데이터를 여러 형태의 인터페이스로 제공
- 템플릿 간 변경 사항 연동
- 드래그 앤 드롭을 통한 일정 순서 및 날짜 변경

### 실시간 공동 일정 관리
- 이메일을 통한 여행 일행 초대
- OWNER / MEMBER 역할 구분
- WebSocket 기반 일정 변경 알림 및 화면 동기화
- 참여자 간 여행 일정 공유 및 편집

### 여행 정보 및 편의 기능
- 한국관광공사 TourAPI 기반 여행 장소 정보 조회
- 지도 기반 여행 장소 확인
- 여행 예산 및 지출 관리
- 여행 챌린지
- 여행 일정 PDF 생성 및 다운로드

## 03. 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| Frontend | React Native, Expo, TypeScript, NativeWind |
| Backend | Java, Spring Boot |
| AI | Python, Gemini API |
| Database | MySQL |
| Communication | REST API, WebSocket |
| External API | 한국관광공사 TourAPI |
| PDF | html2pdf.js, expo-print, expo-sharing |
| Design & Collaboration | Figma, GitHub, Notion, Discord |

## 04. 시스템 아키텍처

```mermaid
flowchart LR
    U[사용자] --> F[React Native / Expo]
    F <-->|REST API| B[Spring Boot]
    B --> D[(MySQL)]
    B <-->|일정 생성 요청 및 결과| A[Python AI Server]
    A <--> G[Gemini API]
    B <--> T[TourAPI]
    B --> M[메일 발송]
    B -. WebSocket 변경 알림 .-> F
    F --> P[PDF 생성 및 저장]
```

## 05. 핵심 기술 구현

### 생성형 AI 연동

사용자가 입력한 여행 조건을 AI 서버에 전달하고, Gemini API의 생성 결과를 날짜별 일정 데이터로 변환합니다. 생성된 일정은 플래너에서 직접 수정하고 관리할 수 있습니다.

### 멀티 템플릿 데이터 동기화

각 템플릿에 독립적인 여행 데이터를 저장하는 대신 동일한 플래너 데이터를 기반으로 서로 다른 인터페이스를 제공합니다. 이를 통해 사용자는 여행 계획 방식을 변경하더라도 기존 일정 정보를 유지할 수 있습니다.

### WebSocket 기반 실시간 동기화

```mermaid
sequenceDiagram
    participant A as 사용자 A
    participant S as Spring Boot
    participant D as MySQL
    participant B as 사용자 B
    A->>S: 일정 수정 요청 (REST API)
    S->>D: 변경 데이터 저장
    S-->>A: 수정 결과 반환
    S-->>B: 변경 알림 (WebSocket)
    B->>S: 최신 일정 조회
    S-->>B: 최신 일정 데이터 반환
```

REST API는 실제 데이터 처리를 담당하고, WebSocket은 다른 참여자에게 변경 사항을 전달합니다. 동일 항목에 대한 동시 수정 충돌 제어는 향후 개선 과제입니다.

### 플랫폼별 PDF 생성

서버에서 최신 여행 일정 데이터를 조회한 후 HTML 형식으로 구성하여 클라이언트에서 PDF로 변환합니다.

| 플랫폼 | 구현 방식 |
| --- | --- |
| Web | html2pdf.js를 활용한 PDF 직접 다운로드 |
| Mobile | expo-print 및 expo-sharing을 활용한 PDF 생성·저장·공유 |

별도의 서버 PDF 생성 API 없이 플랫폼별 파일 처리 방식에 대응하도록 구성했습니다.

## 06. 프로젝트 구성 및 실행 환경

프로젝트는 프론트엔드, Spring Boot 백엔드, Python AI 서버로 구성됩니다. 실행 시 각 서버의 연결 주소와 데이터베이스 설정을 실제 개발 환경에 맞게 지정해야 합니다.

### 환경변수

```dotenv
ACCOUNT_ENCRYPTION_KEY=<암호화 키>
AI_INTERNAL_API_KEY=<내부 서버 인증 키>
MAIL_USERNAME=<메일 발송 계정>
MAIL_PASSWORD=<메일 앱 비밀번호>
TOUR_API_KEY=<관광정보 API 인증키>
IMAGE_UPLOAD_DIR=uploads/planner-images
PROFILE_IMAGE_UPLOAD_DIR=uploads/profile-images
```

- 내부 API 인증 키는 백엔드와 AI 서버에서 동일하게 설정합니다.
- 기존 암호화 데이터를 복호화하려면 기존 암호화 키가 필요합니다.
- 실제 인증키 및 비밀번호는 저장소에 포함하지 않습니다.

## 07. 팀 구성

| 이름 | 역할 |
| --- | --- |
| 박금별 | 팀장 / 프로젝트 관리 / Full Stack |
| 신희경 | Frontend |
| 이지성 | Backend |

## 08. 향후 개선 방향

- 동일 일정에 대한 동시 수정 충돌 제어 및 변경 이력 관리
- 네트워크 연결 중단 및 복구 상황에서의 데이터 동기화 안정성 개선
- AI 추천 일정의 정확도 및 사용자 맞춤형 추천 고도화
- 플랫폼별 사용자 경험 및 접근성 개선

## 09. 프로젝트 자료

- [Figma 디자인](https://www.figma.com/design/bmhYHETl3a4zzxUhYw89ht/2026-%EC%A1%B8%EC%97%85%EC%9E%91%ED%92%88?node-id=0-1&t=WuP9dBM4SDPbSnA9-1)



---

**YeoBaek · 여행의 빈 공간을 채우는 기록**
