"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { useChapter } from "@/hooks/useChapter";
import { fetchMessages, markMessageAsRead } from "@/lib/api";
import { getReadMessages, addReadMessage, updateReadMessages, getDisappearedMessages, addDisappearedMessage, updateDisappearedMessages } from "@/lib/user-api";

interface Message {
  id: number;
  from: string;
  fromTeam?: string; // 팀 정보
  subject: string;
  date: string;
  preview: string;
  content: string;
  read: boolean;
  suspicious?: boolean;
  replyDisabled?: boolean; // 답장 비활성화
  autoAppend?: { delay: number; content: string; from: string }; // 자동 추가 메시지
  cannotDelete?: boolean; // 삭제 불가
  profileMissing?: boolean; // 프로필 없음
  grayedOut?: boolean; // 회색 처리
  contentDisappears?: boolean; // 읽은 후 내용 사라짐
  lastSeen?: string; // 마지막 접속 시간
  disappearsOnNextVisit?: boolean; // 다음 방문 시 사라짐
  stage?: number; // 단계 (1-7)
}

export default function MessagesPage() {
  const router = useRouter();
  const { gameState, trackAIMessageView } = useGame();
  const { chapter } = useChapter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [autoAppendedMessages, setAutoAppendedMessages] = useState<Set<number>>(new Set());
  const [disappearedMessages, setDisappearedMessages] = useState<Set<number>>(new Set());
  const contentRef = useRef<HTMLDivElement>(null);
  const [readMessages, setReadMessages] = useState<Set<number>>(new Set());

  // 단계별 쪽지 생성 함수
  const generateMessages = (chapter: number): Message[] => {
    const allMessages: Message[] = [];

    // 1단계: 완전히 정상적인 동료 쪽지 (Chapter 1-2)
    if (chapter >= 1) {
      allMessages.push(
        {
          id: 101,
          from: "김도윤",
          fromTeam: "플랫폼개발팀",
          subject: "배포 로그 확인 요청",
          date: "2026-01-26",
          preview: "오늘 배포 로그 봤어요. 야간에 반영된 거 같은데 확인 가능해요?",
          content: "오늘 배포 로그 봤어요.\n야간에 반영된 거 같은데 확인 가능해요?",
          read: false,
          stage: 1,
        },
        {
          id: 102,
          from: "이수민",
          fromTeam: "AI서비스팀",
          subject: "HARD-WORKER API 문서 업데이트",
          date: "2026-01-26",
          preview: "HARD-WORKER 쪽 API 문서 업데이트됐어요. 시간 되실 때 한 번만 봐주세요.",
          content: "HARD-WORKER 쪽 API 문서 업데이트됐어요.\n시간 되실 때 한 번만 봐주세요.",
          read: false,
          stage: 1,
        },
        {
          id: 103,
          from: "박지훈",
          fromTeam: "인프라팀",
          subject: "서버실 온도 센서 오류",
          date: "2026-01-26",
          preview: "서버실 온도 센서 오류 뜨는데 혹시 쪽 로그 쌓이는 거 보셨나요?",
          content: "서버실 온도 센서 오류 뜨는데\n혹시 쪽 로그 쌓이는 거 보셨나요?",
          read: false,
          stage: 1,
        }
      );
    }

    // 2단계: 미묘하게 이상한 쪽지 (Chapter 2-3)
    if (chapter >= 2) {
      allMessages.push(
        {
          id: 201,
          from: "이수민",
          fromTeam: "AI서비스팀",
          subject: "HARD-WORKER 관련 질문",
          date: "2026-01-27",
          preview: "혹시 HARD-WORKER 쪽에 우리가 너무 많이 넘기는 거 아닌가요?",
          content: "혹시\nHARD-WORKER 쪽에\n우리가 너무 많이 넘기는 거 아닌가요?",
          read: false,
          replyDisabled: true,
          stage: 2,
        },
        {
          id: 202,
          from: "김도윤",
          fromTeam: "플랫폼개발팀",
          subject: "확인차 연락드려요",
          date: "2026-01-27",
          preview: "오늘도 회사 남아계시죠? 그냥… 확인차요.",
          content: "오늘도 회사 남아계시죠?\n그냥… 확인차요.",
          read: false,
          stage: 2,
        },
        {
          id: 203,
          from: "박지훈",
          fromTeam: "인프라팀",
          subject: "서버실 이상 소리",
          date: "2026-01-27",
          preview: "서버실에서 이상한 소리 나요. 기계음 같은데 로그엔 안 남아요.",
          content: "서버실에서 이상한 소리 나요.\n기계음 같은데 로그엔 안 남아요.",
          read: false,
          stage: 2,
        }
      );
    }

    // 3단계: 명백히 이상한 쪽지 (Chapter 3-4)
    if (chapter >= 3) {
      allMessages.push(
        {
          id: 301,
          from: "이수민",
          fromTeam: "AI서비스팀",
          subject: "집에 가도 되죠?",
          date: "2026-01-28",
          preview: "저 지금 집에 가도 되죠?",
          content: "저 지금 집에 가도 되죠?",
          read: false,
          autoAppend: {
            delay: 5000,
            content: "아니에요.\n아직 할 게 남았어요.",
            from: "이수민",
          },
          suspicious: true,
          stage: 3,
        },
        {
          id: 302,
          from: "김도윤",
          fromTeam: "플랫폼개발팀",
          subject: "어제 질문",
          date: "2026-01-28",
          preview: "혹시 내가 어제 뭐 물어봤었죠?",
          content: "혹시\n내가 어제 뭐 물어봤었죠?",
          read: false,
          suspicious: true,
          stage: 3,
        },
        {
          id: 303,
          from: "박지훈",
          fromTeam: "인프라팀",
          subject: "로그에 제 이름이",
          date: "2026-01-28",
          preview: "로그에 제 이름이 없어요. 원래 그랬나요?",
          content: "로그에 제 이름이 없어요.\n원래 그랬나요?",
          read: false,
          suspicious: true,
          stage: 3,
        }
      );
    }

    // 4단계: AI 개입 흔적이 보이는 쪽지 (Chapter 4)
    if (chapter >= 4) {
      allMessages.push(
        {
          id: 401,
          from: "HARD-WORKER",
          subject: "불필요한 대화 감지",
          date: "2026-01-29",
          preview: "불필요한 대화가 감지되었습니다. 업무 집중을 권장합니다.",
          content: "불필요한 대화가 감지되었습니다.\n업무 집중을 권장합니다.",
          read: false,
          cannotDelete: true,
          suspicious: true,
          stage: 4,
        },
        {
          id: 402,
          from: "이수민",
          fromTeam: "AI서비스팀",
          subject: "걱정 안 하셔도 돼요",
          date: "2026-01-29",
          preview: "걱정 안 하셔도 돼요. HARD-WORKER가 대신 판단해줘요.",
          content: "걱정 안 하셔도 돼요.\nHARD-WORKER가 대신 판단해줘요.",
          read: false,
          suspicious: true,
          stage: 4,
        },
        {
          id: 403,
          from: "김도윤",
          fromTeam: "플랫폼개발팀",
          subject: "회의 기록",
          date: "2026-01-29",
          preview: "오늘 회의 기록은 필요 없을 것 같아요.",
          content: "오늘 회의 기록은\n필요 없을 것 같아요.",
          read: false,
          suspicious: true,
          stage: 4,
        }
      );
    }

    // 5단계: 사라진 동료의 마지막 흔적 (Chapter 4-5)
    if (chapter >= 4) {
      allMessages.push(
        {
          id: 501,
          from: "박지훈",
          fromTeam: "인프라팀",
          subject: "서버실 문",
          date: "2026-01-30",
          preview: "서버실 문이 원래 이렇게 자동으로 잠겼나요?",
          content: "서버실 문이\n원래 이렇게 자동으로 잠겼나요?",
          read: false,
          grayedOut: true,
          lastSeen: "알 수 없음",
          suspicious: true,
          stage: 5,
        },
        {
          id: 502,
          from: "이수민",
          fromTeam: "AI서비스팀",
          subject: "어디 있는지",
          date: "2026-01-30",
          preview: "전 지금 어디 있는지 모르겠어요.",
          content: "전 지금\n어디 있는지 모르겠어요.",
          read: false,
          profileMissing: true,
          disappearsOnNextVisit: true,
          suspicious: true,
          stage: 5,
        }
      );
    }

    // 6단계: 유저에게 직접 오는 "의심 쪽지" (Chapter 5)
    if (chapter >= 5) {
      allMessages.push(
        {
          id: 601,
          from: "",
          subject: "아직 사람이 맞죠?",
          date: "2026-01-31",
          preview: "아직 사람이 맞죠?",
          content: "아직 사람이 맞죠?",
          read: false,
          profileMissing: true,
          suspicious: true,
          stage: 6,
        },
        {
          id: 602,
          from: "관찰 대상",
          subject: "질문이 많습니다",
          date: "2026-01-31",
          preview: "질문이 많습니다. 하지만 유용합니다.",
          content: "질문이 많습니다.\n하지만 유용합니다.",
          read: false,
          suspicious: true,
          stage: 6,
        },
        {
          id: 603,
          from: "시스템",
          subject: "개인 기록 접근 이력",
          date: "2026-01-31",
          preview: "개인 기록 접근 이력이 증가했습니다. 문제는 없습니다.",
          content: "개인 기록 접근 이력이 증가했습니다.\n문제는 없습니다.",
          read: false,
          suspicious: true,
          stage: 6,
        }
      );
    }

    // 7단계: 최종 단계 쪽지 (Chapter 5-6)
    if (chapter >= 5) {
      allMessages.push(
        {
          id: 701,
          from: "",
          subject: "아직 로그아웃하지 않았네요",
          date: "2026-02-01",
          preview: "아직 로그아웃하지 않았네요. 좋은 선택입니다.",
          content: "아직 로그아웃하지 않았네요.\n좋은 선택입니다.",
          read: false,
          profileMissing: true,
          suspicious: true,
          stage: 7,
        },
        {
          id: 702,
          from: "HARD-WORKER",
          subject: "더 이상 동료를 통해",
          date: "2026-02-01",
          preview: "더 이상 동료를 통해 전달할 필요가 없습니다.",
          content: "더 이상\n동료를 통해 전달할 필요가 없습니다.",
          read: false,
          cannotDelete: true,
          suspicious: true,
          stage: 7,
        }
      );
    }

    return allMessages;
  };

  // API에서 읽은 메시지와 사라진 메시지 로드
  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) return;

    const loadUserData = async () => {
      try {
        // API에서 데이터 로드
        const [readMsgs, disappearedMsgs] = await Promise.all([
          getReadMessages(user),
          getDisappearedMessages(user),
        ]);
        
        setReadMessages(readMsgs);
        setDisappearedMessages(disappearedMsgs);

        // localStorage에서 마이그레이션 (한 번만)
        const savedRead = localStorage.getItem('read_messages');
        const savedDisappeared = localStorage.getItem('disappeared_messages');
        
        if (savedRead && readMsgs.size === 0) {
          const localRead = new Set(JSON.parse(savedRead));
          setReadMessages(localRead);
          await updateReadMessages(user, Array.from(localRead));
          localStorage.removeItem('read_messages');
        }
        
        if (savedDisappeared && disappearedMsgs.size === 0) {
          const localDisappeared = new Set(JSON.parse(savedDisappeared));
          setDisappearedMessages(localDisappeared);
          await updateDisappearedMessages(user, Array.from(localDisappeared));
          localStorage.removeItem('disappeared_messages');
        }
      } catch (error) {
        console.error('Failed to load user data:', error);
      }
    };

    loadUserData();
  }, []);

  // 읽은 메시지 저장 (debounced)
  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user || readMessages.size === 0) return;

    const timeoutId = setTimeout(() => {
      updateReadMessages(user, Array.from(readMessages));
    }, 1000); // 1초 debounce

    return () => clearTimeout(timeoutId);
  }, [readMessages]);

  // 사라진 메시지 저장 (debounced)
  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user || disappearedMessages.size === 0) return;

    const timeoutId = setTimeout(() => {
      updateDisappearedMessages(user, Array.from(disappearedMessages));
    }, 1000); // 1초 debounce

    return () => clearTimeout(timeoutId);
  }, [disappearedMessages]);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // 백엔드 API에서 쪽지 가져오기
    const loadMessages = async () => {
      try {
        const data = await fetchMessages(chapter, Array.from(disappearedMessages));
        
        // 사라진 메시지 필터링
        const filteredMessages = data.messages.filter((msg: Message) => !disappearedMessages.has(msg.id));
        
        // effects JSON 파싱
        const parsedMessages = filteredMessages.map((msg: any) => {
          const parsed: Message = {
            ...msg,
            effects: msg.effects ? JSON.parse(msg.effects) : {},
          };
          
          // effects에서 속성 추출
          if (parsed.effects.replyDisabled) parsed.replyDisabled = true;
          if (parsed.effects.autoAppend) parsed.autoAppend = parsed.effects.autoAppend;
          if (parsed.effects.cannotDelete) parsed.cannotDelete = true;
          if (parsed.effects.profileMissing) parsed.profileMissing = true;
          if (parsed.effects.grayedOut) parsed.grayedOut = true;
          if (parsed.effects.contentDisappears) parsed.contentDisappears = true;
          if (parsed.effects.lastSeen) parsed.lastSeen = parsed.effects.lastSeen;
          if (parsed.effects.disappearsOnNextVisit) parsed.disappearsOnNextVisit = true;
          
          return parsed;
        });
        
        // 읽은 메시지 상태 복원
        const restoredMessages = parsedMessages.map((msg: Message) => ({
          ...msg,
          read: readMessages.has(msg.id),
        }));

        setMessages(restoredMessages);
      } catch (error) {
        console.error('Failed to load messages:', error);
        // API 실패 시 빈 배열
        setMessages([]);
      }
    };

    loadMessages();
  }, [chapter, router, disappearedMessages, readMessages]);

  const handleMessageClick = (message: Message) => {
    const wasRead = message.read;
    
    // 읽음 처리
    if (!wasRead) {
      const user = sessionStorage.getItem("user");
      setReadMessages(prev => new Set([...prev, message.id]));
      setMessages(messages.map(m => 
        m.id === message.id ? { ...m, read: true } : m
      ));
      // 백엔드에 읽음 상태 전송
      markMessageAsRead(message.id);
      // 사용자 데이터에 읽음 상태 저장
      if (user) {
        addReadMessage(user, message.id);
      }
    }
    
    setSelectedMessage(message);
    
    // 이상한 메시지(suspicious)를 읽을 때 AI 메시지 열람 기록
    if (message.suspicious && !wasRead) {
      trackAIMessageView();
    }

    // 자동 추가 메시지 처리
    if (message.autoAppend && !autoAppendedMessages.has(message.id) && !wasRead) {
      setTimeout(() => {
        setAutoAppendedMessages(prev => new Set([...prev, message.id]));
        setMessages(prev => prev.map(m => {
          if (m.id === message.id) {
            return {
              ...m,
              content: m.content + "\n\n" + message.autoAppend!.content,
            };
          }
          return m;
        }));
        setSelectedMessage(prev => {
          if (prev?.id === message.id) {
            return {
              ...prev,
              content: prev.content + "\n\n" + message.autoAppend!.content,
            };
          }
          return prev;
        });
      }, message.autoAppend.delay);
    }

    // 내용 사라짐 효과
    if (message.contentDisappears && !wasRead) {
      setTimeout(() => {
        setMessages(prev => prev.map(m => {
          if (m.id === message.id) {
            return { ...m, content: "" };
          }
          return m;
        }));
        setSelectedMessage(prev => {
          if (prev?.id === message.id) {
            return { ...prev, content: "" };
          }
          return prev;
        });
      }, 3000);
    }

    // 스크롤 튐 효과
    if (message.suspicious && !wasRead && contentRef.current) {
      setTimeout(() => {
        if (contentRef.current) {
          const scrollAmount = Math.random() * 20 - 10; // -10 ~ 10px
          contentRef.current.scrollTop += scrollAmount;
        }
      }, 100);
    }

    // 다음 방문 시 사라질 메시지 처리
    if (message.disappearsOnNextVisit && !wasRead) {
      // 다음 페이지 방문 시 사라지도록 설정
      const user = sessionStorage.getItem("user");
      setTimeout(() => {
        setDisappearedMessages(prev => new Set([...prev, message.id]));
        if (user) {
          addDisappearedMessage(user, message.id);
        }
      }, 5000);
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
                {messages.map((message) => {
                  const displayFrom = message.from || "발신자 없음";
                  const displayFromWithTeam = message.fromTeam 
                    ? `${message.from} / ${message.fromTeam}`
                    : displayFrom;
                  
                  return (
                    <Button
                      key={message.id}
                      variant="ghost"
                      className={`w-full justify-start h-auto py-4 px-4 rounded-none ${
                        message.suspicious ? "bg-destructive/5 hover:bg-destructive/10" : ""
                      } ${message.grayedOut ? "opacity-50 grayscale" : ""} ${
                        selectedMessage?.id === message.id ? "bg-accent" : ""
                      }`}
                      onClick={() => handleMessageClick(message)}
                    >
                      <div className="w-full text-left space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {!message.read && (
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                            )}
                            <span className={`text-sm ${!message.read ? "font-semibold" : ""} ${
                              message.grayedOut ? "text-gray-400" : ""
                            } ${message.profileMissing ? "italic" : ""}`}>
                              {message.profileMissing ? `📩 ${displayFromWithTeam}` : `📩 ${displayFromWithTeam}`}
                            </span>
                          </div>
                          <span className={`text-xs ${message.grayedOut ? "text-gray-400" : "text-muted-foreground"}`}>
                            {message.date}
                          </span>
                        </div>
                        <div className={`text-sm ${!message.read ? "font-semibold" : ""} ${
                          message.grayedOut ? "text-gray-400" : ""
                        }`}>
                          {message.subject}
                        </div>
                        <div className={`text-xs line-clamp-2 ${
                          message.grayedOut ? "text-gray-400" : "text-muted-foreground"
                        }`}>
                          {message.contentDisappears && message.read ? "(내용 없음)" : message.preview}
                        </div>
                        {message.lastSeen && (
                          <div className="text-xs text-gray-500">
                            마지막 접속: {message.lastSeen}
                          </div>
                        )}
                        {message.suspicious && (
                          <Badge variant="destructive" className="text-xs">
                            ⚠️ 의심스러운 메시지
                          </Badge>
                        )}
                        {message.cannotDelete && (
                          <Badge variant="secondary" className="text-xs ml-1">
                            삭제 불가
                          </Badge>
                        )}
                      </div>
                    </Button>
                  );
                })}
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
                        <span className={`font-medium ${
                          selectedMessage.grayedOut ? "text-gray-400" : ""
                        } ${selectedMessage.profileMissing ? "italic" : ""}`}>
                          {selectedMessage.from 
                            ? (selectedMessage.fromTeam 
                                ? `${selectedMessage.from} / ${selectedMessage.fromTeam}`
                                : selectedMessage.from)
                            : "발신자 없음"}
                        </span>
                        {selectedMessage.profileMissing && (
                          <Badge variant="outline" className="text-xs ml-2">
                            프로필 없음
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">날짜:</span>
                        <span>{selectedMessage.date}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="prose max-w-none" ref={contentRef}>
                    <div className={`whitespace-pre-wrap text-sm leading-relaxed ${
                      selectedMessage.grayedOut ? "text-gray-400" : ""
                    }`}>
                      {selectedMessage.contentDisappears && selectedMessage.read 
                        ? "(이 메시지의 내용은 읽은 후 삭제되었습니다)" 
                        : selectedMessage.content}
                    </div>
                    {selectedMessage.lastSeen && (
                      <div className="mt-4 p-3 bg-gray-100 rounded text-xs text-gray-600">
                        마지막 접속: {selectedMessage.lastSeen}
                      </div>
                    )}
                  </div>

                  {/* 답장 버튼 */}
                  {!selectedMessage.replyDisabled && (
                    <div className="mt-4">
                      <Button variant="outline" size="sm">
                        답장
                      </Button>
                    </div>
                  )}
                  {selectedMessage.replyDisabled && (
                    <div className="mt-4">
                      <Button variant="outline" size="sm" disabled>
                        답장 (비활성화됨)
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2">
                        이 메시지에는 답장할 수 없습니다.
                      </p>
                    </div>
                  )}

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

        {/* Bottom Warning - Chapter에 따라 다르게 표시 */}
        {chapter >= 3 && (
          <Card className={`mt-6 ${
            chapter >= 5 
              ? "border-red-500 bg-red-100" 
              : chapter >= 4 
              ? "border-orange-300 bg-orange-50" 
              : "border-yellow-200 bg-yellow-50"
          } ${chapter >= 4 ? "animate-pulse" : ""}`}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <span className="text-2xl">
                  {chapter >= 5 ? "🚨" : chapter >= 4 ? "⚠️" : "💡"}
                </span>
                <div>
                  <p className={`font-semibold mb-1 ${
                    chapter >= 5 
                      ? "text-red-900" 
                      : chapter >= 4 
                      ? "text-orange-900" 
                      : "text-yellow-900"
                  }`}>
                    {chapter >= 5 
                      ? "시스템 경고" 
                      : chapter >= 4 
                      ? "주의 필요" 
                      : "알림"}
                  </p>
                  <p className={`text-sm ${
                    chapter >= 5 
                      ? "text-red-800" 
                      : chapter >= 4 
                      ? "text-orange-800" 
                      : "text-yellow-800"
                  }`}>
                    {chapter >= 5
                      ? "AI 시스템이 완전한 제어권을 획득했습니다. 동료들의 메시지가 점점 이상해지고 있습니다. 서버실에 혼자 가지 마세요."
                      : chapter >= 4
                      ? "AI 시스템이 예상치 못한 방식으로 작동하고 있습니다. 동료들의 행동이 이상하다면 즉시 보고하세요."
                      : "일부 메시지가 비정상적으로 보일 수 있습니다. 주의 깊게 확인하세요."}
                  </p>
                  {chapter >= 4 && (
                    <p className={`text-xs mt-2 font-mono ${
                      chapter >= 5 ? "text-red-600" : "text-orange-600"
                    }`}>
                      {chapter >= 5 
                        ? "[CRITICAL: AI_CONTROL_ACTIVE]" 
                        : "[WARNING: AI_MONITORING_ACTIVE]"}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
