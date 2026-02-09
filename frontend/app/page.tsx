"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, checkUsername, resetPassword } from "@/lib/auth-api";

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [usernameInfo, setUsernameInfo] = useState(""); // 아이디 정보 메시지
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isComposing, setIsComposing] = useState(false); // 한글 입력 중인지 확인
  const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetPasswordError, setResetPasswordError] = useState("");
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isNewAccount, setIsNewAccount] = useState(false);
  const router = useRouter();

  // 아이디 유효성 검사 (실시간)
  useEffect(() => {
    if (username.length === 0) {
      setUsernameError("");
      return;
    }

    // 한글, 영어, 숫자만 허용
    const pattern = /^[가-힣a-zA-Z0-9]+$/;
    if (!pattern.test(username)) {
      setUsernameError("한글, 영어, 숫자만 사용 가능합니다.");
      return;
    }

    if (username.length < 2 || username.length > 20) {
      setUsernameError("아이디는 2-20자여야 합니다.");
      return;
    }

    // 중복 체크 (debounced)
    const timeoutId = setTimeout(async () => {
      setIsCheckingUsername(true);
      const result = await checkUsername(username);
      if (!result.available) {
        // 기존 사용자가 있는 경우 - 에러가 아닌 정보로 표시
        if (result.message.includes("이미 사용 중")) {
          setUsernameError("");
          setUsernameInfo("기존 계정으로 로그인 가능합니다");
          setIsNewAccount(false);
        } else {
          // 유효성 검사 실패 등
          setUsernameError(result.message);
          setUsernameInfo("");
        }
      } else {
        setUsernameError("");
        setUsernameInfo("새 계정이 생성됩니다");
        setIsNewAccount(true);
      }
      setIsCheckingUsername(false);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [username]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setUsernameError("");

    // 유효성 검사
    if (!username || !password) {
      setError("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    if (usernameError) {
      setError(usernameError);
      return;
    }

    // 새로운 계정인 경우 확인 모달 표시
    if (isNewAccount) {
      setShowCreateAccountModal(true);
      return;
    }

    // 기존 계정이거나 확인 완료 후 로그인 진행
    performLogin();
  };

  const performLogin = async () => {
    setLoading(true);
    setShowCreateAccountModal(false);

    try {
      const result = await login(username, password);

      if (result.success) {
        // 새로운 로그인 시 이전 세션 데이터 초기화
        sessionStorage.removeItem("manual_censored");
        sessionStorage.removeItem("manual_censored_ml");
        sessionStorage.removeItem("server_room_visited");
        sessionStorage.removeItem("ml401_seen");
        sessionStorage.setItem("user", result.username || username);
        
        router.push("/dashboard");
      } else {
        setError(result.message || "로그인에 실패했습니다.");
        setLoading(false);
      }
    } catch (err: any) {
      setError("로그인 중 오류가 발생했습니다.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="w-full max-w-lg px-6">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Midnaight Company</h1>
          <p className="text-gray-600">AI 서비스 인트라넷 시스템</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 card-shadow-lg">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">로그인</h2>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                아이디
              </label>
              <input
                type="text"
                value={username}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={(e) => {
                  setIsComposing(false);
                  // 한글 입력 완료 후 검증
                  const value = e.currentTarget.value;
                  if (/^[가-힣a-zA-Z0-9]*$/.test(value) || value === "") {
                    setUsername(value);
                  } else {
                    // 특수문자가 포함된 경우 제거
                    const cleaned = value.replace(/[^가-힣a-zA-Z0-9]/g, '');
                    setUsername(cleaned);
                  }
                }}
                onChange={(e) => {
                  const value = e.target.value;
                  // 한글 입력 중이면 모든 문자 허용 (조합 중인 문자 포함)
                  if (isComposing) {
                    setUsername(value);
                    return;
                  }
                  // 한글, 영어, 숫자만 허용
                  if (/^[가-힣a-zA-Z0-9]*$/.test(value) || value === "") {
                    setUsername(value);
                  }
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition ${
                  usernameError ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="한글, 영어, 숫자만 사용 (2-20자)"
                autoFocus
                maxLength={20}
              />
              {isCheckingUsername && (
                <p className="mt-1 text-xs text-gray-500">아이디 확인 중...</p>
              )}
              {usernameError && (
                <p className="mt-1 text-xs text-red-600">{usernameError}</p>
              )}
              {!usernameError && usernameInfo && (
                <p className={`mt-1 text-xs ${
                  isNewAccount ? 'text-blue-600' : 'text-gray-600'
                }`}>
                  {isNewAccount ? '✓ ' : 'ℹ '}{usernameInfo}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="비밀번호를 입력하세요 (4자 이상)"
                minLength={4}
              />
              {password.length > 0 && password.length < 4 && (
                <p className="mt-1 text-xs text-red-600">비밀번호는 4자 이상이어야 합니다</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              {loading ? "로그인 중..." : "로그인"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>아이디와 비밀번호를 입력하면 자동으로 계정이 생성됩니다</p>
            <button
              type="button"
              onClick={() => setShowResetPasswordModal(true)}
              className="mt-2 text-blue-600 hover:text-blue-700 underline"
            >
              비밀번호를 잊으셨나요?
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          © 2024 하드워커. All rights reserved.
        </div>
      </div>

      {/* 계정 생성 확인 모달 */}
      {showCreateAccountModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              계정 생성 확인
            </h3>
            <p className="text-gray-700 mb-6">
              <span className="font-medium">"{username}"</span> 아이디로 새 계정을 생성하시겠습니까?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateAccountModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                취소
              </button>
              <button
                onClick={performLogin}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition"
              >
                계정 생성
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 비밀번호 재설정 모달 */}
      {showResetPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              비밀번호 재설정
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  아이디
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^[가-힣a-zA-Z0-9]*$/.test(value) || value === "") {
                      setUsername(value);
                    }
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="아이디를 입력하세요"
                  maxLength={20}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="새 비밀번호 (4자 이상)"
                  minLength={4}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  새 비밀번호 확인
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="새 비밀번호를 다시 입력하세요"
                  minLength={4}
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">비밀번호가 일치하지 않습니다</p>
                )}
              </div>
              {resetPasswordError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                  {resetPasswordError}
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowResetPasswordModal(false);
                  setNewPassword("");
                  setConfirmPassword("");
                  setResetPasswordError("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                취소
              </button>
              <button
                onClick={async () => {
                  if (!username) {
                    setResetPasswordError("아이디를 입력해주세요.");
                    return;
                  }
                  if (!newPassword || newPassword.length < 4) {
                    setResetPasswordError("비밀번호는 4자 이상이어야 합니다.");
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    setResetPasswordError("비밀번호가 일치하지 않습니다.");
                    return;
                  }

                  setIsResettingPassword(true);
                  setResetPasswordError("");

                  try {
                    const result = await resetPassword(username, newPassword);
                    if (result.success) {
                      alert("비밀번호가 재설정되었습니다. 새 비밀번호로 로그인해주세요.");
                      setShowResetPasswordModal(false);
                      setNewPassword("");
                      setConfirmPassword("");
                      setPassword("");
                    } else {
                      setResetPasswordError(result.message || "비밀번호 재설정에 실패했습니다.");
                    }
                  } catch (err: any) {
                    setResetPasswordError("비밀번호 재설정 중 오류가 발생했습니다.");
                  } finally {
                    setIsResettingPassword(false);
                  }
                }}
                disabled={isResettingPassword}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isResettingPassword ? "재설정 중..." : "비밀번호 재설정"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
