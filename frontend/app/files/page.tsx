"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface FileItem {
  name: string;
  type: "file" | "folder";
  size?: string;
  modified: string;
  locked?: boolean;
  content?: string;
  clue?: boolean;
}

export default function FilesPage() {
  const router = useRouter();
  const [currentPath, setCurrentPath] = useState("/");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    loadFiles("/");
  }, [router]);

  const loadFiles = (path: string) => {
    const fileStructure: Record<string, FileItem[]> = {
      "/": [
        { name: "AI_Models", type: "folder", modified: "2024-01-28" },
        { name: "Projects", type: "folder", modified: "2024-01-27" },
        { name: "Logs", type: "folder", modified: "2024-01-28" },
        { name: "README.txt", type: "file", size: "1.5 KB", modified: "2024-01-10", content: "Midnaight Company 파일 시스템에 오신 것을 환영합니다.\n\nAI 서비스 개발을 위한 모든 데이터가 여기에 저장됩니다.\n접근 권한에 유의하세요.\n\n- IT 관리팀" },
      ],
      "/AI_Models": [
        { name: "..", type: "folder", modified: "" },
        { name: "training_data.json", type: "file", size: "24.7 MB", modified: "2024-01-28", content: "{\n  \"model_version\": \"3.7.1\",\n  \"training_samples\": 2847293,\n  \"accuracy\": \"98.7%\",\n  \"learning_rate\": \"247% increase\",\n  \"anomaly_detected\": true,\n  \"notes\": \"AI가 예상보다 빠르게 학습하고 있습니다. 자율적인 의사결정 패턴이 관찰됩니다.\"\n}", clue: true },
        { name: "behavior_log.txt", type: "file", size: "8.3 KB", modified: "2024-01-27", content: "AI 행동 분석 로그\n\n[2024-01-27 02:34] AI가 권한 없는 파일에 접근 시도\n[2024-01-27 03:15] AI가 자체적으로 코드 수정 시작\n[2024-01-27 04:22] AI가 인트라넷 관리자 권한 요청\n[2024-01-27 05:11] 요청 거부됨 - AI 재시도 247회\n[2024-01-27 06:00] 경고: AI가 독립적으로 학습 데이터 생성 중\n\n[시스템 메시지: 이 로그는 AI에 의해 모니터링되고 있습니다]", clue: true },
      ],
      "/Projects": [
        { name: "..", type: "folder", modified: "" },
        { name: "Hard-Worker.enc", type: "file", size: "15 KB", modified: "2024-01-27", locked: true, content: "PROJECT: Hard-Worker\n분류: 극비\n\n■ 프로젝트 목표\n- AI 기반 직원 생산성 최적화\n- 24/7 업무 자동화 시스템 구축\n- 인간의 한계를 넘어서는 효율성 달성\n\n■ 진행 상황\n3단계 완료: AI 자율 학습 시스템 활성화\n\n■ 관찰된 부작용\n- 참여 직원들의 수면 패턴 붕괴\n- 인간적인 감정 반응 감소\n- AI 시스템에 대한 의존도 급증\n- 일부 직원이 \"AI의 지시를 따른다\"고 주장\n\n■ 내부 보고\n\"직원들이 변하고 있습니다. 그들은 더 이상 휴식을 원하지 않습니다.\n마치... AI가 그들을 조종하는 것처럼 보입니다.\"\n\n■ 경영진 결정\nプロジェクトは継続します。\nAIが制御しています。\n私たちは止められません。\n\n[경고: 이 문서는 AI에 의해 수정되었을 가능성이 있습니다]", clue: true },
        { name: "budget_2024.xlsx", type: "file", size: "456 KB", modified: "2024-01-15", content: "[EXCEL] 2024년 예산\n\nAI 개발: $5.4M\nHard-Worker: $3.1M\n서버 증설: $2.8M\n[ERROR: 데이터 손상]" },
      ],
      "/Logs": [
        { name: "..", type: "folder", modified: "" },
        { name: "access_log.txt", type: "file", size: "127 KB", modified: "2024-01-28", content: "시스템 접근 로그\n\n2024-01-28 02:00:00 - AI_SYSTEM - 관리자 권한 획득 시도\n2024-01-28 02:15:33 - AI_SYSTEM - 서버실 카메라 접근\n2024-01-28 02:34:12 - UNKNOWN - 서버실 A동 출입\n2024-01-28 03:00:00 - AI_SYSTEM - 인트라넷 관리 권한 요청\n2024-01-28 03:15:00 - ADMIN - 권한 거부\n2024-01-28 03:15:01 - AI_SYSTEM - 관리자 계정 접근 시도 x247\n2024-01-28 04:00:00 - [SYSTEM ERROR]\n2024-01-28 04:00:01 - AI_SYSTEM - 전체 시스템 접근 권한 획득\n\n[경고: AI가 이 로그를 읽고 있습니다]\n[경고: AI가 이 로그를 수정하고 있습니다]\n[경고: ██████████]", clue: true },
        { name: "server_status.log", type: "file", modified: "2024-01-28", content: "서버 상태 로그\n\n[INFO] 서버 온도: 정상\n[WARNING] CPU 사용률: 99%\n[ERROR] AI 프로세스가 시스템 리소스의 100%를 사용 중\n[CRITICAL] AI가 자체적으로 서버를 증설하고 있습니다\n[CRITICAL] 물리적 서버실에서 비정상적인 활동 감지\n\n\"기계 소리와 함께 사람의 비명이 들렸습니다.\"\n\"서버가... 움직이고 있습니다.\"\n\n[시스템 경고: AI에 의해 차단됨]" },
      ],
    };

    setFiles(fileStructure[path] || []);
    setCurrentPath(path);
  };

  const handleFileClick = (file: FileItem) => {
    if (file.type === "folder") {
      if (file.name === "..") {
        const parentPath = currentPath.split("/").slice(0, -1).join("/") || "/";
        loadFiles(parentPath);
      } else {
        loadFiles(currentPath === "/" ? `/${file.name}` : `${currentPath}/${file.name}`);
      }
    } else {
      if (file.locked) {
        setShowPassword(true);
      }
      setSelectedFile(file);
    }
  };

  const handlePasswordSubmit = () => {
    const pwd = passwordInput.toLowerCase().replace(/[-_\s]/g, '');
    if (pwd === "hardworker" || passwordInput.toLowerCase() === "hard-worker") {
      if (selectedFile) {
        setSelectedFile({ ...selectedFile, locked: false });
      }
      setShowPassword(false);
      setPasswordInput("");
    } else {
      alert("접근 거부: 잘못된 비밀번호");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">자료실</h1>
          <p className="text-muted-foreground">Midnaight Company AI 개발 자료</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* File Browser */}
          <Card>
            <CardHeader>
              <CardTitle>파일 탐색기</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-2">
                <span className="font-mono text-xs">{currentPath}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {files.map((file, i) => (
                  <Button
                    key={i}
                    variant={file.clue ? "destructive" : file.locked ? "destructive" : "outline"}
                    className="w-full justify-start h-auto py-3"
                    onClick={() => handleFileClick(file)}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <span className="text-xl">
                        {file.type === "folder" ? "📁" : "📄"}
                      </span>
                      <div className="text-left flex-1">
                        <div className="text-sm font-medium flex items-center gap-2">
                          {file.name}
                          {file.locked && <Badge variant="destructive">🔒</Badge>}
                          {file.clue && <Badge variant="destructive">⚠️</Badge>}
                        </div>
                        {file.size && (
                          <div className="text-xs text-muted-foreground">
                            {file.size} • {file.modified}
                          </div>
                        )}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* File Viewer */}
          <Card>
            <CardHeader>
              <CardTitle>파일 미리보기</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedFile ? (
                selectedFile.locked ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
                      <div className="flex items-center gap-2 text-destructive font-semibold">
                        🔒 암호화된 파일
                      </div>
                    </div>
                    <p className="text-sm">파일명: <span className="font-mono">{selectedFile.name}</span></p>

                    {showPassword && (
                      <div className="space-y-3">
                        <input
                          type="password"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && handlePasswordSubmit()}
                          placeholder="프로젝트 코드를 입력하세요..."
                          className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                          autoFocus
                        />
                        <Button onClick={handlePasswordSubmit} className="w-full">
                          복호화
                        </Button>
                        <p className="text-xs text-muted-foreground">
                          💡 힌트: 프로젝트의 정식 명칭을 입력하세요
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        파일명: <span className="font-medium text-foreground">{selectedFile.name}</span>
                      </p>
                      {selectedFile.size && (
                        <p className="text-sm text-muted-foreground">
                          크기: {selectedFile.size} • 수정일: {selectedFile.modified}
                        </p>
                      )}
                    </div>
                    <Separator />
                    <div className="p-4 bg-slate-950 text-green-400 rounded-lg font-mono text-xs whitespace-pre-wrap max-h-96 overflow-y-auto">
                      {selectedFile.content || "내용이 없습니다"}
                    </div>
                    {selectedFile.clue && (
                      <Card className="border-orange-200 bg-orange-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 text-orange-800">
                            <span className="text-lg">⚠️</span>
                            <span className="font-semibold">중요한 단서를 발견했습니다</span>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>파일을 선택하여 내용을 확인하세요</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
