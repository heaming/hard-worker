// 인증 API 유틸리티 함수

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface LoginResponse {
  success: boolean;
  username?: string;
  isNewUser?: boolean;
  message?: string;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: '로그인에 실패했습니다.' }));
      return {
        success: false,
        message: errorData.message || '로그인에 실패했습니다.',
      };
    }
    
    return await response.json();
  } catch (error: any) {
    console.error('Failed to login:', error);
    return {
      success: false,
      message: error.message === 'Failed to fetch' 
        ? '서버에 연결할 수 없습니다. 백엔드가 실행 중인지 확인하세요.'
        : '로그인에 실패했습니다.',
    };
  }
}

export async function checkUsername(username: string): Promise<{ available: boolean; message: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/check-username`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    
    if (!response.ok) {
      return { available: false, message: '아이디 확인에 실패했습니다.' };
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to check username:', error);
    return { available: false, message: '아이디 확인에 실패했습니다.' };
  }
}

export async function resetPassword(username: string, newPassword: string): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${username}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: '비밀번호 재설정에 실패했습니다.' }));
      return {
        success: false,
        message: errorData.message || '비밀번호 재설정에 실패했습니다.',
      };
    }
    
    return await response.json();
  } catch (error: any) {
    console.error('Failed to reset password:', error);
    return {
      success: false,
      message: error.message === 'Failed to fetch' 
        ? '서버에 연결할 수 없습니다. 백엔드가 실행 중인지 확인하세요.'
        : '비밀번호 재설정에 실패했습니다.',
    };
  }
}
