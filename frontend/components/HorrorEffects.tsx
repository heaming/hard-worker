"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useChapter } from '@/hooks/useChapter';

export default function HorrorEffects() {
  const { chapter } = useChapter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);

  // pathname 변경 감지 (내부 네비게이션)
  useEffect(() => {
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    // 페이지 타이틀 변경
    const originalTitle = document.title;
    
    if (chapter >= 4) {
      const titles = [
        "당신을 보고 있습니다",
        "Midnaight Company - 사내 인트라넷",
        "AI가 당신을 부릅니다",
        "Midnaight Company - 사내 인트라넷",
      ];
      
      let titleIndex = 0;
      const titleInterval = setInterval(() => {
        document.title = titles[titleIndex % titles.length];
        titleIndex++;
      }, 3000);

      return () => {
        clearInterval(titleInterval);
        document.title = originalTitle;
      };
    }

    // 브라우저 종료/새로고침 시 확인 (Chapter 3+)
    // 단, 내부 네비게이션 중에는 무시
    if (chapter >= 3) {
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        // 허용된 네비게이션 체크
        const allowNavigation = sessionStorage.getItem("allow_navigation") === "true";
        
        // 내부 네비게이션 중이거나 서버룸에서는 경고 비활성화
        if (isNavigating || pathname === '/server-room' || allowNavigation) {
          return;
        }
        
        const message = chapter >= 5 
          ? "정말 떠나시겠습니까? AI가 당신을 기다리고 있습니다."
          : "정말 떠나시겠습니까? 아직 업무가 완료되지 않았습니다.";
        e.preventDefault();
        e.returnValue = message;
        return message;
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [chapter, isNavigating, pathname]);

  // 랜덤 글리치 효과 (Chapter 4+)
  useEffect(() => {
    if (chapter >= 4) {
      const glitchInterval = setInterval(() => {
        if (Math.random() < 0.03) { // 3% 확률
          document.body.classList.add('glitch-shake');
          setTimeout(() => document.body.classList.remove('glitch-shake'), 200);
        }
      }, 5000);

      return () => clearInterval(glitchInterval);
    }
  }, [chapter]);

  // 시스템 시간 기반 메시지 (Chapter 3+)
  useEffect(() => {
    if (chapter >= 3) {
      const hour = new Date().getHours();
      
      // 야간 시간대 (22시 ~ 6시)
      if (hour >= 22 || hour < 6) {
        const notification = setTimeout(() => {
          // 콘솔에 메시지
          console.log(`%c⚠️ 지금 ${hour}시입니다. 아직도 일하고 계신가요?`, 
            'color: red; font-size: 20px; font-weight: bold;');
        }, 5000);

        return () => clearTimeout(notification);
      }
    }
  }, [chapter]);

  return null; // UI 없이 효과만
}
