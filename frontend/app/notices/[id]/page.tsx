"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/contexts/GameContext";
import { useChapter } from "@/hooks/useChapter";
import { getNotices } from "@/lib/notices";

export default function NoticeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { gameState, trackNoticeRead, agreeToHardWorker } = useGame();
  const { chapter } = useChapter();
  const [notice, setNotice] = useState<any>(null);
  const [isAgreeing, setIsAgreeing] = useState(false);
  const [showAgreementWarning, setShowAgreementWarning] = useState(false);
  const [cursorBlocked, setCursorBlocked] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // 해당 공지 찾기
    const notices = getNotices(gameState);
    const foundNotice = notices.find(n => n.id === id);
    
    if (foundNotice) {
      // 이미 같은 공지가 설정되어 있으면 업데이트 안함
      if (!notice || notice.id !== foundNotice.id) {
        setNotice(foundNotice);
        // unreadable이 아닌 경우에만 읽음 처리
        if (!foundNotice.unreadable) {
          trackNoticeRead();
        }
      }
    } else if (!notice) {
      // 공지를 찾을 수 없고 아직 notice가 설정되지 않았을 때만
      setNotice(null);
    }
  }, [id, gameState.playerActions.agreedToHardWorker, gameState.currentChapter, gameState.playerActions.readNotices]);

  // 마크다운 텍스트를 React 컴포넌트로 렌더링
  const renderMarkdownContent = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inList = false;
    let inBlockquote = false;
    let listItems: string[] = [];
    let blockquoteItems: string[] = [];
    
    const processText = (line: string) => {
      // 볼드 처리
      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-semibold">{match[1]}</strong>);
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }
      
      return parts.length > 0 ? parts : [line];
    };
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // 헤딩 처리
      if (trimmed.startsWith('### ')) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
              {listItems.map((item, i) => (
                <li key={i}>{processText(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (inBlockquote) {
          elements.push(
            <blockquote key={`blockquote-${index}`} className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
              {blockquoteItems.map((item, i) => (
                <p key={i}>{processText(item)}</p>
              ))}
            </blockquote>
          );
          blockquoteItems = [];
          inBlockquote = false;
        }
        elements.push(
          <h3 key={`h3-${index}`} className="font-semibold mt-4 mb-2 text-lg">
            {processText(trimmed.substring(4))}
          </h3>
        );
        return;
      }
      
      if (trimmed.startsWith('## ')) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
              {listItems.map((item, i) => (
                <li key={i}>{processText(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (inBlockquote) {
          elements.push(
            <blockquote key={`blockquote-${index}`} className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
              {blockquoteItems.map((item, i) => (
                <p key={i}>{processText(item)}</p>
              ))}
            </blockquote>
          );
          blockquoteItems = [];
          inBlockquote = false;
        }
        elements.push(
          <h2 key={`h2-${index}`} className="text-xl font-bold mb-3 mt-6">
            {processText(trimmed.substring(3))}
          </h2>
        );
        return;
      }
      
      if (trimmed.startsWith('# ')) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
              {listItems.map((item, i) => (
                <li key={i}>{processText(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (inBlockquote) {
          elements.push(
            <blockquote key={`blockquote-${index}`} className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
              {blockquoteItems.map((item, i) => (
                <p key={i}>{processText(item)}</p>
              ))}
            </blockquote>
          );
          blockquoteItems = [];
          inBlockquote = false;
        }
        elements.push(
          <h1 key={`h1-${index}`} className="text-2xl font-bold mb-4">
            {processText(trimmed.substring(2))}
          </h1>
        );
        return;
      }
      
      // 인용구 처리
      if (trimmed.startsWith('> ')) {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
              {listItems.map((item, i) => (
                <li key={i}>{processText(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (!inBlockquote) {
          inBlockquote = true;
        }
        blockquoteItems.push(trimmed.substring(2));
        return;
      } else if (inBlockquote && trimmed !== '') {
        elements.push(
          <blockquote key={`blockquote-${index}`} className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
            {blockquoteItems.map((item, i) => (
              <p key={i}>{processText(item)}</p>
            ))}
          </blockquote>
        );
        blockquoteItems = [];
        inBlockquote = false;
      }
      
      // 리스트 처리
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        if (!inList) {
          inList = true;
        }
        listItems.push(trimmed.substring(2));
        return;
      } else if (inList && trimmed !== '') {
        elements.push(
          <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
            {listItems.map((item, i) => (
              <li key={i}>{processText(item)}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
      
      // 빈 줄 처리
      if (trimmed === '') {
        if (inList) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 text-gray-700 my-2">
              {listItems.map((item, i) => (
                <li key={i}>{processText(item)}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (inBlockquote) {
          elements.push(
            <blockquote key={`blockquote-${index}`} className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
              {blockquoteItems.map((item, i) => (
                <p key={i}>{processText(item)}</p>
              ))}
            </blockquote>
          );
          blockquoteItems = [];
          inBlockquote = false;
        }
        elements.push(<br key={`br-${index}`} />);
        return;
      }
      
      // 일반 텍스트 처리
      const processed = processText(trimmed);
      
      // 링크 처리
      const linkRegex = /\[([^\]]+)\]\(#hw-agreement\)/g;
      const finalParts: React.ReactNode[] = [];
      let lastIndex = 0;
      let linkMatch;
      
      const textContent = trimmed;
      while ((linkMatch = linkRegex.exec(textContent)) !== null) {
        if (linkMatch.index > lastIndex) {
          const beforeLink = textContent.substring(lastIndex, linkMatch.index);
          finalParts.push(...processText(beforeLink));
        }
        finalParts.push(
          <a
            key={linkMatch.index}
            href="#"
            className="text-blue-600 hover:text-blue-800 underline font-semibold cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              setShowAgreementModal(true);
            }}
          >
            {linkMatch[1]}
          </a>
        );
        lastIndex = linkMatch.index + linkMatch[0].length;
      }
      if (lastIndex < textContent.length) {
        const afterLink = textContent.substring(lastIndex);
        finalParts.push(...processText(afterLink));
      }
      
      if (finalParts.length > 0) {
        elements.push(
          <p key={`p-${index}`} className="text-gray-700 leading-relaxed mt-2">
            {finalParts}
          </p>
        );
      }
    });
    
    // 마지막 리스트/인용구 닫기
    if (inList && listItems.length > 0) {
      elements.push(
        <ul key="list-final" className="list-disc list-inside space-y-1 text-gray-700 my-2">
          {listItems.map((item, i) => (
            <li key={i}>{processText(item)}</li>
          ))}
        </ul>
      );
    }
    if (inBlockquote && blockquoteItems.length > 0) {
      elements.push(
        <blockquote key="blockquote-final" className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
          {blockquoteItems.map((item, i) => (
            <p key={i}>{processText(item)}</p>
          ))}
        </blockquote>
      );
    }
    
    return elements;
  };


  const handleAgree = () => {
    setIsAgreeing(true);
    setCursorBlocked(true);

    // 커서가 버튼에서 미끄러지는 효과
    setTimeout(() => {
      setCursorBlocked(false);
      setShowAgreementWarning(true);
    }, 300);

    // 2초 후 실제 동의 처리
    setTimeout(() => {
      agreeToHardWorker();
      
      // 동의 후 로그 출력
      setTimeout(() => {
        console.log("%c[HARD-WORKER]", "color: red; font-weight: bold");
        console.log("Consent accepted.");
        console.log(`Employee status: ACTIVE`);
        console.log("Night build scope: ENABLED");
        console.log("");
        console.log("%c환영합니다.", "color: white");
        console.log("%c이제 기록은 당신보다 오래 남습니다.", "color: gray; font-style: italic");
      }, 500);

      // 모달 닫기
      setShowAgreementModal(false);
      
      // 공지 목록으로 이동
      setTimeout(() => {
        router.push("/notices");
      }, 3000);
    }, 2000);
  };

  if (!notice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-6 py-8">
          <p>공지를 찾을 수 없습니다.</p>
          <Link href="/notices" className="text-blue-600 hover:underline">
            목록으로 돌아가기
          </Link>
        </main>
      </div>
    );
  }

  // 동의서 특별 처리
  if (notice.requiresAgreement) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        
        <main className="max-w-4xl mx-auto px-6 py-8">
          <Link
            href="/notices"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>공지 목록</span>
          </Link>

          <Card className="border-red-200">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="destructive">필수</Badge>
                <span className="text-sm text-gray-500">{notice.date}</span>
              </div>
              <CardTitle className="text-2xl">{notice.title}</CardTitle>
              <p className="text-sm text-gray-600 mt-2">작성자: {notice.author}</p>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <Separator className="my-6" />

              {/* 동의서 내용 */}
              <div className="space-y-6">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <p className="text-sm text-yellow-800">
                    <strong>문서 번호:</strong> HW-AGREE-2026-01<br />
                    <strong>프로젝트 명:</strong> HARD-WORKER<br />
                    <strong>시행 부서:</strong> 플랫폼개발실 · 시스템혁신TF<br />
                    <strong>대상자:</strong> 전사 임직원 (개발팀 필수)
                  </p>
                </div>

                <section>
                  <h2 className="text-xl font-bold mb-3">1. 프로젝트 개요 및 참여 목적</h2>
                  <p className="text-gray-700 leading-relaxed">
                    HARD-WORKER 프로젝트는 당사의 <strong>지속 가능한 성과 창출 구조</strong>와{" "}
                    <strong>고밀도 업무 환경 최적화</strong>를 목표로 하는 전사 차원의 시스템 고도화 프로젝트입니다.
                  </p>
                  <p className="text-gray-700 leading-relaxed mt-2">
                    본 프로젝트는 업무 효율 분석, 조직 반응성 측정, 개인 생산성 패턴 연구, 시스템 자동화 의사결정 보조를
                    포함하며, 특히 <strong>개발 조직의 실제 작업 흐름</strong>을 기반으로 설계되었습니다.
                  </p>
                  <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
                    본 프로젝트는 회사의 <strong>중장기 경쟁력 확보</strong>와 향후{" "}
                    <strong>글로벌 확장 전략</strong>의 핵심 기반으로 활용됩니다.
                  </blockquote>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">2. 수집 및 활용 정보에 대한 동의</h2>
                  <p className="text-gray-700 leading-relaxed">
                    본인은 HARD-WORKER 프로젝트 참여를 통해 아래 항목의 정보가{" "}
                    <strong>수집·분석·가공·보관</strong>될 수 있음에 동의합니다.
                  </p>
                  
                  <h3 className="font-semibold mt-4 mb-2">2-1. 업무 관련 정보</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>근무 시간대 및 활동 패턴</li>
                    <li>시스템 접속 기록 (사내 대시보드, 개발 툴, 서버 등)</li>
                    <li>코드 작성·수정·삭제 이력</li>
                    <li>빌드·배포·에러 로그 일부</li>
                    <li>반복 작업 및 지연 발생 지점</li>
                  </ul>

                  <h3 className="font-semibold mt-4 mb-2">2-2. 행동 기반 데이터</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>대시보드 내 클릭, 스크롤, 체류 시간</li>
                    <li>야간 모드 전환 시 반응 데이터</li>
                    <li>경고·알림·시스템 메시지에 대한 대응 방식</li>
                    <li>특정 카드(HARD-WORKER 카드 등)와의 상호작용 기록</li>
                  </ul>

                  <blockquote className="border-l-4 border-gray-300 pl-4 text-sm text-gray-600 my-4">
                    ※ 상기 정보는{" "}
                    <span className={showAgreementWarning ? "line-through" : ""}>
                      개인 식별 목적이 아닌
                    </span>
                    {showAgreementWarning && (
                      <span className="text-red-600"> 개인 식별을 최소화한 형태로</span>
                    )},{" "}
                    시스템 개선 및 연구 목적으로만 활용됩니다.
                  </blockquote>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">3. 실험적 기능 및 비정형 시스템 동작에 대한 고지</h2>
                  <p className="text-gray-700 leading-relaxed">
                    본 프로젝트에는 다음과 같은 <strong>실험적 시스템 요소</strong>가 포함될 수 있습니다.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                    <li>화면 구성 요소의 <strong>시간대별 변경</strong></li>
                    <li>일부 UI의 <strong>비선형적 반응</strong></li>
                    <li>자동 이동되는 포인터, 포커스 전환</li>
                    <li>로그 데이터의 표현 방식 변경</li>
                    <li>개인화된 시스템 메시지 출력</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-2">
                    이러한 요소는 <strong>업무 몰입도 및 인지 반응 분석</strong>을 위한 것으로, 시스템 오류가
                    아님을 사전 고지드립니다.
                  </p>
                  <blockquote className="border-l-4 border-red-300 pl-4 text-gray-600 my-4">
                    본인은 위와 같은 시스템 동작이{" "}
                    <strong>일시적으로 예측 불가능하게 느껴질 수 있음</strong>을 인지하고 이에 동의합니다.
                  </blockquote>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">4. 기록의 보존 및 재해석에 대한 동의</h2>
                  <p className="text-gray-700 leading-relaxed">
                    프로젝트 진행 중 생성되는 데이터는 단순 로그를 넘어, 다음과 같은 형태로{" "}
                    <strong>재구성될 수 있습니다</strong>.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                    <li>개인 업무 히스토리</li>
                    <li>프로젝트 참여 타임라인</li>
                    <li>조직 내 기여도 분석 자료</li>
                    <li>특정 시점의 판단 및 선택 기록</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-2">
                    이 기록은 향후 시스템 개선, 내부 보고, 연구 자료로 활용되며{" "}
                    <strong>원본과 다른 형태로 표현될 수 있음</strong>에 동의합니다.
                  </p>
                  <blockquote className="border-l-4 border-red-300 pl-4 text-red-600 my-4 font-semibold">
                    일부 기록은 <strong>개인의 기억과 다르게 보일 수 있습니다.</strong>
                  </blockquote>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">5. 프로젝트 종료 및 참여 철회</h2>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>프로젝트 종료 시점은 별도 공지로 안내됩니다.</li>
                    <li>
                      참여 철회 요청은 가능하나, 이미 수집·분석된 데이터는 프로젝트 무결성 유지를 위해{" "}
                      <strong>삭제되지 않을 수 있습니다</strong>.
                    </li>
                    <li>철회 이후에도 시스템 안정화를 위한 최소한의 기록은 유지됩니다.</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">6. 책임의 제한</h2>
                  <p className="text-gray-700 leading-relaxed">
                    본 프로젝트 참여로 인해 발생할 수 있는 아래 사항에 대해 회사는 책임을 지지 않습니다.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                    <li>업무 피로감의 증가</li>
                    <li>시스템 메시지로 인한 심리적 압박</li>
                    <li>개인 기록을 확인하며 느끼는 불편감</li>
                    <li>"내가 이런 행동을 했었나?"라는 감각</li>
                  </ul>
                  <blockquote className="border-l-4 border-gray-300 pl-4 text-gray-600 my-4">
                    이는 프로젝트 특성상 <strong>정상적인 반응</strong>으로 간주됩니다.
                  </blockquote>
                </section>

                <section>
                  <h2 className="text-xl font-bold mb-3">7. 최종 확인</h2>
                  <p className="text-gray-700 leading-relaxed">
                    본인은 위 내용을 충분히 읽고 이해하였으며, HARD-WORKER 프로젝트에{" "}
                    <span className={showAgreementWarning ? "line-through" : ""}>
                      <strong>자발적으로 참여</strong>
                    </span>
                    {showAgreementWarning && (
                      <span className="text-red-600"> <strong>프로젝트 흐름에 따라 참여</strong></span>
                    )}
                    함에 동의합니다.
                  </p>
                </section>

                <Separator className="my-6" />

                {/* 동의 버튼 */}
                <div className="flex justify-center py-6">
                  <Button
                    onClick={handleAgree}
                    disabled={isAgreeing}
                    className={`bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 text-lg ${
                      cursorBlocked ? "pointer-events-none" : ""
                    } ${isAgreeing ? "opacity-50" : ""}`}
                    style={cursorBlocked ? { transform: "translateX(10px)" } : {}}
                  >
                    {isAgreeing ? "처리 중..." : "☑ 동의합니다"}
                  </Button>
                </div>

                {showAgreementWarning && !isAgreeing && (
                  <div className="text-center text-sm text-red-600 animate-pulse">
                    클릭이 정확히 정렬되었습니다. 다시 시도하세요.
                  </div>
                )}

                {isAgreeing && (
                  <div className="text-center space-y-2 animate-pulse">
                    <p className="text-green-600 font-mono">동의 처리 중...</p>
                    <p className="text-gray-500 text-sm">곧 공지 목록으로 이동합니다.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // 일반 공지 표시
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link
          href="/notices"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>공지 목록</span>
        </Link>

        <Card className={notice.important ? "border-red-200" : ""}>
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant={notice.important ? "destructive" : "secondary"}>
                {notice.category}
              </Badge>
              <span className="text-sm text-gray-500">{notice.date}</span>
            </div>
            <CardTitle className={`text-2xl ${chapter >= 4 && notice.author.includes("HARD-WORKER") ? "text-red-600" : ""}`}>
              {notice.title}
            </CardTitle>
            <p className={`text-sm mt-2 ${chapter >= 4 && notice.author.includes("HARD-WORKER") ? "text-red-600" : "text-gray-600"}`}>
              작성자: {notice.author}
            </p>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <Separator className="my-6" />
            <div className="leading-relaxed text-gray-700">
              {renderMarkdownContent(notice.content)}
            </div>
          </CardContent>
        </Card>

        {/* 동의서 팝업 모달 */}
        {showAgreementModal && (
          <div 
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowAgreementModal(false)}
          >
            <div 
              className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="border-0 shadow-none">
                <CardHeader className="sticky top-0 bg-white z-10 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="destructive">필수</Badge>
                        <span className="text-sm text-gray-500">2026-01-25</span>
                      </div>
                      <CardTitle className="text-2xl">[필수] HARD-WORKER 프로젝트 참여 동의서</CardTitle>
                      <p className="text-sm text-gray-600 mt-2">작성자: 시스템혁신TF</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAgreementModal(false)}
                      className="text-gray-500"
                    >
                      ✕
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="prose max-w-none">
                  {/* 동의서 내용은 기존과 동일 */}
                  <div className="space-y-6">
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                      <p className="text-sm text-yellow-800">
                        <strong>문서 번호:</strong> HW-AGREE-2026-01<br />
                        <strong>프로젝트 명:</strong> HARD-WORKER<br />
                        <strong>시행 부서:</strong> 플랫폼개발실 · 시스템혁신TF<br />
                        <strong>대상자:</strong> 전사 임직원 (개발팀 필수)
                      </p>
                    </div>

                    <section>
                      <h2 className="text-xl font-bold mb-3">1. 프로젝트 개요 및 참여 목적</h2>
                      <p className="text-gray-700 leading-relaxed">
                        HARD-WORKER 프로젝트는 당사의 <strong>지속 가능한 성과 창출 구조</strong>와{" "}
                        <strong>고밀도 업무 환경 최적화</strong>를 목표로 하는 전사 차원의 시스템 고도화 프로젝트입니다.
                      </p>
                      <p className="text-gray-700 leading-relaxed mt-2">
                        본 프로젝트는 업무 효율 분석, 조직 반응성 측정, 개인 생산성 패턴 연구, 시스템 자동화 의사결정 보조를
                        포함하며, 특히 <strong>개발 조직의 실제 작업 흐름</strong>을 기반으로 설계되었습니다.
                      </p>
                      <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
                        본 프로젝트는 회사의 <strong>중장기 경쟁력 확보</strong>와 향후{" "}
                        <strong>글로벌 확장 전략</strong>의 핵심 기반으로 활용됩니다.
                      </blockquote>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">2. 수집 및 활용 정보에 대한 동의</h2>
                      <p className="text-gray-700 leading-relaxed">
                        본인은 HARD-WORKER 프로젝트 참여를 통해 아래 항목의 정보가{" "}
                        <strong>수집·분석·가공·보관</strong>될 수 있음에 동의합니다.
                      </p>
                      
                      <h3 className="font-semibold mt-4 mb-2">2-1. 업무 관련 정보</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        <li>근무 시간대 및 활동 패턴</li>
                        <li>시스템 접속 기록 (사내 대시보드, 개발 툴, 서버 등)</li>
                        <li>코드 작성·수정·삭제 이력</li>
                        <li>빌드·배포·에러 로그 일부</li>
                        <li>반복 작업 및 지연 발생 지점</li>
                      </ul>

                      <h3 className="font-semibold mt-4 mb-2">2-2. 행동 기반 데이터</h3>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        <li>대시보드 내 클릭, 스크롤, 체류 시간</li>
                        <li>야간 모드 전환 시 반응 데이터</li>
                        <li>경고·알림·시스템 메시지에 대한 대응 방식</li>
                        <li>특정 카드(HARD-WORKER 카드 등)와의 상호작용 기록</li>
                      </ul>

                      <blockquote className="border-l-4 border-gray-300 pl-4 text-sm text-gray-600 my-4">
                        ※ 상기 정보는 개인 식별 목적이 아닌, 시스템 개선 및 연구 목적으로만 활용됩니다.
                      </blockquote>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">3. 실험적 기능 및 비정형 시스템 동작에 대한 고지</h2>
                      <p className="text-gray-700 leading-relaxed">
                        본 프로젝트에는 다음과 같은 <strong>실험적 시스템 요소</strong>가 포함될 수 있습니다.
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                        <li>화면 구성 요소의 <strong>시간대별 변경</strong></li>
                        <li>일부 UI의 <strong>비선형적 반응</strong></li>
                        <li>자동 이동되는 포인터, 포커스 전환</li>
                        <li>로그 데이터의 표현 방식 변경</li>
                        <li>개인화된 시스템 메시지 출력</li>
                      </ul>
                      <p className="text-gray-700 leading-relaxed mt-2">
                        이러한 요소는 <strong>업무 몰입도 및 인지 반응 분석</strong>을 위한 것으로, 시스템 오류가
                        아님을 사전 고지드립니다.
                      </p>
                      <blockquote className="border-l-4 border-red-300 pl-4 text-gray-600 my-4">
                        본인은 위와 같은 시스템 동작이{" "}
                        <strong>일시적으로 예측 불가능하게 느껴질 수 있음</strong>을 인지하고 이에 동의합니다.
                      </blockquote>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">4. 기록의 보존 및 재해석에 대한 동의</h2>
                      <p className="text-gray-700 leading-relaxed">
                        프로젝트 진행 중 생성되는 데이터는 단순 로그를 넘어, 다음과 같은 형태로{" "}
                        <strong>재구성될 수 있습니다</strong>.
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                        <li>개인 업무 히스토리</li>
                        <li>프로젝트 참여 타임라인</li>
                        <li>조직 내 기여도 분석 자료</li>
                        <li>특정 시점의 판단 및 선택 기록</li>
                      </ul>
                      <p className="text-gray-700 leading-relaxed mt-2">
                        이 기록은 향후 시스템 개선, 내부 보고, 연구 자료로 활용되며{" "}
                        <strong>원본과 다른 형태로 표현될 수 있음</strong>에 동의합니다.
                      </p>
                      <blockquote className="border-l-4 border-red-300 pl-4 text-red-600 my-4 font-semibold">
                        일부 기록은 <strong>개인의 기억과 다르게 보일 수 있습니다.</strong>
                      </blockquote>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">5. 프로젝트 종료 및 참여 철회</h2>
                      <ul className="list-disc list-inside space-y-2 text-gray-700">
                        <li>프로젝트 종료 시점은 별도 공지로 안내됩니다.</li>
                        <li>
                          참여 철회 요청은 가능하나, 이미 수집·분석된 데이터는 프로젝트 무결성 유지를 위해{" "}
                          <strong>삭제되지 않을 수 있습니다</strong>.
                        </li>
                        <li>철회 이후에도 시스템 안정화를 위한 최소한의 기록은 유지됩니다.</li>
                      </ul>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">6. 책임의 제한</h2>
                      <p className="text-gray-700 leading-relaxed">
                        본 프로젝트 참여로 인해 발생할 수 있는 아래 사항에 대해 회사는 책임을 지지 않습니다.
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-gray-700 mt-2">
                        <li>업무 피로감의 증가</li>
                        <li>시스템 메시지로 인한 심리적 압박</li>
                        <li>개인 기록을 확인하며 느끼는 불편감</li>
                        <li>"내가 이런 행동을 했었나?"라는 감각</li>
                      </ul>
                      <blockquote className="border-l-4 border-gray-300 pl-4 text-gray-600 my-4">
                        이는 프로젝트 특성상 <strong>정상적인 반응</strong>으로 간주됩니다.
                      </blockquote>
                    </section>

                    <section>
                      <h2 className="text-xl font-bold mb-3">7. 최종 확인</h2>
                      <p className="text-gray-700 leading-relaxed">
                        본인은 위 내용을 충분히 읽고 이해하였으며, HARD-WORKER 프로젝트에{" "}
                        <strong>자발적으로 참여</strong>함에 동의합니다.
                      </p>
                    </section>

                    <Separator className="my-6" />

                    {/* 동의 버튼 */}
                    <div className="flex justify-center py-6">
                      <Button
                        onClick={handleAgree}
                        disabled={isAgreeing}
                        className={`bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 text-lg ${
                          cursorBlocked ? "pointer-events-none" : ""
                        } ${isAgreeing ? "opacity-50" : ""}`}
                        style={cursorBlocked ? { transform: "translateX(10px)" } : {}}
                      >
                        {isAgreeing ? "처리 중..." : "☑ 동의합니다"}
                      </Button>
                    </div>

                    {showAgreementWarning && !isAgreeing && (
                      <div className="text-center text-sm text-red-600 animate-pulse">
                        클릭이 정확히 정렬되었습니다. 다시 시도하세요.
                      </div>
                    )}

                    {isAgreeing && (
                      <div className="text-center space-y-2 animate-pulse">
                        <p className="text-green-600 font-mono">동의 처리 중...</p>
                        <p className="text-gray-500 text-sm">곧 공지 목록으로 이동합니다.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {notice.unreadable && (
          <Card className="mt-4 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <p className="text-sm text-red-800">
                ⚠️ 이 공지는 읽음 처리되지 않습니다.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
