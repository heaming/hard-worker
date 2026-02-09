"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGame } from "@/contexts/GameContext";
import { useChapter } from "@/hooks/useChapter";
import { getNoticesAsync, Notice } from "@/lib/notices";
import { getReadNotices, addReadNotice, updateReadNotices } from "@/lib/user-api";

export default function NoticesPage() {
  const router = useRouter();
  const { gameState, trackPageVisit, trackNoticeRead } = useGame();
  const { chapter } = useChapter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [readNotices, setReadNotices] = useState<Set<string>>(new Set());

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    trackPageVisit('/notices');

    // API에서 읽은 공지 목록 로드
    const loadReadNotices = async () => {
      try {
        const readNoticesSet = await getReadNotices(user);
        setReadNotices(readNoticesSet);

        // localStorage에서 마이그레이션 (한 번만)
        const savedReads = localStorage.getItem('read_notices');
        if (savedReads && readNoticesSet.size === 0) {
          const localReads = new Set(JSON.parse(savedReads));
          setReadNotices(localReads);
          await updateReadNotices(user, Array.from(localReads));
          localStorage.removeItem('read_notices');
        }
      } catch (error) {
        console.error('Failed to load read notices:', error);
        // localStorage fallback
        const savedReads = localStorage.getItem('read_notices');
        if (savedReads) {
          setReadNotices(new Set(JSON.parse(savedReads)));
        }
      }
    };

    loadReadNotices();
  }, [router, trackPageVisit]);

  useEffect(() => {
    // 백엔드 API에서 공지사항 가져오기
    const loadNotices = async () => {
      try {
        const currentNotices = await getNoticesAsync(gameState);
        // 동의서는 목록에서 제외
        const filteredNotices = currentNotices.filter(n => n.id !== "hw-agreement");
        // 날짜순 정렬 (최신순)
        filteredNotices.sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateB - dateA; // 최신이 위로
        });
        setNotices(filteredNotices);
      } catch (error) {
        console.error('Failed to load notices:', error);
        // API 실패 시 빈 배열
        setNotices([]);
      }
    };

    loadNotices();
  }, [
    gameState.playerActions.agreedToHardWorker,
    gameState.currentChapter,
    gameState.playerActions.readNotices,
    gameState.startTime,
    chapter,
  ]);

  const handleNoticeClick = (noticeId: string, unreadable?: boolean) => {
    const user = sessionStorage.getItem("user");
    
    // unreadable이 아닌 경우에만 읽음 처리
    if (!unreadable && !readNotices.has(noticeId)) {
      const newReads = new Set(readNotices);
      newReads.add(noticeId);
      setReadNotices(newReads);
      
      // API에 저장
      if (user) {
        addReadNotice(user, noticeId);
      }
      
      trackNoticeRead();
    }

    router.push(`/notices/${noticeId}`);
  };

  const getCategoryBadgeVariant = (category: string) => {
    switch (category) {
      case "중요":
      case "긴급":
        return "destructive";
      case "시스템":
        return "secondary";
      case "개발":
        return "default";
      case "???":
        return "outline";
      default:
        return "outline";
    }
  };

  const hour = new Date().getHours();
  const isNight = hour >= 22 || hour < 6;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">공지사항</h1>
          <p className="text-muted-foreground">
            전사 공지 및 프로젝트 안내
          </p>
          {isNight && chapter >= 3 && (
            <p className="text-red-600 text-sm mt-2 animate-pulse">
              ⚠️ 야간 모드: 일부 공지가 추가로 표시됩니다
            </p>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>전체 공지</span>
              <Badge variant="secondary">{notices.length}건</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">상태</TableHead>
                  <TableHead className="w-24">구분</TableHead>
                  <TableHead>제목</TableHead>
                  <TableHead className="w-32">작성자</TableHead>
                  <TableHead className="w-32">날짜</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notices.map((notice) => {
                  const isRead = readNotices.has(notice.id);
                  const isUnreadable = notice.unreadable;

                  return (
                    <TableRow
                      key={notice.id}
                      className={`cursor-pointer transition-colors ${
                        notice.important
                          ? "bg-red-50 hover:bg-red-100"
                          : "hover:bg-gray-50"
                      } ${chapter >= 4 && Math.random() < 0.1 ? "animate-pulse" : ""}`}
                      onClick={() => handleNoticeClick(notice.id, isUnreadable)}
                    >
                      <TableCell>
                        {notice.important ? (
                          <span className="text-red-600 font-bold">!</span>
                        ) : isRead && !isUnreadable ? (
                          <span className="text-gray-400">✓</span>
                        ) : (
                          <span className="text-blue-600 font-bold">N</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getCategoryBadgeVariant(notice.category)}>
                          {notice.category}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`font-medium ${
                          !isRead || isUnreadable ? "text-gray-900" : "text-gray-500"
                        } ${chapter >= 4 && notice.id === "final-notice" ? "text-red-600" : ""}`}
                      >
                        {notice.title}
                        {notice.nightOnly && !isNight && (
                          <span className="ml-2 text-xs text-gray-400">(야간 전용)</span>
                        )}
                        {notice.id === "server-room-guide" && (
                          <span className="ml-2 text-xs text-orange-600 font-semibold">
                            ⚠️ 일부 내용 삭제됨
                          </span>
                        )}
                        {isUnreadable && isRead && notice.id !== "server-room-guide" && (
                          <span className="ml-2 text-xs text-red-500 animate-pulse">
                            (읽을 수 없음)
                          </span>
                        )}
                      </TableCell>
                      <TableCell
                        className={`text-sm ${
                          chapter >= 4 && notice.author.includes("HARD-WORKER")
                            ? "text-red-600"
                            : "text-gray-600"
                        }`}
                      >
                        {notice.author}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {notice.date}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {notices.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                공지사항이 없습니다.
              </div>
            )}

            {chapter >= 3 && notices.length > 0 && (
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500 italic">
                  {chapter >= 5
                    ? "더 이상 공지는 없습니다. 당신만 남았습니다."
                    : "공지는 계속 추가됩니다..."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {gameState.playerActions.agreedToHardWorker && chapter >= 2 && (
          <Card className="mt-6 border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <p className="text-sm text-yellow-800">
                💡 <strong>HARD-WORKER 프로젝트 참여자</strong>
                <br />
                추가 공지가 순차적으로 표시됩니다. 주기적으로 확인해주세요.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
