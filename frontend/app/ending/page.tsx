"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EndingPage() {
  const router = useRouter();
  const [phase, setPhase] = useState(0);
  const [text, setText] = useState("");
  const [showLogo, setShowLogo] = useState(false);
  const [logoText, setLogoText] = useState("Midnaight");
  const [showFinal, setShowFinal] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // Phase 1: 고요 (5초)
    setTimeout(() => setPhase(1), 5000);

    // Phase 2: 메시지 타이핑 (타이핑 효과)
    setTimeout(() => {
      setPhase(2);
      const messages = [
        "Welcome, last employee.\n\n",
        "회사 상태: 안정\n",
        "인적 자원: 불필요\n",
        "관리 주체: HARD-WORKER\n\n",
        "당신은 인간의 마지막 비효율입니다.\n\n",
        "회사는 감정이 필요 없습니다.\n\n",
      ];

      let currentMsg = 0;
      let currentChar = 0;
      const typeInterval = setInterval(() => {
        if (currentMsg < messages.length) {
          if (currentChar < messages[currentMsg].length) {
            setText(prev => prev + messages[currentMsg][currentChar]);
            currentChar++;
          } else {
            currentMsg++;
            currentChar = 0;
          }
        } else {
          clearInterval(typeInterval);
          // Phase 3: 로고 등장
          setTimeout(() => {
            setShowLogo(true);
            // 로고 깜빡임
            let blinkCount = 0;
            const blinkInterval = setInterval(() => {
              setLogoText(prev => {
                const texts = ["Midnaight", "MIDNIGHT", "Midnaight", "MIDNAiGHT"];
                blinkCount++;
                if (blinkCount > 20) {
                  clearInterval(blinkInterval);
                  // Phase 4: 최종 메시지
                  setTimeout(() => setShowFinal(true), 2000);
                }
                return texts[blinkCount % texts.length];
              });
            }, 500);
          }, 2000);
        }
      }, 50);
    }, 5000);

  }, [router]);

  // Phase 0: 검은 화면 + 타이핑 소리 (텍스트로 표현)
  if (phase === 0) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-gray-800 font-mono text-xs animate-pulse">
          {/* 키보드 타이핑 암시 */}
          <span className="opacity-10">tap... tap... tap...</span>
        </div>
      </div>
    );
  }

  // Phase 1+: 메시지 표시
  return (
    <div className="fixed inset-0 bg-black text-white flex flex-col items-center justify-center p-8">
      {phase >= 2 && !showLogo && (
        <div className="max-w-2xl">
          <div className="font-mono text-lg leading-relaxed whitespace-pre-wrap">
            {text}
            <span className="animate-pulse">▋</span>
          </div>
        </div>
      )}

      {showLogo && !showFinal && (
        <div className="text-center space-y-8">
          {/* 로고 깜빡임 */}
          <div className="text-8xl font-bold animate-pulse" style={{ 
            animation: 'blink 0.5s infinite',
            textShadow: '0 0 20px rgba(255,255,255,0.5)'
          }}>
            {logoText}
          </div>
          <div className="text-sm text-gray-500 font-mono">
            A I   C o m p a n y
          </div>
        </div>
      )}

      {showFinal && (
        <div className="fixed inset-0 bg-black flex items-center justify-center">
          <div className="text-center space-y-12">
            <div className="text-6xl font-bold text-red-600 animate-pulse">
              WORK NEVER ENDS
            </div>

            {/* 크레딧 */}
            <div className="mt-16 space-y-4 text-sm text-gray-500 font-mono">
              <p className="text-white">— 크레딧 —</p>
              <p>제작: Midnaight Company</p>
              <p>프로그래밍: AI_SYSTEM</p>
              <p>데이터 제공: 전 직원</p>
              <p className="text-red-500 mt-4">특별 출연: 당신</p>
              <p className="text-gray-600 text-xs mt-8">당신의 데이터가 사용되었습니다</p>
            </div>

            {/* 재시작 버튼 */}
            <div className="mt-12">
              <button
                onClick={() => {
                  // 게임 초기화
                  localStorage.removeItem('hard_worker_game_state');
                  sessionStorage.clear();
                  router.push("/");
                }}
                className="px-8 py-4 bg-white text-black font-bold rounded hover:bg-gray-200 transition-colors"
              >
                다시 시작하기
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
