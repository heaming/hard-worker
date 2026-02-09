# 개발자 가이드

이 문서는 Hard-Worker 프로젝트의 개발, 설정, 배포에 관한 모든 정보를 담고 있습니다.

---

## 📋 목차

1. [빠른 시작](#빠른-시작)
2. [Docker 사용](#docker-사용)
3. [로컬 개발 환경 설정](#로컬-개발-환경-설정)
4. [데이터베이스 설정](#데이터베이스-설정)
5. [데이터 관리](#데이터-관리)
6. [트러블슈팅](#트러블슈팅)

---

## 🚀 빠른 시작

### Docker 사용 (권장)

```bash
# 프로덕션 환경
docker-compose up -d --build

# 개발 환경 (핫 리로드)
docker-compose -f docker-compose.dev.yml up -d --build
```

### 로컬 개발

```bash
# 백엔드
cd backend
npm install
npm run start:dev

# 프론트엔드 (새 터미널)
cd frontend
npm install
npm run dev
```

---

## 🐳 Docker 사용

### 서비스 구성

| 서비스 | 포트 | 설명 |
|--------|------|------|
| Frontend | 3000 | Next.js 프론트엔드 |
| Backend | 3001 | NestJS 백엔드 API |
| PostgreSQL | 5432 | 데이터베이스 |

### 환경 변수 설정

`.env` 파일을 생성하세요:

```env
# 데이터베이스
DB_USERNAME=hwdbu
DB_PASSWORD=heymi1i
DB_DATABASE=hard_worker_dev
DB_PORT=5432

# 환경
NODE_ENV=development

# 프론트엔드 API URL
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 주요 명령어

```bash
# 서비스 시작
docker-compose -f docker-compose.dev.yml up -d

# 서비스 중지
docker-compose -f docker-compose.dev.yml down

# 로그 확인
docker-compose -f docker-compose.dev.yml logs -f

# 특정 서비스 재시작
docker-compose -f docker-compose.dev.yml restart backend

# 데이터베이스 접속
docker-compose -f docker-compose.dev.yml exec postgres psql -U hwdbu -d hard_worker_dev

# 시드 데이터 실행
docker-compose -f docker-compose.dev.yml exec backend npm run seed
```

### 개발 환경 특징

- **핫 리로드**: 소스 코드 변경 시 자동 반영
- **볼륨 마운트**: 로컬 소스 코드가 컨테이너에 마운트됨
- **자동 시드**: 프로덕션 환경에서는 백엔드 시작 시 자동으로 시드 실행

---

## 💻 로컬 개발 환경 설정

### 1. 패키지 설치

```bash
cd backend
npm install

# 데이터베이스 드라이버 설치 (필요 시)
npm install pg mysql2 --legacy-peer-deps
```

**참고**: NestJS 11과 일부 패키지 간 peer dependency 충돌이 있을 수 있어 `--legacy-peer-deps` 플래그를 사용합니다.

### 2. 환경 변수 설정

`backend/.env.local` 파일을 생성하세요:

```env
# SQLite 사용 (기본)
DB_TYPE=sqlite
DB_DATABASE=hard-worker.db

# PostgreSQL 사용 (Docker DB 사용 시)
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=hwdbu
DB_PASSWORD=heymi1i
DB_DATABASE=hard_worker_dev

# MySQL 사용
# DB_TYPE=mysql
# DB_HOST=localhost
# DB_PORT=3306
# DB_USERNAME=root
# DB_PASSWORD=your_password
# DB_DATABASE=hard_worker

NODE_ENV=development
```

### 3. 서버 실행

```bash
# 백엔드
cd backend
npm run start:dev

# 프론트엔드 (새 터미널)
cd frontend
npm run dev
```

### 4. 시드 데이터 삽입

```bash
cd backend
npm run seed
```

---

## 🗄️ 데이터베이스 설정

### 지원 데이터베이스

이 프로젝트는 **MSA 스타일**로 설계되어 환경 변수만 변경하면 다양한 데이터베이스로 전환할 수 있습니다.

| 데이터베이스 | 타입 | 용도 | 드라이버 |
|------------|------|------|---------|
| SQLite | `sqlite` | 개발/테스트 | `sqlite3` |
| MySQL | `mysql` | 프로덕션 | `mysql2` |
| MariaDB | `mysql` | 프로덕션 | `mysql2` |
| PostgreSQL | `postgres` | 프로덕션 | `pg` |

### 환경 변수

| 변수명 | 설명 | 기본값 | 필수 |
|--------|------|--------|------|
| `DB_TYPE` | 데이터베이스 타입 (`sqlite`, `mysql`, `postgres`) | `sqlite` | ❌ |
| `DB_HOST` | 호스트 주소 (MySQL/PostgreSQL) | `localhost` | ❌ |
| `DB_PORT` | 포트 번호 (MySQL/PostgreSQL) | `3306` (MySQL), `5432` (PostgreSQL) | ❌ |
| `DB_USERNAME` | 사용자명 (MySQL/PostgreSQL) | `root` (MySQL), `postgres` (PostgreSQL) | ❌ |
| `DB_PASSWORD` | 비밀번호 (MySQL/PostgreSQL) | `''` | ❌ |
| `DB_DATABASE` | 데이터베이스 이름 | `hard-worker.db` (SQLite), `hard_worker` (MySQL/PostgreSQL) | ❌ |
| `NODE_ENV` | 환경 (`development`, `production`) | `development` | ❌ |

### 데이터베이스 전환

#### SQLite → PostgreSQL

1. `.env.local` 파일 수정:
```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=hwdbu
DB_PASSWORD=heymi1i
DB_DATABASE=hard_worker_dev
```

2. PostgreSQL 드라이버 설치:
```bash
npm install pg --legacy-peer-deps
```

3. 데이터베이스 생성 (Docker 사용 시 자동 생성):
```sql
CREATE DATABASE hard_worker_dev;
```

4. 서버 재시작 및 시드:
```bash
npm run start:dev
npm run seed
```

#### PostgreSQL → MySQL

1. `.env.local` 파일 수정:
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=hard_worker
```

2. MySQL 드라이버 설치:
```bash
npm install mysql2 --legacy-peer-deps
```

3. 데이터베이스 생성:
```sql
CREATE DATABASE hard_worker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. 서버 재시작 및 시드

### 아키텍처 구조

```
backend/
├── src/
│   ├── config/
│   │   ├── config.module.ts      # 전역 Config 모듈
│   │   └── database.config.ts    # DB 설정 팩토리 함수
│   ├── database/
│   │   ├── seed.ts              # 시드 데이터
│   │   └── seed.script.ts       # 시드 실행 스크립트
│   └── app.module.ts            # 메인 모듈 (DB 설정 주입)
```

**핵심 설계 원칙:**
1. 환경 변수 기반 설정
2. 팩토리 패턴으로 DB 타입별 설정 생성
3. 확장 가능성: 새로운 DB 타입 추가 시 `database.config.ts`만 수정

---

## 📊 데이터 관리

### 데이터 구조

#### Messages (쪽지)

- `id`: 고유 ID
- `from`: 발신자 이름 (`string | null`)
- `fromTeam`: 발신자 팀 (`string | null`)
- `subject`: 제목
- `date`: 날짜
- `preview`: 미리보기
- `content`: 내용
- `read`: 읽음 여부
- `suspicious`: 의심스러운 메시지 여부
- `stage`: 단계 (1-7)
- `effects`: 특수 효과 (JSON)

**Effects 예시:**
```json
{
  "replyDisabled": true,              // 답장 비활성화
  "autoAppend": {                      // 자동 추가 메시지
    "delay": 5000,                     // 지연 시간 (ms)
    "content": "추가 내용",
    "from": "발신자"
  },
  "cannotDelete": true,                // 삭제 불가
  "profileMissing": true,              // 프로필 없음
  "grayedOut": true,                   // 회색 처리
  "contentDisappears": true,           // 읽은 후 내용 사라짐
  "lastSeen": "알 수 없음",            // 마지막 접속 시간
  "disappearsOnNextVisit": true        // 다음 방문 시 사라짐
}
```

#### Notices (공지사항)

- `id`: 고유 ID (문자열)
- `title`: 제목
- `author`: 작성자
- `date`: 날짜
- `category`: 카테고리
- `important`: 중요 여부
- `content`: 내용
- `requiresAgreement`: 동의 필요 여부
- `showConditions`: 표시 조건 (JSON)
- `nightOnly`: 야간 전용
- `unreadable`: 읽음 표시 안됨
- `effects`: 특수 효과 (JSON)

**ShowConditions 예시:**
```json
{
  "minChapter": 1,                     // 최소 Chapter
  "maxChapter": 5,                     // 최대 Chapter
  "nightOnly": true,                   // 야간 전용
  "requiresAgreement": true,           // 동의 필요
  "elapsedMinutes": 3,                 // 경과 시간 (분)
  "readNotices": 4                     // 읽은 공지 수
}
```

#### Users (사용자)

- `id`: 고유 ID
- `username`: 사용자명 (고유)
- `password`: 비밀번호 해시 (nullable)
- `isActive`: 활성 상태
- `gameState`: 게임 상태 (JSON)
- `readNotices`: 읽은 공지사항 ID 목록 (JSON)
- `readMessages`: 읽은 메시지 ID 목록 (JSON)
- `disappearedMessages`: 사라진 메시지 ID 목록 (JSON)
- `createdAt`: 생성 시간
- `updatedAt`: 수정 시간

**gameState 구조:**
```json
{
  "currentChapter": 1,
  "visitedPages": ["/dashboard", "/notices"],
  "triggeredEvents": ["event1"],
  "playerActions": {
    "readManual": false,
    "openedServerRoom": false,
    "triedToResist": false,
    "viewedAIMessages": 0,
    "readNotices": 0,
    "aiInteractions": 0,
    "agreedToHardWorker": false,
    "agreedAt": null
  },
  "employeeStatus": {},
  "aiAwarenessLevel": 0,
  "startTime": 1234567890,
  "username": "guest"
}
```

### 시드 데이터 실행

#### 로컬에서 실행

```bash
cd backend
npm run seed
```

#### Docker 컨테이너에서 실행

```bash
# 개발 환경
docker-compose -f docker-compose.dev.yml exec backend npm run seed

# 프로덕션 환경
docker-compose exec backend npm run seed
```

#### Docker DB 사용, 로컬에서 실행

```bash
# PostgreSQL만 실행
docker-compose -f docker-compose.dev.yml up -d postgres

# .env.local 설정
cat > backend/.env.local << EOF
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=hwdbu
DB_PASSWORD=heymi1i
DB_DATABASE=hard_worker_dev
NODE_ENV=development
EOF

# 시드 실행
cd backend
npm run seed
```

### 데이터 추가/수정

#### API를 통한 추가

**공지사항 추가:**
```bash
curl -X POST http://localhost:3001/notices \
  -H "Content-Type: application/json" \
  -d '{
    "id": "notice-id",
    "title": "제목",
    "author": "작성자",
    "date": "2026-01-30",
    "category": "카테고리",
    "important": false,
    "content": "내용",
    "showConditions": "{\"minChapter\": 1}",
    "nightOnly": false,
    "unreadable": false
  }'
```

**쪽지 추가:**
```bash
curl -X POST http://localhost:3001/messages \
  -H "Content-Type: application/json" \
  -d '{
    "from": "발신자",
    "fromTeam": "팀명",
    "subject": "제목",
    "date": "2026-01-30",
    "preview": "미리보기",
    "content": "내용",
    "stage": 1,
    "suspicious": false,
    "effects": "{\"replyDisabled\": true}"
  }'
```

#### 시드 스크립트 수정

`backend/src/database/seed.ts` 파일을 수정하고 재실행:

```bash
npm run seed
```

**주의**: 시드 스크립트는 기존 데이터를 모두 삭제하고 새로 생성합니다.

### 사용자 데이터 관리

#### 사용자별 저장 데이터

각 사용자는 다음 데이터가 데이터베이스에 저장됩니다:

1. **게임 상태 (gameState)**: 현재 챕터, 방문한 페이지, 플레이어 액션 등
2. **읽은 공지사항 (readNotices)**: 읽은 공지사항 ID 목록
3. **읽은 메시지 (readMessages)**: 읽은 메시지 ID 목록
4. **사라진 메시지 (disappearedMessages)**: 특수 효과로 사라진 메시지 ID 목록

#### API 엔드포인트

**게임 상태:**
- `GET /users/:username/game-state` - 게임 상태 조회
- `POST /users/:username/game-state` - 게임 상태 저장

**읽은 공지사항:**
- `GET /users/:username/read-notices` - 읽은 공지사항 목록 조회
- `POST /users/:username/read-notices` - 읽은 공지사항 추가
- `PUT /users/:username/read-notices` - 읽은 공지사항 목록 업데이트

**읽은 메시지:**
- `GET /users/:username/read-messages` - 읽은 메시지 목록 조회
- `POST /users/:username/read-messages` - 읽은 메시지 추가
- `PUT /users/:username/read-messages` - 읽은 메시지 목록 업데이트

**사라진 메시지:**
- `GET /users/:username/disappeared-messages` - 사라진 메시지 목록 조회
- `POST /users/:username/disappeared-messages` - 사라진 메시지 추가
- `PUT /users/:username/disappeared-messages` - 사라진 메시지 목록 업데이트

**기타:**
- `GET /users/:username` - 사용자 전체 데이터 조회
- `POST /users/:username/reset` - 사용자 데이터 초기화
- `POST /users/:username/reset-password` - 비밀번호 초기화

#### 데이터 확인

**데이터베이스에서 직접 확인:**
```bash
# PostgreSQL (Docker)
docker-compose -f docker-compose.dev.yml exec postgres psql -U hwdbu -d hard_worker_dev

# SQL 쿼리
SELECT username, game_state, read_notices, read_messages, disappeared_messages FROM users;
```

**API로 확인:**
```bash
# 사용자 데이터 조회
curl http://localhost:3001/users/guest

# 게임 상태 조회
curl http://localhost:3001/users/guest/game-state

# 읽은 공지사항 조회
curl http://localhost:3001/users/guest/read-notices
```

#### 자동 저장

다음 이벤트가 발생하면 자동으로 저장됩니다:

1. **게임 상태 변경 시** (1초 debounce)
   - 챕터 진행
   - 페이지 방문
   - 이벤트 트리거
   - AI 인지도 증가
   - 플레이어 액션

2. **공지사항 읽을 때** - 즉시 저장
3. **메시지 읽을 때** - 즉시 저장
4. **메시지 사라질 때** (특수 효과) - 즉시 저장

#### 마이그레이션

기존 localStorage 데이터는 자동으로 DB로 마이그레이션됩니다:

1. 첫 로드 시 localStorage 확인
2. DB에 데이터가 없으면 localStorage에서 불러옴
3. DB에 저장
4. localStorage 삭제

---

## 🔧 트러블슈팅

### 패키지 설치 오류

#### `--legacy-peer-deps` 필요

NestJS 11과 일부 패키지 간 peer dependency 충돌이 있을 수 있습니다:

```bash
npm install pg mysql2 --legacy-peer-deps
```

#### node_modules 재설치

```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### 데이터베이스 연결 실패

#### Docker 사용 시

```bash
# 데이터베이스 상태 확인
docker-compose -f docker-compose.dev.yml ps postgres

# 데이터베이스 로그 확인
docker-compose -f docker-compose.dev.yml logs postgres

# 데이터베이스가 준비될 때까지 대기
docker-compose -f docker-compose.dev.yml up -d postgres
# "database system is ready to accept connections" 메시지 확인 후
docker-compose -f docker-compose.dev.yml up -d backend
```

#### 로컬 개발 시

1. 환경 변수 확인: `.env.local` 파일이 올바른지 확인
2. 데이터베이스 실행 확인: MySQL/PostgreSQL이 실행 중인지 확인
3. 권한 확인: 사용자가 데이터베이스에 접근 권한이 있는지 확인

### 시드 스크립트 오류

#### 타입 오류

Entity 타입이 수정되었다면:

```bash
# Docker 컨테이너 재빌드
docker-compose -f docker-compose.dev.yml build backend

# 또는 로컬에서 타입 체크
cd backend
npx tsc --noEmit
```

#### 데이터베이스 연결 실패

시드 스크립트도 환경 변수를 읽습니다. `.env.local` 파일이 올바른지 확인하세요.

### 포트 충돌

```bash
# .env 파일에서 포트 변경
DB_PORT=5433  # PostgreSQL 포트 변경
```

### Docker 이미지 재빌드

```bash
# 캐시 없이 완전 재빌드
docker-compose -f docker-compose.dev.yml build --no-cache

# 특정 서비스만 재빌드
docker-compose -f docker-compose.dev.yml build --no-cache backend
```

### 컨테이너 내부 접속

```bash
# 백엔드 컨테이너 접속
docker-compose -f docker-compose.dev.yml exec backend sh

# 프론트엔드 컨테이너 접속
docker-compose -f docker-compose.dev.yml exec frontend sh

# PostgreSQL 접속
docker-compose -f docker-compose.dev.yml exec postgres psql -U hwdbu -d hard_worker_dev
```

### "Failed to fetch" 에러

#### 백엔드 서버 확인

```bash
# Docker 사용 시
docker-compose -f docker-compose.dev.yml ps backend
docker-compose -f docker-compose.dev.yml logs backend

# 로컬 사용 시
cd backend
npm run start:dev
```

#### 환경 변수 확인

프론트엔드 `.env.local` 파일 확인:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**중요**: 환경 변수를 변경한 후에는 Next.js 개발 서버를 재시작해야 합니다.

#### 네트워크 연결 테스트

브라우저 콘솔에서 직접 테스트:
```javascript
fetch('http://localhost:3001/health')
  .then(res => res.json())
  .then(data => console.log('Backend is running:', data))
  .catch(err => console.error('Backend connection failed:', err));
```

#### CORS 확인

백엔드 `main.ts`에서 CORS 설정 확인:
- Docker 환경: `http://frontend:3000` 허용
- 로컬 환경: `http://localhost:3000` 허용

### 사용자 데이터 관련 에러

#### "Failed to fetch" 에러 (user-api)

1. 백엔드 서버 확인
2. User 엔티티 확인 (백엔드 재시작 시 자동 생성)
3. API 엔드포인트 테스트:
```bash
curl http://localhost:3001/users/guest/game-state
```

#### 데이터가 저장되지 않음

1. 브라우저 콘솔에서 에러 확인
2. 네트워크 탭에서 API 요청 상태 확인
3. 백엔드 로그 확인

---

## 📝 주의사항

### 개발 환경

- `NODE_ENV=development`: `synchronize: true`로 스키마가 자동으로 동기화됩니다
- 환경 변수는 `.env.local` → `.env` 순서로 로드됩니다
- `.env.local`은 git에 커밋하지 마세요

### 프로덕션 환경

- `NODE_ENV=production`: `synchronize: false`로 설정되어 마이그레이션을 사용해야 합니다
- TypeORM 마이그레이션 사용 권장
- 연결 풀 설정이 자동으로 적용됩니다 (MySQL/PostgreSQL)
- `.env.local`은 절대 git에 커밋하지 마세요

### 데이터 관리

- 시드 스크립트는 기존 데이터를 모두 삭제하고 새로 생성합니다
- 프로덕션 환경에서는 백업 후 실행하세요
- Docker 볼륨을 사용하면 데이터가 영구 저장됩니다

---

## 🎯 장점

1. **기획 변경 시 코드 수정 불필요**: DB만 수정하면 됨
2. **확장성**: 새로운 효과나 조건을 쉽게 추가 가능
3. **관리 편의성**: API를 통해 실시간으로 데이터 관리
4. **버전 관리**: 시드 스크립트로 초기 데이터 관리
5. **MSA 구조**: 환경 변수만 변경하면 다양한 DB로 전환 가능
