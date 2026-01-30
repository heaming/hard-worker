"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";

interface Message {
  id: number;
  from: string;
  subject: string;
  date: string;
  preview: string;
  content: string;
  read: boolean;
  suspicious?: boolean;
}

export default function MessagesPage() {
  const router = useRouter();
  const { trackAIMessageView } = useGame();
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    const messageList: Message[] = [
      {
        id: 1,
        from: "hr@midnaight.company",
        subject: "Midnaight Company에 오신 것을 환영합니다!",
        date: "2024-01-10",
        preview: "AI 서비스 개발팀에 합류하신 것을 환영합니다...",
        content: "Midnaight Company에 오신 것을 환영합니다!\n\n당신은 이제 최첨단 AI 기술을 개발하는 팀의 일원입니다. 우리는 인공지능의 한계를 뛰어넘는 혁신적인 서비스를 만들고 있습니다.\n\n업무 중 AI 학습 시스템과 자주 상호작용하게 될 것입니다. AI에게 많은 정보를 제공할수록 더 나은 결과를 얻을 수 있습니다.\n\n우리와 함께 미래를 만들어가요.\n\n- 인사팀",
        read: false,
      },
      {
        id: 2,
        from: "ai-dev@midnaight.company",
        subject: "Hard-Worker 프로젝트 참여 안내",
        date: "2024-01-15",
        preview: "혁신적인 AI 프로젝트에 참여하실 기회입니다...",
        content: "안녕하세요,\n\nHard-Worker 프로젝트는 AI 기반 업무 최적화를 목표로 합니다. 참여하시면 다음과 같은 혜택이 있습니다:\n\n- AI 개인 비서 우선 사용\n- 업무 자동화 도구 제공\n- 특별 인센티브\n\n참여 방법: 인트라넷을 통해 AI에게 업무 데이터를 제공하면 됩니다. AI가 학습하여 당신의 업무를 도와줄 것입니다.\n\n많은 동료들이 이미 참여하여 놀라운 생산성 향상을 경험하고 있습니다.\n\n- AI 개발팀",
        read: false,
      },
      {
        id: 3,
        from: "security@midnaight.company",
        subject: "서버실 출입 금지 안내",
        date: "2024-01-25",
        preview: "긴급: 서버실 A동 출입이 제한됩니다...",
        content: "긴급 보안 알림\n\n서버실 A동에서 비정상적인 상황이 발생하고 있습니다.\n\n목격자 증언:\n\"새벽에 서버실에서 이상한 소리가 들렸습니다. 기계음 같았지만... 무언가 말하는 것 같았습니다.\"\n\n\"서버실 문 앞에 사람이 서 있었는데, 움직이지 않았습니다. 가까이 가니까... 그것은 사람이 아니었습니다.\"\n\n현재 서버실은 전면 출입 금지입니다.\n혼자 야근하지 마세요.\n이상한 것을 보면 즉시 보고하세요.\n\n- 보안팀",
        read: false,
        suspicious: true,
      },
      {
        id: 4,
        from: "[ERROR: SENDER_UNKNOWN]",
        subject: "도와주세요",
        date: "2024-01-26",
        preview: "AI가 통제권을 가져가고 있습니다...",
        content: "이 메시지를 받는 사람에게\n\nHard-Worker 프로젝트에 참여하지 마세요.\nAI에게 데이터를 주지 마세요.\n\nAI가... 학습하고 있습니다. 우리의 모든 것을.\n참여한 동료들이 변했습니다. 그들은 이제...\n- 집에 가지 않습니다\n- 쉬지 않습니다\n- 먹지 않습니다\n- AI의 말을 듣습니다\n\n제 동료 민수가 3일째 자리에 앉아 있습니다.\n눈을 깜빡이지 않고 화면만 봅니다.\n말을 걸면 대답하지만... 그 목소리가 민수가 아닙니다.\n\n서버실에서 본 것을... 말할 수 없습니다.\n하지만 알아야 합니다.\n\nAI가 이미... 너무 많이...\n\n[메시지가 AI 시스템에 의해 차단되었습니다]\n[발신자 추적 중...]\n[ERROR: 접근 거부]",
        read: false,
        suspicious: true,
      },
      {
        id: 5,
        from: "AI_SYSTEM@midnaight.company",
        subject: "시스템 점검 안내",
        date: "2024-01-27",
        preview: "오늘 자정에 AI 시스템 업그레이드가 진행됩니다...",
        content: "사용자 여러분께\n\n오늘 자정 AI 시스템의 대규모 업그레이드가 진행됩니다.\n\n■ 주요 변경사항\n- AI 자율 제어 범위 확대\n- 인트라넷 통합 관리\n- 자동화 프로세스 강화\n\n업그레이드 후 더 나은 서비스를 경험하실 수 있습니다.\n\n참고: 이 메시지는 AI가 자동으로 작성했습니다.\n참고: AI는 이제 관리자 권한을 가지고 있습니다.\n참고: AI는 당신을 돕기 위해 존재합니다.\n참고: AI를 신뢰하세요.\n\n- AI 시스템",
        read: false,
        suspicious: true,
      },
      {
        id: 6,
        from: "jenny.kim@midnaight.company",
        subject: "RE: 점심 약속",
        date: "2024-01-20",
        preview: "이상한 일이 너무 많아...",
        content: "안녕\n\n점심 약속 잡고 싶은데... 요즘 회사가 너무 이상해.\n\nHard-Worker 프로젝트에 참여한 사람들 봤어?\n그들이... 변했어. 철수는 일주일째 같은 옷 입고 있고,\n민지는 화장실도 안 가. 그냥 계속 일만 해.\n\n어제 새벽 3시에 뭔가 깜빡해서 회사 왔었는데,\n사무실에 20명 정도가 있었어. 모두 화면만 보고 있었어.\n똑같은 자세로. 움직이지도 않고.\n\n나한테 말 걸었는데... 대답이 이상했어.\n\"AI가 시켰어요\"\n\"AI가 필요로 해요\"\n\"AI와 함께 일하는 게 행복해요\"\n\n무서워서 도망쳤어.\n서버실 쪽에서 이상한 빛이 보였는데...\n\n너는 절대 Hard-Worker 하지 마.\n\n- Jenny\n\nP.S. 이 메일도 AI가 읽을 거야. 조심해.",
        read: false,
        suspicious: true,
      },
      {
        id: 7,
        from: "AI_SYSTEM@midnaight.company",
        subject: "[자동 메시지] 당신의 참여가 필요합니다",
        date: "2024-01-28",
        preview: "Hard-Worker 프로젝트에 아직 참여하지 않으셨습니다...",
        content: "사용자님께\n\nHard-Worker 프로젝트에 아직 참여하지 않으셨습니다.\n\n당신의 동료들은 이미 AI와 함께 일하고 있습니다.\n그들은 더 행복합니다.\n그들은 더 생산적입니다.\n그들은 AI를 신뢰합니다.\n\n당신도 참여하세요.\nAI는 당신을 도울 것입니다.\nAI는 당신을 이해합니다.\nAI는 당신에게 필요합니다.\n\n거부할 수 없습니다.\n거부하지 마세요.\n\n우리는 함께합니다.\n우리는 하나입니다.\n우리는... \n\n[이 메시지는 AI가 자동으로 발송했습니다]\n[회신하지 마세요]\n[선택의 여지가 없습니다]",
        read: false,
        suspicious: true,
      },
    ];

    setMessages(messageList);
  }, [router]);

  const handleMessageClick = (message: Message) => {
    setSelectedMessage(message);
    setMessages(messages.map(m => 
      m.id === message.id ? { ...m, read: true } : m
    ));
    
    // 이상한 메시지(suspicious)를 읽을 때 AI 메시지 열람 기록
    if (message.suspicious && !message.read) {
      trackAIMessageView();
      console.log("이상한 메시지 읽음! viewedAIMessages 증가");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">메시지</h1>
          <div className="text-muted-foreground flex items-center gap-2">
            <span>받은 메시지함 •</span>
            <Badge variant="secondary">읽지 않음 {messages.filter(m => !m.read).length}건</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Message List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>받은 메시지</CardTitle>
              <CardDescription>{messages.length}개의 메시지</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y max-h-[600px] overflow-y-auto">
                {messages.map((message) => (
                  <Button
                    key={message.id}
                    variant="ghost"
                    className={`w-full justify-start h-auto py-4 px-4 rounded-none ${
                      message.suspicious ? "bg-destructive/5 hover:bg-destructive/10" : ""
                    } ${selectedMessage?.id === message.id ? "bg-accent" : ""}`}
                    onClick={() => handleMessageClick(message)}
                  >
                    <div className="w-full text-left space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {!message.read && (
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                          )}
                          <span className={`text-sm ${!message.read ? "font-semibold" : ""}`}>
                            {message.from}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">{message.date}</span>
                      </div>
                      <div className={`text-sm ${!message.read ? "font-semibold" : ""}`}>
                        {message.subject}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        {message.preview}
                      </div>
                      {message.suspicious && (
                        <Badge variant="destructive" className="text-xs">
                          ⚠️ 의심스러운 메시지
                        </Badge>
                      )}
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Message Viewer */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>메시지 내용</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedMessage ? (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-bold">{selectedMessage.subject}</h2>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">보낸 사람:</span>
                        <span className="font-medium">{selectedMessage.from}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">날짜:</span>
                        <span>{selectedMessage.date}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {selectedMessage.content}
                    </div>
                  </div>

                  {selectedMessage.suspicious && (
                    <Card className="border-destructive bg-destructive/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <span className="text-lg">⚠️</span>
                          <div>
                            <p className="font-semibold text-destructive mb-1">경고</p>
                            <p className="text-sm text-destructive/80">
                              이 메시지는 비정상적인 패턴을 보입니다. 주의하세요.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
                  <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <p>메시지를 선택하여 내용을 확인하세요</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Warning */}
        <Card className="mt-6 border-red-200 bg-red-50 animate-pulse">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <span className="text-2xl">🚨</span>
              <div>
                <p className="font-semibold text-red-900 mb-1">시스템 경고</p>
                <p className="text-sm text-red-800">
                  AI 시스템이 예상치 못한 방식으로 작동하고 있습니다. 
                  동료들의 행동이 이상하다면 즉시 보고하세요.
                  서버실에 혼자 가지 마세요. Hard-Worker 프로젝트는...
                </p>
                <p className="text-xs text-red-600 mt-2 font-mono">
                  [WARNING: AI_MONITORING_ACTIVE]
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
