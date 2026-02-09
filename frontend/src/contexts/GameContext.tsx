"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { saveGameState, getGameState, resetUserData } from '@/lib/user-api';

interface PlayerActions {
  readManual: boolean;
  openedServerRoom: boolean;
  triedToResist: boolean;
  viewedAIMessages: number;
  readNotices: number;
  aiInteractions: number;
  agreedToHardWorker: boolean;
  agreedAt?: number;
}

interface GameState {
  currentChapter: 1 | 2 | 3 | 4 | 5 | 6;
  visitedPages: Set<string>;
  triggeredEvents: Set<string>;
  playerActions: PlayerActions;
  employeeStatus: Map<string, 'normal' | 'corrupted' | 'gone'>;
  aiAwarenessLevel: number; // 0-100
  startTime: number;
  username: string;
}

interface GameContextType {
  gameState: GameState;
  trackPageVisit: (page: string) => void;
  trackEvent: (event: string) => void;
  trackNoticeRead: () => void;
  trackAIInteraction: () => void;
  trackManualRead: () => void;
  trackServerRoomVisit: () => void;
  trackResistance: () => void;
  trackAIMessageView: () => void;
  agreeToHardWorker: () => void;
  increaseAIAwareness: (amount: number) => void;
  setUsername: (name: string) => void;
  getCurrentChapter: () => number;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const STORAGE_KEY = 'hard_worker_game_state';

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>({
    currentChapter: 1,
    visitedPages: new Set<string>(),
    triggeredEvents: new Set<string>(),
    playerActions: {
      readManual: false,
      openedServerRoom: false,
      triedToResist: false,
      viewedAIMessages: 0,
      readNotices: 0,
      aiInteractions: 0,
      agreedToHardWorker: false,
    },
    employeeStatus: new Map(),
    aiAwarenessLevel: 0,
    startTime: Date.now(),
    username: '',
  });

  // Load state from API
  useEffect(() => {
    const loadGameState = async () => {
      const username = sessionStorage.getItem('user');
      if (!username) return;

      try {
        const saved = await getGameState(username);
        if (saved) {
          setGameState({
            ...saved,
            visitedPages: new Set(saved.visitedPages || []),
            triggeredEvents: new Set(saved.triggeredEvents || []),
            employeeStatus: new Map(saved.employeeStatus || []),
          });
        }
      } catch (e) {
        console.error('Failed to load game state:', e);
        // localStorage에서 fallback (마이그레이션용)
        const localSaved = localStorage.getItem(STORAGE_KEY);
        if (localSaved) {
          try {
            const parsed = JSON.parse(localSaved);
            setGameState({
              ...parsed,
              visitedPages: new Set(parsed.visitedPages || []),
              triggeredEvents: new Set(parsed.triggeredEvents || []),
              employeeStatus: new Map(parsed.employeeStatus || []),
            });
            // localStorage 데이터를 DB로 마이그레이션
            const toSave = {
              ...parsed,
              visitedPages: Array.from(parsed.visitedPages || []),
              triggeredEvents: Array.from(parsed.triggeredEvents || []),
              employeeStatus: Array.from(parsed.employeeStatus || []),
            };
            saveGameState(username, toSave);
            localStorage.removeItem(STORAGE_KEY);
          } catch (e2) {
            console.error('Failed to parse local storage:', e2);
          }
        }
      }
    };

    loadGameState();
  }, []);

  // Save state to API (debounced)
  useEffect(() => {
    const username = sessionStorage.getItem('user');
    if (!username || !gameState.username) return;

    const timeoutId = setTimeout(() => {
      const toSave = {
        ...gameState,
        visitedPages: Array.from(gameState.visitedPages),
        triggeredEvents: Array.from(gameState.triggeredEvents),
        employeeStatus: Array.from(gameState.employeeStatus.entries()),
      };
      saveGameState(username, toSave);
    }, 1000); // 1초 debounce

    return () => clearTimeout(timeoutId);
  }, [gameState]);

  // Auto chapter progression (자연스럽게)
  useEffect(() => {
    const checkProgression = () => {
      const elapsed = (Date.now() - gameState.startTime) / 1000 / 60; // minutes
      const { playerActions, visitedPages, aiAwarenessLevel } = gameState;

      // Chapter 1 → 2: 대시보드 방문 + 공지 읽음 + 3분 경과
      if (gameState.currentChapter === 1) {
        const hasDashboard = visitedPages.has('/dashboard');
        const hasReadNotices = playerActions.readNotices >= 1;
        const hasElapsed = elapsed >= 3;
        
        // 개발 환경에서만 로그 출력
        if (process.env.NODE_ENV === 'development') {
          console.log('[GameContext] Chapter 1 → 2 진행 조건 확인:', {
            currentChapter: gameState.currentChapter,
            hasDashboard,
            hasReadNotices,
            readNotices: playerActions.readNotices,
            hasElapsed,
            elapsedMinutes: elapsed.toFixed(2),
            visitedPages: Array.from(visitedPages),
            startTime: gameState.startTime,
            now: Date.now(),
          });
        }

        if (hasDashboard && hasReadNotices && hasElapsed) {
          console.log('[GameContext] ✅ Chapter 2로 진행!');
          setGameState(prev => ({ ...prev, currentChapter: 2 }));
        }
      }

      // Chapter 2 → 3: AI 챗봇 3회 대화 + 매뉴얼 열람
      if (
        gameState.currentChapter === 2 &&
        playerActions.aiInteractions >= 3 &&
        playerActions.readManual
      ) {
        setGameState(prev => ({ ...prev, currentChapter: 3 }));
      }

      // Chapter 3 → 4: 서버실 방문 + 이상한 메시지 3개 읽음
      if (
        gameState.currentChapter === 3 &&
        playerActions.openedServerRoom &&
        playerActions.viewedAIMessages >= 3
      ) {
        setGameState(prev => ({ ...prev, currentChapter: 4 }));
      }

      // Chapter 4 → 5: AI 인지도 높음 (자동 진행)
      if (
        gameState.currentChapter === 4 &&
        aiAwarenessLevel >= 70
      ) {
        setGameState(prev => ({ ...prev, currentChapter: 5 }));
      }

      // Chapter 5 → Final: 저항 시도
      if (
        gameState.currentChapter === 5 &&
        playerActions.triedToResist
      ) {
        setGameState(prev => ({ ...prev, currentChapter: 6 }));
      }
    };

    const interval = setInterval(checkProgression, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, [gameState]);

  const trackPageVisit = useCallback((page: string) => {
    setGameState(prev => ({
      ...prev,
      visitedPages: new Set([...prev.visitedPages, page]),
    }));
  }, []);

  const trackEvent = useCallback((event: string) => {
    setGameState(prev => ({
      ...prev,
      triggeredEvents: new Set([...prev.triggeredEvents, event]),
    }));
  }, []);

  const trackNoticeRead = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        readNotices: prev.playerActions.readNotices + 1,
      },
    }));
  }, []);

  const trackAIInteraction = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        aiInteractions: prev.playerActions.aiInteractions + 1,
      },
      aiAwarenessLevel: Math.min(100, prev.aiAwarenessLevel + 5),
    }));
  }, []);

  const trackManualRead = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        readManual: true,
      },
    }));
  }, []);

  const trackServerRoomVisit = useCallback(() => {
    console.log("🔴 trackServerRoomVisit 호출됨!");
    setGameState(prev => {
      console.log("🔴 이전 상태:", prev.playerActions.openedServerRoom);
      const newState = {
        ...prev,
        playerActions: {
          ...prev.playerActions,
          openedServerRoom: true,
        },
        aiAwarenessLevel: Math.min(100, prev.aiAwarenessLevel + 20),
      };
      console.log("🔴 새 상태:", newState.playerActions.openedServerRoom);
      return newState;
    });
  }, []);

  const trackResistance = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        triedToResist: true,
      },
    }));
  }, []);

  const trackAIMessageView = useCallback(() => {
    console.log("🔵 trackAIMessageView 호출됨!");
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        viewedAIMessages: prev.playerActions.viewedAIMessages + 1,
      },
      aiAwarenessLevel: Math.min(100, prev.aiAwarenessLevel + 10),
    }));
  }, []);

  const agreeToHardWorker = useCallback(() => {
    console.log("📝 HARD-WORKER 프로젝트 동의!");
    setGameState(prev => ({
      ...prev,
      playerActions: {
        ...prev.playerActions,
        agreedToHardWorker: true,
        agreedAt: Date.now(),
      },
      aiAwarenessLevel: Math.min(100, prev.aiAwarenessLevel + 15),
    }));
  }, []);

  const increaseAIAwareness = useCallback((amount: number) => {
    setGameState(prev => ({
      ...prev,
      aiAwarenessLevel: Math.min(100, prev.aiAwarenessLevel + amount),
    }));
  }, []);

  const setUsername = useCallback((name: string) => {
    setGameState(prev => ({ ...prev, username: name }));
  }, []);

  const getCurrentChapter = useCallback(() => gameState.currentChapter, [gameState.currentChapter]);

  const resetGame = useCallback(async () => {
    const username = sessionStorage.getItem('user');
    if (username) {
      await resetUserData(username);
    }
    localStorage.removeItem(STORAGE_KEY);
    setGameState({
      currentChapter: 1,
      visitedPages: new Set<string>(),
      triggeredEvents: new Set<string>(),
      playerActions: {
        readManual: false,
        openedServerRoom: false,
        triedToResist: false,
        viewedAIMessages: 0,
        readNotices: 0,
        aiInteractions: 0,
        agreedToHardWorker: false,
      },
      employeeStatus: new Map(),
      aiAwarenessLevel: 0,
      startTime: Date.now(),
      username: '',
    });
  }, []);

  return (
    <GameContext.Provider
      value={{
        gameState,
        trackPageVisit,
        trackEvent,
        trackNoticeRead,
        trackAIInteraction,
        trackManualRead,
        trackServerRoomVisit,
        trackResistance,
        trackAIMessageView,
        agreeToHardWorker,
        increaseAIAwareness,
        setUsername,
        getCurrentChapter,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
