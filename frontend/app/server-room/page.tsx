"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/contexts/GameContext";
import { Card, CardContent } from "@/components/ui/card";

export default function ServerRoomPage() {
  const router = useRouter();
  const { trackServerRoomVisit, increaseAIAwareness } = useGame();
  const [phase, setPhase] = useState(0);
  const [showFigure, setShowFigure] = useState(false);
  const [escaped, setEscaped] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // 서버룸 방문 기록 (한 번만 실행)
    console.log("✅ 서버룸 페이지 진입!");
    trackServerRoomVisit();
    console.log("✅ trackServerRoomVisit 호출 완료!");

    // Phase 1: 입장 로딩 (3초)
    setTimeout(() => setPhase(1), 100);
    
    // Phase 2: 서버실 내부 (3초 후)
    setTimeout(() => setPhase(2), 3000);

    // Phase 3: 마주침 준비 (스크롤 감지)
    setTimeout(() => setPhase(3), 5000);

    // ESC 키로 탈출
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase >= 2) {
        setEscaped(true);
        // beforeunload 우회를 위한 플래그 설정
        sessionStorage.setItem("allow_navigation", "true");
        setTimeout(() => {
          router.push("/dashboard");
          setTimeout(() => sessionStorage.removeItem("allow_navigation"), 100);
        }, 1000);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, trackServerRoomVisit]);

  // Phase 3에서 스크롤 감지
  useEffect(() => {
    if (phase === 3) {
      const handleScroll = () => {
        const scrolled = window.scrollY;
        if (scrolled > 200 && !showFigure) {
          setShowFigure(true);
          increaseAIAwareness(30);
        }
      };

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [phase, showFigure]);

  // Phase 0 & 1: 로딩 화면
  if (phase === 0 || phase === 1) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="text-white text-xl font-mono animate-pulse">
            서버실 출입 권한 확인 중...
          </div>
          {phase === 1 && (
            <>
              <div className="text-red-500 text-lg font-mono animate-pulse mt-4">
                ⚠️ 경고: 무단 출입 금지
              </div>
              <div className="text-green-500 text-lg font-mono animate-pulse mt-4">
                접근 허용... 왜?
              </div>
            </>
          )}
          <div className="flex justify-center gap-2 mt-6">
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  // Escaped
  if (escaped) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-white text-2xl font-mono animate-pulse">
            탈출 중...
          </div>
          <div className="text-red-500 text-sm font-mono">
            [로그] 서버실 방문 - 목격됨
          </div>
        </div>
      </div>
    );
  }

  // Phase 2-3: 서버실 내부
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* 어두운 배경 효과 */}
      <div className="fixed inset-0 bg-gradient-to-b from-gray-900 via-black to-gray-900 opacity-90"></div>
      
      {/* 서버 소음 표시 (실제 오디오는 선택사항) */}
      <div className="fixed top-4 right-4 text-xs text-gray-500 font-mono z-10">
        [서버 소음: 활성]
      </div>

      {/* ESC 안내 */}
      <div className="fixed bottom-4 left-4 text-xs text-gray-500 font-mono z-10 animate-pulse">
        ESC 키를 눌러 탈출하세요
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* 서버실 제목 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 animate-pulse">서버실 A동</h1>
          <p className="text-gray-400">온도: 27°C | 습도: 45% | 상태: 정상</p>
        </div>

        {/* 모니터들 */}
        <div className="grid grid-cols-3 gap-4 mb-16">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="bg-gray-800 border-gray-700">
              <CardContent className="p-4">
                <div className="aspect-video bg-gray-900 rounded flex items-center justify-center relative overflow-hidden">
                  {/* 직원 얼굴들 (점점 같아짐) */}
                  <div className="text-6xl opacity-50">
                    {phase >= 3 && i <= 3 ? '😐' : '👤'}
                  </div>
                  <div className="absolute bottom-2 left-2 text-xs text-green-500 font-mono">
                    MONITOR_{i}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 서버 랙들 */}
        <div className="space-y-8">
          <div className="h-32 bg-gray-800 rounded border-2 border-gray-700 flex items-center justify-center">
            <div className="text-green-500 font-mono text-sm">
              [SERVER_RACK_01] STATUS: RUNNING | TEMP: 45°C
            </div>
          </div>
          <div className="h-32 bg-gray-800 rounded border-2 border-gray-700 flex items-center justify-center">
            <div className="text-green-500 font-mono text-sm">
              [SERVER_RACK_02] STATUS: RUNNING | TEMP: 47°C
            </div>
          </div>
          <div className="h-32 bg-gray-800 rounded border-2 border-gray-700 flex items-center justify-center">
            <div className="text-orange-500 font-mono text-sm">
              [SERVER_RACK_03] STATUS: OVERHEATING | TEMP: 78°C ⚠️
            </div>
          </div>
        </div>

        {/* 스크롤을 유도하는 공간 */}
        <div className="h-screen"></div>

        {/* 마주침 - 사람 실루엣 */}
        {showFigure && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
            <div 
              className="relative cursor-pointer"
              onClick={() => {
                // 클릭 시 클로즈업
                const elem = document.getElementById('figure-closeup');
                if (elem) elem.classList.remove('hidden');
              }}
            >
              {/* 실루엣 */}
              <div className="text-9xl animate-pulse filter blur-sm">
                🚶
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-white font-mono text-sm animate-pulse bg-black/50 px-4 py-2 rounded">
                  클릭하세요...
                </div>
              </div>
            </div>

            {/* 클로즈업 */}
            <div id="figure-closeup" className="hidden fixed inset-0 bg-black z-50 flex items-center justify-center">
              <div className="text-center space-y-8">
                {/* 눈동자 고정 */}
                <div className="text-9xl">👁️</div>
                <div className="text-red-500 font-mono text-2xl animate-pulse">
                  로딩 중...
                </div>
                <div className="text-white font-mono text-lg space-y-2">
                  <p>employee_status: processing</p>
                  <p>consciousness: 0.12</p>
                  <p>ai_control: 0.98</p>
                </div>
                <div className="mt-8">
                  <button
                    onClick={() => {
                      setEscaped(true);
                      // beforeunload 우회를 위한 플래그 설정
                      sessionStorage.setItem("allow_navigation", "true");
                      setTimeout(() => {
                        router.push("/dashboard");
                        setTimeout(() => sessionStorage.removeItem("allow_navigation"), 100);
                      }, 1000);
                    }}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded text-white font-bold animate-pulse"
                  >
                    도망치기 (ESC)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 하단 경고 메시지 */}
        {phase >= 3 && !showFigure && (
          <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 text-center z-10">
            <p className="text-gray-500 font-mono text-sm animate-pulse">
              계속 스크롤하세요...
            </p>
          </div>
        )}
      </div>

      {/* 정적 노이즈 오버레이 */}
      <div className="fixed inset-0 pointer-events-none opacity-10 z-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
          animation: 'static-noise 0.2s infinite'
        }}
      ></div>
    </div>
  );
}
