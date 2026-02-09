// 사용자 데이터 API 유틸리티 함수

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getUserData(username: string): Promise<any> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${username}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    return null;
  }
}

export async function saveGameState(username: string, gameState: any): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/game-state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gameState),
    });
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

export async function getGameState(username: string): Promise<any | null> {
  try {
    const url = `${API_BASE_URL}/users/${username}/game-state`;
    console.log('Fetching game state from:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      // 404는 사용자가 없거나 게임 상태가 없는 경우 (정상)
      if (response.status === 404) {
        console.log('Game state not found for user:', username);
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.gameState;
  } catch (error: any) {
    console.error('Failed to get game state:', error);
    console.error('API_BASE_URL:', API_BASE_URL);
    console.error('Username:', username);
    
    // 네트워크 에러인 경우 더 자세한 정보 제공
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      console.error('Network error - 백엔드 서버가 실행 중인지 확인하세요:', API_BASE_URL);
    }
    
    return null;
  }
}

export async function getReadNotices(username: string): Promise<Set<string>> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${username}/read-notices`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return new Set(data.readNotices || []);
  } catch (error) {
    console.error('Failed to get read notices:', error);
    return new Set<string>();
  }
}

export async function addReadNotice(username: string, noticeId: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/read-notices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noticeId }),
    });
  } catch (error) {
    console.error('Failed to add read notice:', error);
  }
}

export async function updateReadNotices(username: string, noticeIds: string[]): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/read-notices`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noticeIds }),
    });
  } catch (error) {
    console.error('Failed to update read notices:', error);
  }
}

export async function getReadMessages(username: string): Promise<Set<number>> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${username}/read-messages`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return new Set(data.readMessages || []);
  } catch (error) {
    console.error('Failed to get read messages:', error);
    return new Set<number>();
  }
}

export async function addReadMessage(username: string, messageId: number): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/read-messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId }),
    });
  } catch (error) {
    console.error('Failed to add read message:', error);
  }
}

export async function updateReadMessages(username: string, messageIds: number[]): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/read-messages`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageIds }),
    });
  } catch (error) {
    console.error('Failed to update read messages:', error);
  }
}

export async function getDisappearedMessages(username: string): Promise<Set<number>> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${username}/disappeared-messages`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return new Set(data.disappearedMessages || []);
  } catch (error) {
    console.error('Failed to get disappeared messages:', error);
    return new Set<number>();
  }
}

export async function addDisappearedMessage(username: string, messageId: number): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/disappeared-messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId }),
    });
  } catch (error) {
    console.error('Failed to add disappeared message:', error);
  }
}

export async function updateDisappearedMessages(username: string, messageIds: number[]): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/disappeared-messages`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageIds }),
    });
  } catch (error) {
    console.error('Failed to update disappeared messages:', error);
  }
}

export async function resetUserData(username: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/users/${username}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Failed to reset user data:', error);
  }
}
