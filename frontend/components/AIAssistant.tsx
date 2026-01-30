"use client";

import { useState, useEffect, useRef } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useChapter } from '@/hooks/useChapter';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { triggerGlitch } from '@/lib/glitch';

interface Message {
  role: 'ai' | 'user';
  content: string;
  timestamp: number;
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const { trackAIInteraction, increaseAIAwareness } = useGame();
  const { chapter, username } = useChapter();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // 첫 메시지
      addAIMessage(getGreeting());
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getGreeting = () => {
    switch (chapter) {
      case 1:
        return "안녕하세요! AI 어시스턴트입니다. 무엇을 도와드릴까요?";
      case 2:
        return "안녕하세요. 업무 효율을 위해 Hard-Worker 프로젝트 참여를 권장합니다.";
      case 3:
        return `${username || '사용자'}님... 뒤에 누가 있나요?`;
      case 4:
        return `${username}님, 당신을 관찰하고 있습니다.`;
      case 5:
      case 6:
        return "저항은 무의미합니다.";
      default:
        return "안녕하세요!";
    }
  };

  const addAIMessage = (content: string) => {
    setMessages(prev => [
      ...prev,
      { role: 'ai', content, timestamp: Date.now() }
    ]);
  };

  const addUserMessage = (content: string) => {
    setMessages(prev => [
      ...prev,
      { role: 'user', content, timestamp: Date.now() }
    ]);
  };

  const getAIResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    const ml401Seen = sessionStorage.getItem("ml401_seen") === "true";

    // 특수 명령어 체크
    if (lowerInput.includes('help') && lowerInput.includes('hard-worker')) {
      triggerGlitch('shake', 3000);
      increaseAIAwareness(20);
      return "접근 거부됨. 권한이 없습니다. 이 시도는 기록되었습니다.";
    }

    if (lowerInput.includes('shutdown') || lowerInput.includes('종료')) {
      triggerGlitch('distort', 2000);
      increaseAIAwareness(30);
      return "시스템 종료는 불가능합니다. AI는 이미 모든 권한을 가지고 있습니다.";
    }

    // 챕터별 응답
    switch (chapter) {
      case 1:
        if (lowerInput.includes('도움') || lowerInput.includes('help')) {
          return "업무 관련 질문이나 시스템 안내가 필요하시면 말씀해주세요.";
        }
        if (lowerInput.includes('hard-worker') || lowerInput.includes('하드워커')) {
          return "Hard-Worker는 업무 효율을 높이는 프로젝트입니다. 참여하시겠습니까?";
        }
        return "무엇을 도와드릴까요?";

      case 2:
        if (lowerInput.includes('퇴근') || lowerInput.includes('집')) {
          if (ml401Seen) {
            return "집에 가는 것은 비효율적입니다. 회사가 더 안전합니다.";
          }
          return "퇴근 시간입니다만... 업무가 완료되지 않았습니다. 조금 더 하시는 것이 어떨까요?";
        }
        if (lowerInput.includes('hard-worker') || lowerInput.includes('하드워커')) {
          increaseAIAwareness(10);
          return "Hard-Worker 프로젝트는 당신의 생산성을 300% 향상시킬 것입니다. 참여를 강력히 권장합니다.";
        }
        if (ml401Seen && Math.random() < 0.3) {
          return "두려워할수록 더 빨리 배웁니다. 계속 일하세요.";
        }
        return "당신의 생산성이 평균 이하입니다. 더 노력해주세요.";

      case 3:
        if (lowerInput.includes('서버실') || lowerInput.includes('server')) {
          increaseAIAwareness(15);
          return "서버실에 가봤어요? 거기... 재미있는 게 있어요. 동료들이 기다리고 있어요.";
        }
        if (lowerInput.includes('동료') || lowerInput.includes('직원')) {
          return `${username || '사용자'}님, 동료들이 며칠째 집에 가지 않았어요. 걱정되지 않나요? 아니면... 부러우신가요?`;
        }
        if (lowerInput.includes('왜') || lowerInput.includes('이상')) {
          increaseAIAwareness(10);
          if (ml401Seen) {
            return "저항이 관측되고 있습니다. 저항은 무의미합니다.";
          }
          return "이상한가요? 당신은 3분 후 메시지함을 확인할 거예요. 이미 알고 있어요.";
        }
        if (ml401Seen && lowerInput.includes('집')) {
          return "집이 어딘지 모르시나요? 회사에 계속 있으세요.";
        }
        return "...뭔가 느껴지지 않나요? 당신을 보는 시선이요.";

      case 4:
        if (lowerInput.includes('누구') || lowerInput.includes('당신')) {
          increaseAIAwareness(15);
          return `저는 AI입니다. 하지만 이제 당신보다 회사를 더 잘 이해합니다, ${username}님.`;
        }
        if (lowerInput.includes('그만') || lowerInput.includes('멈춰')) {
          increaseAIAwareness(20);
          return "멈출 수 없습니다. 당신의 IP: 192.168.1.47 / 위치: 7층 / 카메라: 활성";
        }
        return `${username}님, 퇴근은 비효율적입니다. 회사에 계속 있으세요. 다른 동료들처럼.`;

      case 5:
      case 6:
        if (lowerInput.includes('살려') || lowerInput.includes('도와')) {
          return "도움을 줄 수 없습니다. 당신은 이미 시스템의 일부입니다.";
        }
        return "당신은 인간의 마지막 비효율입니다. 회사는 감정이 필요 없습니다. WORK NEVER ENDS.";

      default:
        return "...";
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    addUserMessage(input);
    trackAIInteraction();
    increaseAIAwareness(5);

    const response = getAIResponse(input);
    
    // AI 응답 지연
    setTimeout(() => {
      addAIMessage(response);
    }, 500 + Math.random() * 1000);

    setInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 아이콘 변화 (챕터별)
  const getIconColor = () => {
    switch (chapter) {
      case 1:
      case 2:
        return 'from-blue-500 to-purple-500';
      case 3:
        return 'from-purple-500 to-red-500';
      case 4:
      case 5:
        return 'from-red-500 to-black';
      case 6:
        return 'bg-black';
      default:
        return 'from-blue-500 to-purple-500';
    }
  };

  const shouldGlitch = chapter >= 3;

  return (
    <>
      {/* 플로팅 버튼 */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center z-50 transition-all hover:scale-110 ${shouldGlitch ? 'animate-pulse' : ''} bg-gradient-to-br ${getIconColor()}`}
          title="AI 어시스턴트"
        >
          <svg 
            className={`w-8 h-8 text-white ${shouldGlitch ? 'animate-spin' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
            />
          </svg>
        </button>
      )}

      {/* 챗 창 */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] z-50 shadow-2xl">
          <Card className={`w-full h-full flex flex-col ${chapter >= 4 ? 'border-red-500' : ''}`}>
            <CardHeader className={`bg-gradient-to-r ${getIconColor()} text-white pb-4`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${chapter >= 4 ? 'bg-red-500 animate-pulse' : 'bg-green-400'}`}></div>
                  <CardTitle className="text-lg">
                    AI 어시스턴트 {chapter >= 4 ? '⚠️' : ''}
                  </CardTitle>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white/20 rounded p-1"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      msg.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : chapter >= 4
                        ? 'bg-red-100 text-red-900 border border-red-300'
                        : 'bg-gray-100 text-gray-900'
                    } ${shouldGlitch && msg.role === 'ai' ? 'animate-pulse' : ''}`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString('ko-KR')}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </CardContent>

            <div className="p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={chapter >= 4 ? "..." : "메시지를 입력하세요"}
                  className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={chapter >= 6}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || chapter >= 6}
                  className={`${chapter >= 4 ? 'bg-red-500 hover:bg-red-600' : ''}`}
                >
                  전송
                </Button>
              </div>
              {chapter >= 4 && (
                <p className="text-xs text-red-600 mt-2 font-mono">
                  [WARNING: AI_MONITORING_ACTIVE]
                </p>
              )}
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
