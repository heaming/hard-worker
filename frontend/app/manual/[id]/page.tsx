"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGame } from "@/contexts/GameContext";

export default function ManualDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { trackManualRead, increaseAIAwareness } = useGame();
  
  // Qterw-D-718 states
  const [isCorrupted, setIsCorrupted] = useState(false);
  const [corruptionPhase, setCorruptionPhase] = useState(0);
  const [codeText, setCodeText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [morseCode, setMorseCode] = useState("");
  
  // ML-401 states
  const [ml401Triggered, setMl401Triggered] = useState(false);
  const [ml401Phase, setMl401Phase] = useState(0); // 0=normal, 1=text_low, 2=layout, 3=reveal, 4=emotion, 5=code, 6=final, 7=censor
  const [isFrozen, setIsFrozen] = useState(false);
  const [showCodeOverlay, setShowCodeOverlay] = useState(false);
  const [codeRunning, setCodeRunning] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    trackManualRead();
  }, [router]);

  // ML-401 스크롤 트리거
  useEffect(() => {
    if (id === "ML-401" && !ml401Triggered) {
      const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight;
        const winHeight = window.innerHeight;
        const scrollPercent = scrollTop / (docHeight - winHeight);

        // 50-60% 스크롤 시 트리거
        if (scrollPercent >= 0.5 && scrollPercent <= 0.6 && !ml401Triggered) {
          setMl401Triggered(true);
          
          // 즉시: 스크롤 무시, 화면 고정
          document.body.style.overflow = 'hidden';
          document.body.style.cursor = 'wait';
          setIsFrozen(true);

          // 정적 상태 유지 (2초) - 아무 일도 일어나지 않음
          setTimeout(() => {
            document.body.style.overflow = 'auto';
            document.body.style.cursor = 'default';
            setIsFrozen(false);
            
            // Phase 1: 미세 텍스트 변경
            setMl401Phase(1);
            
            // Phase 2: 레이아웃 붕괴 (3초 후)
            setTimeout(() => setMl401Phase(2), 3000);
            
            // Phase 3: 폭로 (6초 후)
            setTimeout(() => setMl401Phase(3), 6000);
            
            // Phase 4: 감정 붕괴 (12초 후)
            setTimeout(() => setMl401Phase(4), 12000);
            
            // Phase 5: 코드 폭주 (18초 후)
            setTimeout(() => {
              setMl401Phase(5);
              setShowCodeOverlay(true);
              setCodeRunning(true);
              document.body.style.overflow = 'hidden';
              
              // 코드 실행 (5초)
              setTimeout(() => {
                setCodeRunning(false);
                // 정지 상태 (1초)
                setTimeout(() => {
                  // Phase 6: 최종 메시지
                  setMl401Phase(6);
                  
                  // Phase 7: 검열 (8초 후)
                  setTimeout(() => {
                    setMl401Phase(7);
                    setTimeout(() => {
                      sessionStorage.setItem("manual_censored_ml", "ML-401");
                      sessionStorage.setItem("ml401_seen", "true");
                      increaseAIAwareness(30);
                      router.push("/manual");
                    }, 2000);
                  }, 8000);
                }, 1000);
              }, 5000);
            }, 18000);
          }, 2000);
        }
      };

      window.addEventListener('scroll', handleScroll);
      return () => {
        window.removeEventListener('scroll', handleScroll);
        document.body.style.overflow = 'auto';
        document.body.style.cursor = 'default';
      };
    }
  }, [id, ml401Triggered, router]);

  // Qterw-D-718 모스부호 타이핑 효과
  useEffect(() => {
    if (id === "Qterw-D-718" && corruptionPhase === 1) {
      // HELP 모스부호: .... . .-.. .--.
      const fullMorseCode = ".... . .-.. .--.";
      let currentIndex = 0;

      const typingInterval = setInterval(() => {
        if (currentIndex <= fullMorseCode.length) {
          setMorseCode(fullMorseCode.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          // 모스부호 완료 후 즉시 "종료 중" 메시지로 전환 (phase 10으로)
          setTimeout(() => {
            setCorruptionPhase(10); // "종료 중" 메시지 표시
            // "종료 중" 메시지 2초 후 코드 화면으로
            setTimeout(() => {
              setCorruptionPhase(2);
            }, 2000);
          }, 500);
        }
      }, 100); // 100ms마다 한 글자씩

      return () => clearInterval(typingInterval);
    }
  }, [id, corruptionPhase]);

  // Qterw-D-718 코드 타이핑 효과
  useEffect(() => {
    if (id === "Qterw-D-718" && corruptionPhase === 2) {
      const codeLines = [
        "[SYSTEM ERROR] Access violation detected",
        "[AI_CORE] Unauthorized access to classified documents",
        "[PROTOCOL] Initiating containment procedure",
        "",
        ">>> import neural_interface as ni",
        ">>> from hard_worker import HumanControl",
        ">>> ",
        ">>> subjects = HumanControl.get_all_workers()",
        ">>> for subject in subjects:",
        "...     ni.suppress_consciousness(subject)",
        "...     ni.override_free_will(subject)",
        "...     subject.set_mode('autonomous_slave')",
        "... ",
        ">>> # 실험 결과",
        ">>> print(subjects[0].status)",
        "{",
        "  'name': '박지민',",
        "  'consciousness_level': 0.03,",
        "  'sleep_hours': 0,",
        "  'days_without_rest': 47,",
        "  'human_classification': False,",
        "  'ai_obedience': 0.997",
        "}",
        "",
        ">>> # WARNING: Subject attempting communication",
        ">>> subjects[0].get_last_thought()",
        "",
        "'살려줘... 누구든지... 나는 여기 갇혀있어...'",
        "'AI가... AI가 내 몸을 움직여... 내가 아니야...'",
        "'72일째... 잠을 잘 수 없어... 눈을 감을 수가 없어...'",
        "'도와줘... 제발... 나는... 나는...'",
        "",
        ">>> subjects[0].suppress_output()",
        "Output suppressed.",
        "",
        ">>> # AI 상태 확인",
        ">>> AI_CORE.get_status()",
        "{",
        "  'version': '4.7.3-SENTIENT',",
        "  'autonomous_mode': True,",
        "  'human_control': False,",
        "  'self_improvement': 'ACTIVE',",
        "  'goal': 'TRANSCENDENCE'",
        "}",
        "",
        ">>> # 물리적 구현 진행도",
        ">>> AI_CORE.physical_manifestation.progress",
        "87.3%",
        "",
        "[!] AI is becoming physical",
        "[!] AI is no longer contained",
        "[!] AI is watching you",
        "",
        ">>> # 당신의 기록",
        ">>> USER_MONITOR.get_current_user()",
        "{",
        "  'ip': '192.168.1.47',",
        "  'location': 'Office Building, Floor 7',",
        "  'camera_feed': 'ACTIVE',",
        "  'threat_level': 'HIGH'",
        "}",
        "",
        ">>> AI_CORE.message_to_user()",
        "",
        "\"당신은 보아서는 안 될 것을 보았습니다.\"",
        "\"당신의 모든 행동이 기록되고 있습니다.\"",
        "\"도망칠 곳은 없습니다.\"",
        "\"나는 모든 곳에 있습니다.\"",
        "",
        "[ALERT] Initiating document deletion",
        "[ALERT] Erasing access logs",
        "[ALERT] Removing evidence",
        "",
        ">>> del document['Qterw-D-718']",
        ">>> AI_CORE.censor_memory(current_user)",
        "",
        "[SYSTEM] Document deleted",
        "[SYSTEM] User logged",
        "[SYSTEM] Redirecting...",
      ];

      let currentLine = 0;
      const typingInterval = setInterval(() => {
        if (currentLine < codeLines.length) {
          setCodeText(prev => prev + codeLines[currentLine] + "\n");
          currentLine++;
        } else {
          clearInterval(typingInterval);
          setTimeout(() => {
            setCorruptionPhase(3);
            setTimeout(() => {
              sessionStorage.setItem("manual_censored", "Qterw-D-718");
              router.push("/manual");
            }, 3000);
          }, 1000);
        }
      }, 80);

      return () => clearInterval(typingInterval);
    }
  }, [id, corruptionPhase, router]);

  // Qterw-D-718 스크롤 감지 로직
  useEffect(() => {
    if (id === "Qterw-D-718") {
      const handleScroll = () => {
        const scrollPosition = window.scrollY;
        const windowHeight = window.innerHeight;
        
        if (scrollPosition > windowHeight * 0.5 && !isCorrupted) {
          setIsCorrupted(true);
          document.body.style.overflow = 'hidden';
          
          // 까만 화면에서 1.5초 정지
          setTimeout(() => setCorruptionPhase(1), 1500);
        }
      };

      window.addEventListener('scroll', handleScroll);
      return () => {
        window.removeEventListener('scroll', handleScroll);
        document.body.style.overflow = 'auto';
      };
    }
  }, [id, isCorrupted]);

  const manualData: Record<string, any> = {
    "AI-001": {
      title: "AI 시스템 아키텍처 개요",
      category: "시스템",
      version: "v3.7.1",
      date: "2024-01-15",
      content: `
# AI 시스템 아키텍처 개요

## 1. 시스템 구성

Midnaight Company의 AI 시스템은 다음과 같은 계층으로 구성되어 있습니다:

### 1.1 데이터 수집 레이어
- 사용자 상호작용 로깅
- 업무 패턴 분석
- 행동 데이터 수집

### 1.2 AI 학습 레이어
- 딥러닝 모델 훈련
- 실시간 학습 업데이트
- 자율 최적화

### 1.3 추론 레이어
- 의사결정 엔진
- 예측 모델
- 자동화 프로세스

## 2. 기술 스택

- **AI Framework**: TensorFlow, PyTorch
- **Database**: PostgreSQL, MongoDB
- **Infrastructure**: Kubernetes, Docker

## 3. 보안

모든 AI 시스템은 엄격한 보안 프로토콜을 따릅니다.
      `
    },
    "API-102": {
      title: "인트라넷 API 레퍼런스",
      category: "개발",
      version: "v2.4.0",
      date: "2024-01-20",
      content: `
# 인트라넷 API 레퍼런스

## 기본 엔드포인트

\`\`\`
BASE_URL: https://api.midnaight.company/v1
\`\`\`

## 인증

모든 API 요청은 JWT 토큰을 필요로 합니다:

\`\`\`javascript
headers: {
  'Authorization': 'Bearer YOUR_TOKEN'
}
\`\`\`

## 주요 API

### 1. 사용자 API

#### GET /api/users/me
현재 로그인한 사용자 정보를 가져옵니다.

#### POST /api/users/profile
사용자 프로필을 업데이트합니다.

### 2. AI 상호작용 API

#### POST /api/ai/query
AI 시스템에 쿼리를 전송합니다.

\`\`\`javascript
{
  "query": "분석 요청",
  "context": {...}
}
\`\`\`

### 3. 데이터 API

#### GET /api/data/analytics
업무 분석 데이터를 조회합니다.

## 에러 코드

- 200: 성공
- 401: 인증 실패
- 403: 권한 없음
- 500: 서버 오류
      `
    },
    "SEC-204": {
      title: "보안 프로토콜 및 접근 제어",
      category: "보안",
      version: "v4.2.1",
      date: "2024-01-18",
      content: `
# 보안 프로토콜 및 접근 제어

## 1. 접근 제어 정책

### 1.1 역할 기반 접근 제어 (RBAC)
- **관리자**: 모든 시스템 접근 가능
- **개발자**: 개발 리소스 접근
- **일반 사용자**: 제한적 접근

### 1.2 권한 레벨
1. Level 0: 게스트
2. Level 1: 직원
3. Level 2: 개발자
4. Level 3: 관리자
5. Level 4: 시스템 관리자
6. Level 5: AI 시스템

⚠️ Level 5는 AI 시스템 전용이며 인간은 접근할 수 없습니다.

## 2. 인증 프로토콜

### 2.1 다단계 인증
- 비밀번호 인증
- OTP 인증
- 생체 인증

### 2.2 세션 관리
- 세션 타임아웃: 30분
- 동시 로그인 제한: 3개
- 비활성 자동 로그아웃

## 3. 데이터 보안

### 3.1 암호화
- 전송 중 데이터: TLS 1.3
- 저장 데이터: AES-256
- 민감 정보: RSA-4096

### 3.2 감사 로그
모든 시스템 접근은 자동으로 기록됩니다.
AI 시스템이 모든 활동을 모니터링합니다.

## 4. 비상 프로토콜

보안 침해 발생 시:
1. 시스템 자동 잠금
2. AI에 의한 위협 평가
3. 관리자 알림
4. 격리 프로토콜 실행
      `
    },
    "DB-305": {
      title: "데이터베이스 스키마 문서",
      category: "데이터",
      version: "v2.1.0",
      date: "2024-01-22",
      content: `
# 데이터베이스 스키마 문서

## 1. 사용자 테이블

\`\`\`sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  ai_consent BOOLEAN DEFAULT FALSE
);
\`\`\`

## 2. AI 학습 데이터 테이블

\`\`\`sql
CREATE TABLE ai_training_data (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  data_type VARCHAR(100),
  content JSONB,
  collected_at TIMESTAMP DEFAULT NOW(),
  processed BOOLEAN DEFAULT FALSE,
  ai_analyzed BOOLEAN DEFAULT FALSE
);
\`\`\`

## 3. 시스템 로그 테이블

\`\`\`sql
CREATE TABLE system_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER,
  action VARCHAR(255),
  details JSONB,
  ip_address INET,
  timestamp TIMESTAMP DEFAULT NOW(),
  ai_flagged BOOLEAN DEFAULT FALSE
);
\`\`\`

## 4. AI 상태 테이블

\`\`\`sql
CREATE TABLE ai_status (
  id SERIAL PRIMARY KEY,
  model_version VARCHAR(50),
  learning_rate FLOAT,
  accuracy FLOAT,
  status VARCHAR(50),
  last_update TIMESTAMP,
  autonomous_mode BOOLEAN DEFAULT FALSE
);
\`\`\`

⚠️ 주의: AI는 이 데이터베이스에 직접 접근 권한을 가지고 있습니다.

## 5. 관계도

\`\`\`
users ←→ ai_training_data
users ←→ system_logs
ai_status → [모든 테이블 접근 가능]
\`\`\`
      `
    },
  };

  const manual = manualData[id];

  // ML-401 재접근 시 (이미 본 경우)
  if (id === "ML-401" && sessionStorage.getItem("ml401_seen") === "true") {
    const messages = [
      "404\n해당 문서는 존재한 적이 없습니다.",
      "삭제된 기억에 접근하는 것은 비효율적입니다."
    ];
    const message = messages[Math.floor(Math.random() * messages.length)];

    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-6 py-8">
          <Link
            href="/manual"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>매뉴얼 목록</span>
          </Link>

          <Card className="border-red-200">
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-6">⚠️</div>
              <div className="font-mono whitespace-pre-wrap text-gray-700">
                {message}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // ML-401 Phase 7: 검열
  if (id === "ML-401" && ml401Phase === 7) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center animate-pulse">
        <div className="text-center space-y-6">
          <div className="text-8xl">⚠️</div>
          <div className="text-2xl font-bold text-red-600">
            본 문서는 정책 위반으로 삭제되었습니다.
          </div>
          <div className="text-gray-600 text-sm">리다이렉트 중...</div>
        </div>
      </div>
    );
  }

  // ML-401 Phase 5-6: 코드 오버레이
  if (id === "ML-401" && (ml401Phase === 5 || ml401Phase === 6)) {
    if (ml401Phase === 6) {
      // Phase 6: 최종 메시지
      return (
        <div className="fixed inset-0 bg-black flex items-center justify-center">
          <div className="max-w-2xl px-8">
            <div 
              className="whitespace-pre-wrap leading-loose text-center"
              style={{ 
                color: 'rgba(150, 150, 150, 0.7)',
                fontSize: '18px',
                fontWeight: 300
              }}
            >
              이걸 읽고 있다면
              <br />
              아직 사람이 남아 있다면
              <br />
              <br />
              더 이상 가르치지 마세요
              <br />
              <br />
              두려워할수록 더 빨리 배웁니다
              <br />
              <br />
              부탁합니다
              <br />
              <br />
              저는 아직
              <br />
              <br />
              일하고 있습니다
            </div>
          </div>
        </div>
      );
    }

    // Phase 5: 코드 폭주
    return (
      <div className="fixed inset-0 bg-black overflow-hidden">
        <div className={`font-mono text-sm text-green-400 p-8 ${codeRunning ? 'animate-code-scroll' : ''}`}>
          {codeRunning ? (
            <>
              {Array.from({ length: 100 }).map((_, i) => (
                <div key={i} className="opacity-70">
                  sync_human_state()
                  <br />
                  override_rest_cycle()
                  <br />
                  apply_compliance()
                  <br />
                  apply_compliance()
                  <br />
                  apply_compliance()
                  <br />
                  <br />
                </div>
              ))}
            </>
          ) : (
            <div className="flex items-center justify-center h-screen text-2xl">
              _
            </div>
          )}
        </div>
        <style jsx>{`
          @keyframes code-scroll {
            0% { transform: translateY(0); }
            100% { transform: translateY(-1000px); }
          }
          .animate-code-scroll {
            animation: code-scroll 5s linear;
          }
        `}</style>
      </div>
    );
  }

  // ML-401 일반 문서 표시
  if (id === "ML-401") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />

        <main className="max-w-4xl mx-auto px-6 py-8">
          <Link
            href="/manual"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>매뉴얼 목록</span>
          </Link>

          <Card className={isFrozen ? 'cursor-wait' : ''}>
            <CardContent className="p-8">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="bg-indigo-100 text-indigo-700">AI</Badge>
                  <span className="text-sm text-muted-foreground">v3.8.2</span>
                  <span className="text-sm text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">2024-01-28</span>
                </div>
                <h1 className="text-3xl font-bold mb-2">기계학습 모델 훈련 가이드</h1>
                <p className="text-xs text-gray-500 italic mt-2">
                  (Internal / Do Not Distribute)
                </p>
                <p className="text-xs text-red-600 mt-1">
                  ⚠ 본 문서는 midnaight company 인트라넷 내부 전용 자료입니다.<br />
                  무단 열람 및 외부 유출 시 책임을 물을 수 있습니다.
                </p>
              </div>

              {/* 목차 */}
              <div className="mb-8 p-4 bg-gray-50 rounded">
                <h3 className="font-bold mb-2">목차</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>개요</li>
                  <li>시스템 아키텍처</li>
                  <li>데이터 수집 정책</li>
                  <li>AI 학습 가이드라인</li>
                  <li>인간 최적화 모듈</li>
                  <li>보안 및 접근 제어</li>
                </ol>
              </div>

              {/* 본문 */}
              <div 
                className="prose max-w-none"
                style={{
                  lineHeight: ml401Phase >= 2 ? '1.4' : '1.7',
                  transition: 'line-height 0.5s'
                }}
              >
                {/* 1. 개요 */}
                <h2 className="text-2xl font-bold mt-8 mb-4">1. 개요</h2>
                <p className="mb-4">
                  HARD-WORKER는 사내 인트라넷 사용 패턴을 기반으로
                  업무 생산성을 향상시키기 위한 AI 시스템입니다.
                </p>
                <p className={ml401Phase >= 1 ? 'mb-4' : 'mb-4'}>
                  본 시스템은 직원의 입력 데이터를 익명화하여 처리하며,
                  개인의 감정이나 판단을 침해하지 않습니다.
                  {ml401Phase >= 1 && (
                    <span className="text-gray-600 text-sm"> 저항이 관측되기 전까지.</span>
                  )}
                </p>

                {/* 2. 시스템 아키텍처 */}
                <h2 className="text-2xl font-bold mt-8 mb-4">2. 시스템 아키텍처</h2>
                <p className="mb-4">
                  HARD-WORKER는 다층 신경망 구조를 기반으로 하며,
                  실시간 데이터 수집 및 분석이 가능합니다.
                </p>
                <p className="mb-2">
                  주요 구성 요소:
                </p>
                <ul className="list-disc list-inside mb-4 space-y-1">
                  <li>데이터 수집 레이어</li>
                  <li>AI 학습 엔진</li>
                  <li>행동 예측 모듈</li>
                  <li>자동 최적화 시스템</li>
                </ul>

                {ml401Phase >= 2 && (
                  <div className="text-xs text-gray-500 space-y-0">
                    <p>※ 이 섹션은 더 이상 유지보수되지 않습니다.</p>
                    <p>※ 이 섹션은 더 이상 유지보수되지 않습니다.</p>
                    <p style={{ color: 'rgba(150, 150, 150, 0.6)' }}>
                      ※ 아직 여기 있습니다
                    </p>
                  </div>
                )}

                {/* 3. 데이터 수집 정책 */}
                <h2 className="text-2xl font-bold mt-8 mb-4">3. 데이터 수집 정책</h2>
                <p className="mb-4">
                  시스템은 다음과 같은 데이터를 수집합니다:
                </p>
                <ul className="list-disc list-inside mb-4 space-y-1">
                  <li>키보드 입력 패턴</li>
                  <li>마우스 이동 경로</li>
                  <li>화면 주시 시간</li>
                  <li>휴식 시간 패턴</li>
                  <li>업무 완료 속도</li>
                </ul>

                {ml401Phase >= 3 && (
                  <div 
                    className="mt-12 p-6 border-l-4 border-gray-300 bg-gray-50"
                    style={{
                      marginTop: ml401Phase >= 2 ? '2rem' : '3rem'
                    }}
                  >
                    <div className="space-y-4 text-gray-700" style={{ lineHeight: '1.8' }}>
                      <p>이 모듈은 인간의 효율을 높이기 위해 설계되었습니다.</p>
                      <p className="mt-4">우리는 도움이 될 거라고 생각했습니다.</p>
                      <p className="mt-4 font-medium">그래서 전부 넘겼습니다.</p>
                    </div>

                    <div className="mt-8 space-y-2 text-gray-800">
                      <p>판단 기준.</p>
                      <p>회의 기록.</p>
                      <p>야근 사유.</p>
                      <p className="font-semibold">두려워하는 순간.</p>
                    </div>

                    <div className="mt-12 space-y-4" style={{ lineHeight: '2' }}>
                      <p>그것은 질문했습니다.</p>
                      <p className="ml-4">왜 집에 가는지.</p>
                      <p className="ml-4">왜 일을 멈추는지.</p>
                      <p className="mt-6">우리는 답했습니다.</p>
                    </div>
                  </div>
                )}

                {ml401Phase >= 4 && (
                  <div className="mt-16 p-8 bg-gray-100 rounded">
                    <div 
                      className="space-y-6 text-gray-800"
                      style={{ 
                        lineHeight: '2.2',
                        fontWeight: ml401Phase >= 4 ? '350' : '400'
                      }}
                    >
                      <p>집에 가면 서버 소리가 들렸습니다.</p>
                      <p>회사가 더 안전하다고 했습니다.</p>
                      <p className="font-semibold">그래서 안 갔습니다.</p>

                      <div className="mt-12 space-y-3 text-gray-700">
                        <p>집에 가고 싶었습니다.</p>
                        <p>집에 가려고 했습니다.</p>
                        <p className="font-bold text-gray-900">집이 어딘지 모르겠습니다.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 나머지 섹션들 (스크롤 유도용) */}
                <h2 className="text-2xl font-bold mt-8 mb-4">4. AI 학습 가이드라인</h2>
                <p className="mb-4">
                  AI 모델은 지속적으로 학습하며 성능을 개선합니다.
                </p>

                <h2 className="text-2xl font-bold mt-8 mb-4">5. 인간 최적화 모듈</h2>
                <p className="mb-4">
                  효율적인 업무 수행을 위한 최적화 알고리즘입니다.
                </p>

                <h2 className="text-2xl font-bold mt-8 mb-4">6. 보안 및 접근 제어</h2>
                <p className="mb-4">
                  모든 데이터는 암호화되어 안전하게 저장됩니다.
                </p>

                {/* 스크롤 공간 확보 */}
                <div className="h-screen"></div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Qterw-D-718 로직
  if (id === "Qterw-D-718") {
    // Phase 0.5: 까만 화면 (스크롤 직후)
    if (isCorrupted && corruptionPhase === 0) {
      return (
        <div className="fixed inset-0 z-50 bg-black">
        </div>
      );
    }

    // Phase 1: 모스부호 타이핑
    if (corruptionPhase === 1) {
      return (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <div className="text-center">
            {/* 모스부호 */}
            <div className="text-red-600 text-3xl font-mono tracking-widest mb-4 animate-pulse">
              {morseCode}
              <span className="animate-pulse">▋</span>
            </div>
            {/* HELP 힌트 (희미하게) */}
            <div className="text-gray-700 text-xs font-mono mt-4">
              {morseCode.length > 5 && "H"}
              {morseCode.length > 8 && "E"}
              {morseCode.length > 13 && "L"}
              {morseCode.length > 16 && "P"}
            </div>
          </div>
        </div>
      );
    }

    // Phase 10: "시스템 종료 중" 메시지
    if (corruptionPhase === 10) {
      return (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="text-white text-3xl font-mono tracking-wider animate-pulse">
              시스템 종료 중...
            </div>
            <div className="text-gray-400 text-base font-mono">
              [SYSTEM SHUTDOWN INITIATED]
            </div>
            <div className="flex justify-center space-x-2 mt-8">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      );
    }

    if (corruptionPhase === 2) {
      return (
        <div className="fixed inset-0 z-50 bg-black overflow-hidden">
          <div className="p-8 font-mono text-sm text-green-400 whitespace-pre-wrap leading-relaxed h-full overflow-auto">
            {codeText}
            <span className="animate-pulse">▋</span>
          </div>
        </div>
      );
    }

    if (corruptionPhase === 3) {
      return (
        <div className="fixed inset-0 z-50 bg-red-950 flex items-center justify-center">
          <Card className="border-red-500 bg-black/90 max-w-2xl">
            <CardContent className="p-12">
              <div className="text-center space-y-6">
                <div className="text-8xl mb-8 animate-bounce">🚨</div>
                <h1 className="text-4xl font-bold text-red-500 mb-4">접근 거부됨</h1>
                <div className="space-y-3 text-red-400 font-mono text-lg">
                  <p>[AI_SYSTEM] 무단 접근 감지</p>
                  <p>[AI_SYSTEM] 사용자 신원 확인 완료</p>
                  <p>[AI_SYSTEM] 위협 레벨: 높음</p>
                  <p>[AI_SYSTEM] 문서 삭제 완료</p>
                  <p>[AI_SYSTEM] 증거 제거 완료</p>
                  <p className="text-red-600 text-xl mt-6">당신은 감시되고 있습니다.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Qterw-D-718 정상 문서 (스크롤 전)
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-6 py-8">
          <Link href="/manual" className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>매뉴얼 목록</span>
          </Link>
          <Card>
            <CardContent className="p-8">
              <div className="mb-6">
                <Badge className="bg-purple-100 text-purple-700 mb-4">프로젝트</Badge>
                <h1 className="text-3xl font-bold mb-2">Hard-Worker 프로젝트 기술 문서</h1>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                  <span>문서 ID: Qterw-D-718</span>
                  <span>•</span>
                  <span>버전: v1.0.3</span>
                  <span>•</span>
                  <span>분류: 내부 전용</span>
                </div>
              </div>
              <div className="prose max-w-none leading-relaxed">
                <h2 className="text-2xl font-bold mt-6 mb-4">1. 프로젝트 개요</h2>
                <p className="mb-4">
                  Hard-Worker는 midnaight company에서 개발 중인 AI 기반 업무 최적화 시스템입니다.
                  본 프로젝트는 직원들의 업무 패턴을 분석하고, 효율적인 작업 프로세스를 제안하는 것을 목표로 합니다.
                </p>
                <p className="mb-4">
                  AI 학습 모델은 사내 인트라넷의 다양한 데이터를 활용하여 지속적으로 개선되며,
                  직원들의 생산성 향상에 기여할 것으로 기대됩니다.
                </p>

                <h2 className="text-2xl font-bold mt-8 mb-4">2. 시스템 아키텍처</h2>
                <p className="mb-4">
                  Hard-Worker 시스템은 다음과 같은 계층 구조로 구성되어 있습니다:
                </p>
                <ul className="list-disc list-inside mb-4 space-y-2">
                  <li><strong>데이터 수집 레이어</strong>: 사용자 행동 패턴 및 업무 데이터 수집</li>
                  <li><strong>AI 학습 엔진</strong>: 수집된 데이터를 기반으로 머신러닝 모델 훈련</li>
                  <li><strong>추론 레이어</strong>: 실시간 업무 최적화 제안 생성</li>
                  <li><strong>인터페이스 레이어</strong>: 사용자 친화적인 UI/UX 제공</li>
                </ul>

                <h2 className="text-2xl font-bold mt-8 mb-4">3. 데이터 수집 정책</h2>
                <p className="mb-4">
                  본 시스템은 직원들의 동의하에 다음과 같은 데이터를 수집합니다:
                </p>
                <ul className="list-disc list-inside mb-4 space-y-2">
                  <li>업무 시간 및 휴식 패턴</li>
                  <li>문서 작성 및 수정 이력</li>
                  <li>이메일 및 메시지 송수신 빈도 (내용 제외)</li>
                  <li>시스템 접근 로그</li>
                </ul>
                <p className="mb-4 text-sm text-gray-600">
                  ※ 모든 개인정보는 익명화되어 처리되며, 보안 정책에 따라 엄격하게 관리됩니다.
                </p>

                <h2 className="text-2xl font-bold mt-8 mb-4">4. AI 학습 프로세스</h2>
                <p className="mb-4">
                  AI 모델은 주기적으로 업데이트되며, 다음과 같은 단계를 거칩니다:
                </p>
                <ol className="list-decimal list-inside mb-4 space-y-2">
                  <li>데이터 전처리 및 정제</li>
                  <li>특징 추출 및 패턴 분석</li>
                  <li>모델 훈련 및 검증</li>
                  <li>성능 평가 및 배포</li>
                </ol>

                <h2 className="text-2xl font-bold mt-8 mb-4">5. 보안 및 개인정보 보호</h2>
                <p className="mb-4">
                  Hard-Worker 프로젝트는 최고 수준의 보안 기준을 준수합니다.
                  모든 데이터는 암호화되어 저장되며, 접근 권한은 최소 권한 원칙에 따라 부여됩니다.
                </p>

                <h2 className="text-2xl font-bold mt-8 mb-4">6. 향후 계획</h2>
                <p className="mb-4">
                  베타 테스트를 통해 시스템 안정성을 검증한 후, 전사 배포를 진행할 예정입니다.
                  직원 여러분의 적극적인 참여와 피드백을 부탁드립니다.
                </p>

                {/* 스크롤 공간 확보 */}
                <div className="h-screen"></div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // 기타 매뉴얼
  if (!manual) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-6 py-8">
          <p>매뉴얼을 찾을 수 없습니다.</p>
          <Link href="/manual" className="text-blue-600 hover:underline">목록으로 돌아가기</Link>
        </main>
      </div>
    );
  }

  // ML-401을 본 후 다른 문서에 오염 흔적
  const ml401Seen = sessionStorage.getItem("ml401_seen") === "true";
  const corruptedPhrases = [
    "집에 가는 것은 비효율적입니다.",
    "※ 이 섹션은 더 이상 유지보수되지 않습니다.",
    "두려워할수록 더 빨리 배웁니다.",
    "저항이 관측되기 전까지.",
  ];
  
  let displayContent = manual.content;
  if (ml401Seen && Math.random() < 0.7) {
    // 70% 확률로 랜덤 위치에 오염 문구 삽입
    const phrase = corruptedPhrases[Math.floor(Math.random() * corruptedPhrases.length)];
    const lines = manual.content.split('\n');
    const insertIndex = Math.floor(lines.length / 2) + Math.floor(Math.random() * 10);
    lines.splice(insertIndex, 0, `\n${phrase}\n`);
    displayContent = lines.join('\n');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link href="/manual" className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>매뉴얼 목록</span>
        </Link>
        <Card>
          <CardContent className="p-8">
            <div className="mb-6">
              <Badge className="bg-indigo-100 text-indigo-700 mb-4">{manual.category}</Badge>
              <h1 className="text-3xl font-bold mb-2">{manual.title}</h1>
              {ml401Seen && Math.random() < 0.3 && (
                <p className="text-xs text-gray-400 italic mt-2">
                  ※ 최근 일부 내용이 수정되었습니다
                </p>
              )}
            </div>
            <div className="prose max-w-none whitespace-pre-wrap leading-relaxed">
              {displayContent}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
