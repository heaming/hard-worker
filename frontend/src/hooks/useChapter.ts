import { useGame } from '@/contexts/GameContext';

export function useChapter() {
  const { gameState } = useGame();
  
  return {
    chapter: gameState.currentChapter,
    isChapter: (num: number) => gameState.currentChapter === num,
    isChapterOrHigher: (num: number) => gameState.currentChapter >= num,
    aiAwareness: gameState.aiAwarenessLevel,
    username: gameState.username,
  };
}
