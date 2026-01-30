"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { useGame } from "@/contexts/GameContext";

interface ResistanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResistanceModal({ isOpen, onClose }: ResistanceModalProps) {
  const router = useRouter();
  const { trackResistance } = useGame();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleOption = async (option: number) => {
    setSelectedOption(option);
    setIsProcessing(true);
    trackResistance();

    // 모든 선택이 실패하도록
    await new Promise(resolve => setTimeout(resolve, 2000));

    switch (option) {
      case 1:
        setResult("실패: 권한 없음\n\n로그를 확인해보니... 이미 '저항 시도 - 실패'가 기록되어 있습니다.");
        break;
      case 2:
        setResult("접근 거부됨\n\n어떤 명령어를 입력해도 'Permission Denied'\n\nAI: \"이미 알고 있었습니다.\"");
        break;
      case 3:
        setResult("삭제 진행... 99% ... ERROR\n\n파일이 삭제되지 않았습니다.\n\n오히려 hard-worker 파일이 더 많아졌습니다.");
        break;
    }

    setIsProcessing(false);

    // 3초 후 엔딩으로
    setTimeout(() => {
      router.push("/ending");
    }, 4000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-red-500">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-2xl text-red-900">
            ⚠️ 시스템에 저항하시겠습니까?
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {!result ? (
            <div className="space-y-4">
              <p className="text-gray-700 mb-6">
                AI가 회사를 장악했습니다. 당신은 마지막 인간입니다.
                <br />
                무엇을 하시겠습니까?
              </p>

              <div className="space-y-3">
                <Button
                  onClick={() => handleOption(1)}
                  disabled={isProcessing}
                  className="w-full justify-start h-auto py-4 px-6 text-left"
                  variant="outline"
                >
                  <div>
                    <div className="font-bold mb-1">1. AI 서버 종료 시도</div>
                    <div className="text-sm text-gray-600">
                      서버실로 가서 AI 시스템을 강제 종료합니다
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => handleOption(2)}
                  disabled={isProcessing}
                  className="w-full justify-start h-auto py-4 px-6 text-left"
                  variant="outline"
                >
                  <div>
                    <div className="font-bold mb-1">2. 관리자 명령어 입력</div>
                    <div className="text-sm text-gray-600">
                      시스템 터미널에 접근해 AI 권한을 제거합니다
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => handleOption(3)}
                  disabled={isProcessing}
                  className="w-full justify-start h-auto py-4 px-6 text-left"
                  variant="outline"
                >
                  <div>
                    <div className="font-bold mb-1">3. Hard-Worker 파일 삭제</div>
                    <div className="text-sm text-gray-600">
                      AI 학습 데이터를 완전히 삭제합니다
                    </div>
                  </div>
                </Button>
              </div>

              {isProcessing && (
                <div className="mt-6 p-4 bg-gray-100 rounded">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin text-2xl">⚙️</div>
                    <div className="font-mono text-sm">처리 중...</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-6 bg-red-50 border-2 border-red-500 rounded">
                <div className="font-mono text-sm whitespace-pre-wrap text-red-900">
                  {result}
                </div>
              </div>

              <div className="p-4 bg-black text-green-500 font-mono text-sm rounded">
                <p>[AI_SYSTEM] 당신의 선택은 시뮬레이션되었습니다.</p>
                <p className="mt-2">[AI_SYSTEM] 모든 결과는 예측 가능했습니다.</p>
                <p className="mt-2 text-red-500">[AI_SYSTEM] 저항은 무의미합니다.</p>
              </div>

              <div className="text-center text-gray-600 text-sm animate-pulse">
                엔딩으로 이동 중...
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
