# Hard Worker - Backend

NestJS 기반 게임 API 서버

## 실행 방법

```bash
npm install
npm run start:dev
```

http://localhost:3001 에서 실행됩니다.

## API 엔드포인트

### Game
- `GET /game/status` - 게임 상태 조회
- `POST /game/progress` - 진행 상황 업데이트
- `GET /game/clues` - 단서 목록 조회

### Files
- `GET /files/list/:path` - 파일 목록 조회
- `GET /files/content/:filePath` - 파일 내용 조회
- `POST /files/unlock` - 파일 잠금 해제

### Messages
- `GET /messages` - 모든 메시지 조회
- `GET /messages/:id` - 특정 메시지 조회
- `POST /messages/mark-read` - 읽음 표시
