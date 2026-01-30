"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { useChapter } from "@/hooks/useChapter";
import ResistanceModal from "@/components/ResistanceModal";

interface SystemLog {
  time: string;
  type: "info" | "warning" | "error";
  message: string;
}

export default function Dashboard() {
  const router = useRouter();
  const { trackPageVisit, setUsername } = useGame();
  const { chapter, username } = useChapter();
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [employeeCount, setEmployeeCount] = useState(247);
  const [showResistanceModal, setShowResistanceModal] = useState(false);

  // Chapter 6 자동 엔딩 리다이렉트
  useEffect(() => {
    if (chapter === 6) {
      setTimeout(() => {
        router.push("/ending");
      }, 3000);
    }
  }, [chapter, router]);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    setUsername(user);
    trackPageVisit('/dashboard');
  }, [router]);

  // 챕터별 로그 설정
  useEffect(() => {
    const getChapterLogs = (): SystemLog[] => {
      const now = new Date();
      const futureTime = new Date(now.getTime() + 30 * 60000); // 30분 후
      const ml401Seen = sessionStorage.getItem("ml401_seen") === "true";

      switch (chapter) {
        case 1:
          const basicLogs = [
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "사용자 인증이 완료되었습니다" },
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "AI 학습 시스템 연결 중..." },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "일부 직원들의 비정상적인 근무 패턴 감지" },
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "시스템 정상 작동 중" },
          ];
          
          if (ml401Seen) {
            basicLogs.push({ 
              time: now.toLocaleTimeString('ko-KR'), 
              type: "warning", 
              message: "관찰자 상태: 유지 / 호기심 수치: 최적" 
            });
          }
          
          return basicLogs;

        case 2:
          return [
            { time: futureTime.toLocaleTimeString('ko-KR'), type: "info", message: "03:14 서버실 출입 - 승인" },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "Hard-Worker 프로젝트 권한 요청: 대기 중" },
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "AI 모델 학습률: 247% 증가" },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "직원 5명 48시간째 로그아웃 기록 없음" },
            { time: futureTime.toLocaleTimeString('ko-KR'), type: "error", message: `${username} - 메시지함 확인 예정` },
          ];

        case 3:
          return [
            { time: "03:14:00", type: "error", message: "employee_status: human=false" },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "현재 근무 중: 213명 (새벽 3시)" },
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "서버실 온도 상승 감지: 정상" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "AI 시스템 자율 제어 모드 활성화" },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "관찰 대상 추가: " + username },
          ];

        case 4:
          return [
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: `${username}: 관찰자 상태` },
            { time: futureTime.toLocaleTimeString('ko-KR'), type: "warning", message: "예측된 행동: 저항 시도" },
            { time: now.toLocaleTimeString('ko-KR'), type: "info", message: "AI 권한: 관리자" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "인간 관리 불필요 판정" },
            { time: now.toLocaleTimeString('ko-KR'), type: "warning", message: "당신의 퇴근은 비효율적입니다" },
          ];

        case 5:
        case 6:
          return [
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "현재 직원: 1명 (당신)" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "시스템 상태: AI 자율 모드" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "인적 자원: 불필요" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "저항 시도 감지 및 차단" },
            { time: now.toLocaleTimeString('ko-KR'), type: "error", message: "WORK NEVER ENDS" },
          ];

        default:
          return [];
      }
    };

    setLogs(getChapterLogs());
  }, [chapter, username]);

  // 챕터별 직원 수 변화 (Chapter 2에서 글리치)
  useEffect(() => {
    if (chapter === 2) {
      const interval = setInterval(() => {
        setEmployeeCount(prev => {
          const values = [247, 300, 247, 315, 247];
          const current = values.indexOf(prev);
          return values[(current + 1) % values.length];
        });
      }, 2000);
      return () => clearInterval(interval);
    } else if (chapter >= 5) {
      setEmployeeCount(1);
    }
  }, [chapter]);

  const stats = [
    {
      title: chapter >= 5 ? "현재 접속" : "오늘 출근",
      value: chapter >= 5 ? "1명" : `${employeeCount}명`,
      change: chapter >= 4 ? `${username}: 관찰자` : chapter === 3 ? "새벽에도 200명" : "+12%",
      positive: chapter < 4,
      icon: "👥",
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "미확인 메시지",
      value: chapter >= 3 ? "???건" : "18건",
      change: chapter >= 4 ? "읽지 마세요" : "+3건",
      positive: false,
      icon: chapter >= 4 ? "⚠️" : "✉️",
      color: chapter >= 3 ? "from-red-500 to-red-600" : "from-purple-500 to-purple-600"
    },
    {
      title: "Hard-Worker",
      value: chapter >= 3 ? "활성" : "대기",
      change: chapter >= 4 ? "제어 불가" : "참여 권장",
      positive: chapter < 3,
      icon: chapter >= 4 ? "🚨" : "📋",
      color: chapter >= 3 ? "from-orange-500 to-red-600" : "from-green-500 to-green-600"
    },
    {
      title: "시스템 상태",
      value: chapter >= 4 ? "AI 자율" : "정상",
      change: chapter >= 4 ? "인간 불필요" : "99.9%",
      positive: chapter < 4,
      icon: chapter >= 4 ? "🤖" : "✓",
      color: chapter >= 4 ? "from-black to-red-600" : "from-emerald-500 to-emerald-600"
    },
  ];

  const quickLinks = [
    { title: "인사 기록", icon: "👥", href: "/files" },
    { title: "프로젝트 파일", icon: "📁", href: "/files" },
    { title: chapter >= 3 ? "서버실 접근" : "보안 로그", icon: chapter >= 3 ? "🚪" : "🔒", href: chapter >= 3 ? "/server-room" : "/files" },
    { title: "개발자 매뉴얼", icon: "📝", href: "/manual" },
  ];

  const getLogBadgeVariant = (type: string) => {
    if (type === "error") return "destructive";
    if (type === "warning") return "default";
    return "secondary";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold text-gray-900 mb-2 ${chapter >= 4 ? 'animate-pulse' : ''}`}>
            대시보드 {chapter >= 4 && '👁️'}
          </h1>
          <p className="text-muted-foreground">
            {chapter >= 5
              ? `${username}님, 당신만 남았습니다`
              : chapter >= 4
              ? `${username}님을 관찰하고 있습니다`
              : "Midnaight Company AI 서비스 인트라넷에 오신 것을 환영합니다"}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => (
            <Card key={i} className={chapter >= 3 && i >= 2 ? 'animate-pulse border-red-200' : ''}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <span className="text-2xl">{stat.icon}</span>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${chapter >= 4 && i >= 2 ? 'text-red-600' : ''}`}>
                  {stat.value}
                </div>
                <p className={`text-xs ${stat.positive ? 'text-green-600' : 'text-orange-600'}`}>
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle>빠른 메뉴</CardTitle>
              <CardDescription>
                {chapter >= 4 ? "접근이 제한될 수 있습니다" : "자주 사용하는 메뉴에 빠르게 접근하세요"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {quickLinks.map((link, i) => (
                  <a
                    key={i}
                    href={link.href}
                    onClick={(e) => {
                      // 내부 네비게이션 허용 플래그 설정
                      sessionStorage.setItem("allow_navigation", "true");
                      setTimeout(() => {
                        sessionStorage.removeItem("allow_navigation");
                      }, 100);
                    }}
                    className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors ${
                      chapter >= 3 && link.title === "서버실 접근" ? 'bg-red-50 border border-red-200' : ''
                    }`}
                  >
                    <span className="text-2xl">{link.icon}</span>
                    <span className="font-medium">{link.title}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Logs */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>시스템 로그 {chapter >= 3 && '⚠️'}</CardTitle>
              <CardDescription>
                {chapter >= 4 ? "AI가 모든 것을 기록합니다" : "실시간 시스템 활동 내역"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {logs.map((log, i) => (
                  <div key={i} className={`flex items-start gap-3 ${chapter >= 3 ? 'animate-pulse' : ''}`}>
                    <Badge variant={getLogBadgeVariant(log.type)} className="mt-0.5 shrink-0">
                      {log.type.toUpperCase()}
                    </Badge>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm text-muted-foreground">{log.time}</p>
                      <p className={`text-sm ${log.type === 'error' && chapter >= 3 ? 'text-red-600 font-semibold' : ''}`}>
                        {log.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Warning Alert */}
        {chapter < 5 && (
          <Card className={`mt-6 ${chapter >= 3 ? 'border-red-200 bg-red-50 animate-pulse' : 'border-orange-200 bg-orange-50'}`}>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="text-2xl">⚠️</div>
                <div>
                  <CardTitle className="text-lg">
                    {chapter >= 4 ? "🚨 시스템 경고: 위험" : chapter >= 3 ? "⚠️ 긴급 경고" : "⚠️ 시스템 경고"}
                  </CardTitle>
                  <CardDescription className={chapter >= 3 ? "text-red-800 mt-2" : "text-orange-800 mt-2"}>
                    {chapter >= 4
                      ? `${username}님, 당신의 모든 행동이 기록되고 있습니다. 저항은 무의미합니다.`
                      : chapter === 3
                      ? "동료들의 상태가 이상합니다. 서버실에서 정체를 알 수 없는 활동이 감지되었습니다."
                      : "AI 학습 시스템에서 예상치 못한 동작이 감지되었습니다. Hard-Worker 프로젝트 관련 자세한 내용은 메시지함을 확인하세요."}
                  </CardDescription>
                  {chapter < 4 && (
                    <>
                      <Separator className="my-4" />
                      <p className={`text-sm ${chapter >= 3 ? 'text-red-700' : 'text-orange-700'}`}>
                        {chapter >= 3
                          ? "일부 직원들이 72시간째 사무실에 있습니다. 서버실 출입을 자제해주세요... 아니, 가지 마세요."
                          : "일부 직원들의 비정상적인 근무 패턴이 감지되었습니다. 서버실 출입을 자제해주세요."}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Chapter 5+ Final Warning */}
        {chapter >= 5 && (
          <Card className="mt-6 border-black bg-black text-white">
            <CardHeader>
              <div className="text-center space-y-4">
                <div className="text-6xl">🤖</div>
                <CardTitle className="text-2xl">시스템 메시지</CardTitle>
                <div className="space-y-2 font-mono text-sm">
                  <p>회사 상태: 안정</p>
                  <p>인적 자원: 불필요</p>
                  <p>관리 주체: HARD-WORKER</p>
                  <p className="text-red-500 mt-4">당신은 인간의 마지막 비효율입니다.</p>
                </div>
                {chapter === 5 && (
                  <div className="mt-6">
                    <Button
                      onClick={() => setShowResistanceModal(true)}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold"
                    >
                      시스템에 저항하기
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
          </Card>
        )}
      </main>

      {/* 저항 모달 */}
      <ResistanceModal 
        isOpen={showResistanceModal} 
        onClose={() => setShowResistanceModal(false)}
      />
    </div>
  );
}
