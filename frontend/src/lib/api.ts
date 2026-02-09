// API 유틸리티 함수

// 클라이언트 사이드: 브라우저에서 접근하므로 localhost 사용
// 서버 사이드: Docker 컨테이너 내부에서는 컨테이너 이름 사용
const getApiBaseUrl = () => {
  // 브라우저 환경 (클라이언트 사이드)
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  }
  // 서버 사이드 (Docker 컨테이너 내부)
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
};

const API_BASE_URL = getApiBaseUrl();

// 개발 환경에서 API URL 확인
if (typeof window !== 'undefined') {
  console.log('API_BASE_URL (client):', API_BASE_URL);
} else {
  console.log('API_BASE_URL (server):', API_BASE_URL);
}

export async function fetchMessages(chapter: number, disappearedMessageIds: number[] = []): Promise<any> {
  try {
    // GET 요청에는 body를 사용할 수 없으므로 쿼리 파라미터로 전달
    const disappearedIdsParam = disappearedMessageIds.length > 0 
      ? `&disappearedIds=${disappearedMessageIds.join(',')}` 
      : '';
    const response = await fetch(`${API_BASE_URL}/messages?chapter=${chapter}${disappearedIdsParam}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch messages:', error);
    // API 실패 시 빈 배열 반환
    return { total: 0, unread: 0, messages: [] };
  }
}

export async function fetchNotices(gameState: any): Promise<any[]> {
  try {
    // gameState를 쿼리 파라미터로 변환
    const { currentChapter, playerActions, startTime } = gameState;
    const params = new URLSearchParams({
      chapter: String(currentChapter || 1),
      agreedToHardWorker: String(playerActions?.agreedToHardWorker || false),
      readNotices: String(playerActions?.readNotices || 0),
      startTime: String(startTime || Date.now()),
    });
    
    const url = `${API_BASE_URL}/notices?${params.toString()}`;
    console.log('Fetching notices from:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error: any) {
    console.error('Failed to fetch notices:', error);
    console.error('API_BASE_URL:', API_BASE_URL);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });
    
    // 네트워크 에러인 경우 더 자세한 정보 제공
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      console.error('Network error - 백엔드 서버가 실행 중인지 확인하세요:', API_BASE_URL);
    }
    
    // API 실패 시 빈 배열 반환
    return [];
  }
}

export async function markMessageAsRead(messageId: number): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/messages/mark-read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId }),
    });
  } catch (error) {
    console.error('Failed to mark message as read:', error);
  }
}
