"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Manual {
  id: string;
  title: string;
  category: string;
  date: string;
  version: string;
  description: string;
  deleted?: boolean;
  dangerous?: boolean;
}

export default function ManualPage() {
  const router = useRouter();
  const [manuals, setManuals] = useState<Manual[]>([]);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // Check if manuals were censored
    const censoredQterw = sessionStorage.getItem("manual_censored");
    const censoredML = sessionStorage.getItem("manual_censored_ml");
    
    const manualList: Manual[] = [
      {
        id: "AI-001",
        title: "AI 시스템 아키텍처 개요",
        category: "시스템",
        date: "2024-01-15",
        version: "v3.7.1",
        description: "Midnaight AI 시스템의 전반적인 구조와 작동 방식"
      },
      {
        id: "API-102",
        title: "인트라넷 API 레퍼런스",
        category: "개발",
        date: "2024-01-20",
        version: "v2.4.0",
        description: "사내 인트라넷 시스템 API 사용 가이드"
      },
      {
        id: "Qterw-D-718",
        title: "Hard-Worker 프로젝트 기술 문서",
        category: "프로젝트",
        date: "2024-01-25",
        version: "v1.0.3",
        description: "Hard-Worker AI 자동화 시스템 구현 상세",
        deleted: censoredQterw === "Qterw-D-718",
        dangerous: true
      },
      {
        id: "SEC-204",
        title: "보안 프로토콜 및 접근 제어",
        category: "보안",
        date: "2024-01-18",
        version: "v4.2.1",
        description: "시스템 보안 정책 및 권한 관리 가이드"
      },
      {
        id: "DB-305",
        title: "데이터베이스 스키마 문서",
        category: "데이터",
        date: "2024-01-22",
        version: "v2.1.0",
        description: "AI 학습 데이터 및 사용자 데이터 구조"
      },
      {
        id: "ML-401",
        title: "기계학습 모델 훈련 가이드",
        category: "AI",
        date: "2024-01-28",
        version: "v3.8.2",
        description: "AI 모델 학습 프로세스 및 파라미터 튜닝",
        deleted: censoredML === "ML-401",
        dangerous: true
      },
    ];

    // 삭제된 문서는 아예 리스트에서 제거
    const filteredManuals = manualList.filter(m => !m.deleted);
    setManuals(filteredManuals);
  }, [router]);

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "시스템": "bg-blue-100 text-blue-700",
      "개발": "bg-green-100 text-green-700",
      "프로젝트": "bg-purple-100 text-purple-700",
      "보안": "bg-red-100 text-red-700",
      "데이터": "bg-yellow-100 text-yellow-700",
      "AI": "bg-indigo-100 text-indigo-700",
    };
    return colors[category] || colors["시스템"];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">개발자 매뉴얼</h1>
          <p className="text-muted-foreground">Midnaight Company 기술 문서 및 개발 가이드</p>
        </div>

        {/* Warning Banner */}
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-sm text-yellow-900 font-medium">접근 제한 안내</p>
                <p className="text-xs text-yellow-800 mt-1">
                  일부 문서는 AI 시스템에 의해 모니터링됩니다. 권한이 없는 문서 접근 시 자동으로 차단될 수 있습니다.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Manual Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {manuals.map((manual) => (
            <Link key={manual.id} href={`/manual/${manual.id}`}>
              <Card className={`hover:shadow-lg transition-all cursor-pointer h-full ${
                manual.dangerous ? "border-orange-200 hover:border-orange-400" : ""
              }`}>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={getCategoryColor(manual.category)}>
                      {manual.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{manual.version}</span>
                  </div>
                  <CardTitle className="text-lg">
                    {manual.title}
                    {manual.dangerous && <span className="ml-2 text-orange-500">⚠️</span>}
                  </CardTitle>
                  <CardDescription>
                    {manual.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>문서 ID: {manual.id}</span>
                    <span>{manual.date}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* System Message */}
        <Card className="mt-8 border-gray-300">
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 font-mono">
              [AI_SYSTEM] 모든 문서 접근 기록은 자동으로 로깅됩니다.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
