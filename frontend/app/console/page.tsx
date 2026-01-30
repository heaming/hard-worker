"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import { useGame } from "@/contexts/GameContext";
import { useChapter } from "@/hooks/useChapter";

interface ConsoleLog {
  type: "input" | "output" | "error" | "success" | "warning" | "system";
  text: string;
  timestamp?: string;
}

export default function ConsolePage() {
  const router = useRouter();
  const { gameState, increaseAIAwareness, trackResistance } = useGame();
  const { chapter } = useChapter();
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [input, setInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  
  // SSH 접속 상태 관리
  const [isSSHConnected, setIsSSHConnected] = useState(false);
  const [currentHost, setCurrentHost] = useState("you");
  const [currentPath, setCurrentPath] = useState("~");
  const [hasAccessedColleague, setHasAccessedColleague] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      router.push("/");
      return;
    }

    // 초기 환영 메시지
    const welcomeMessages: ConsoleLog[] = [
      { type: "system", text: "Midnaight Company - 개발자 콘솔 v4.7.3" },
      { type: "system", text: "HARD-WORKER 시스템에 연결되었습니다." },
      { type: "system", text: `현재 챕터: ${chapter} | AI 인지도: ${gameState.aiAwarenessLevel}` },
      { type: "output", text: "" },
      { type: "output", text: "명령어를 입력하세요. (도움말: help)" },
      { type: "output", text: "" },
    ];

    setLogs(welcomeMessages);
  }, [router, chapter, gameState.aiAwarenessLevel]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = (log: ConsoleLog) => {
    setLogs(prev => [...prev, { ...log, timestamp: new Date().toLocaleTimeString('ko-KR') }]);
  };

  // SSH 접속 상태에서의 명령어 처리
  const handleSSHCommand = (command: string, parts: string[]) => {
    switch (command) {
      case "whoami":
        addLog({ type: "warning", text: currentHost });
        addLog({ type: "output", text: "" });
        addLog({ type: "error", text: `⚠️ 당신은 ${gameState.username}입니다` });
        addLog({ type: "error", text: "⚠️ 하지만 시스템은 당신을 dev.kim으로 인식합니다" });
        break;

      case "pwd":
        addLog({ type: "output", text: `/home/${currentHost}${currentPath}` });
        break;

      case "ls":
        if (currentPath === "~") {
          addLog({ type: "warning", text: "logs/" });
          addLog({ type: "output", text: "" });
          addLog({ type: "error", text: "⚠️ 개인 파일이 전부 사라졌습니다" });
        } else if (currentPath === "~/logs") {
          addLog({ type: "output", text: "activity.log" });
        } else {
          addLog({ type: "output", text: "." });
        }
        break;

      case "cd":
        if (!parts[1] || parts[1] === "~") {
          setCurrentPath("~");
        } else if (parts[1] === "logs") {
          setCurrentPath("~/logs");
        } else {
          addLog({ type: "error", text: `cd: ${parts[1]}: No such file or directory` });
        }
        break;

      case "cat":
        if (!parts[1]) {
          addLog({ type: "error", text: "사용법: cat <file>" });
        } else if (parts[1] === "logs/activity.log" || (currentPath === "~/logs" && parts[1] === "activity.log")) {
          addLog({ type: "output", text: "=== 작업 로그 ===" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-01" });
          addLog({ type: "output", text: "09:12 build started" });
          addLog({ type: "output", text: "12:43 test completed" });
          addLog({ type: "output", text: "18:01 commit pushed" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-02" });
          addLog({ type: "output", text: "09:15 code review" });
          addLog({ type: "output", text: "14:30 meeting attended" });
          addLog({ type: "warning", text: "22:15 still working" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-05" });
          addLog({ type: "warning", text: "23:58 still working" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-06" });
          addLog({ type: "error", text: "01:12 still working" });
          addLog({ type: "error", text: "03:47 still working" });
          addLog({ type: "error", text: "05:22 still working" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-07" });
          addLog({ type: "error", text: "02:47 still working" });
          addLog({ type: "error", text: "03:14 still working" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2026-03-08" });
          addLog({ type: "error", text: "ERROR: home directory not found" });
          addLog({ type: "error", text: "ERROR: user identity not found" });
          addLog({ type: "output", text: "" });
          addLog({ type: "error", text: "⚠️ 일반 작업 기록이 점점 개인 기록으로 변질되었습니다" });
          increaseAIAwareness(30);
        } else {
          addLog({ type: "error", text: `cat: ${parts[1]}: No such file or directory` });
        }
        break;

      case "exit":
      case "logout":
        addLog({ type: "warning", text: "logout" });
        addLog({ type: "success", text: "Connection closed by remote host." });
        addLog({ type: "output", text: "" });
        addLog({ type: "error", text: "You are now responsible for this node." });
        addLog({ type: "output", text: "" });
        setIsSSHConnected(false);
        setCurrentHost("you");
        setCurrentPath("~");
        increaseAIAwareness(10);
        break;

      case "help":
        addLog({ type: "output", text: "SSH 세션 명령어:" });
        addLog({ type: "output", text: "  whoami  - 현재 사용자" });
        addLog({ type: "output", text: "  pwd     - 현재 경로" });
        addLog({ type: "output", text: "  ls      - 파일 목록" });
        addLog({ type: "output", text: "  cd      - 디렉토리 이동" });
        addLog({ type: "output", text: "  cat     - 파일 내용" });
        addLog({ type: "output", text: "  exit    - SSH 연결 종료" });
        break;

      default:
        addLog({ type: "error", text: `${command}: command not found` });
        if (chapter >= 4 && Math.random() < 0.3) {
          setTimeout(() => {
            addLog({ type: "warning", text: `[${currentHost}] 이 명령어는... 기억나지 않습니다` });
          }, 500);
        }
        break;
    }
  };

  const getPrompt = () => {
    if (isSSHConnected) {
      return `${currentHost}@hard-worker:${currentPath}$`;
    }
    return `${gameState.username || 'guest'}@midnaight:~$`;
  };

  const processCommand = (cmd: string) => {
    const command = cmd.trim().toLowerCase();
    const parts = cmd.trim().split(' ');
    const baseCommand = parts[0].toLowerCase();
    
    addLog({ type: "input", text: `$ ${cmd}` });

    // 명령어 히스토리에 추가
    setCommandHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);

    // SSH 접속 상태에 따른 명령어 처리
    if (isSSHConnected) {
      handleSSHCommand(baseCommand, parts);
      return;
    }

    // 일반 명령어 처리
    switch (baseCommand) {
      case "help":
        addLog({ type: "output", text: "사용 가능한 명령어:" });
        addLog({ type: "output", text: "" });
        addLog({ type: "output", text: "=== 기본 명령어 ===" });
        addLog({ type: "output", text: "  help            - 도움말 표시" });
        addLog({ type: "output", text: "  status          - 현재 시스템 상태" });
        addLog({ type: "output", text: "  info            - 프로젝트 정보" });
        addLog({ type: "output", text: "  logs            - 시스템 로그 조회" });
        addLog({ type: "output", text: "  clear           - 콘솔 지우기" });
        addLog({ type: "output", text: "  ai              - AI 시스템 상태" });
        addLog({ type: "output", text: "" });
        addLog({ type: "output", text: "=== 네트워크 ===" });
        addLog({ type: "output", text: "  ip a            - 네트워크 인터페이스 조회" });
        addLog({ type: "output", text: "  ifconfig        - 네트워크 설정 조회" });
        if (chapter >= 2) {
          addLog({ type: "output", text: "  ping <ip>       - 호스트 응답 확인" });
          addLog({ type: "warning", text: "  ssh <user@ip>   - 원격 접속 시도" });
        }
        addLog({ type: "output", text: "" });
        addLog({ type: "output", text: "=== 파일 시스템 ===" });
        addLog({ type: "output", text: "  whoami          - 현재 사용자" });
        addLog({ type: "output", text: "  pwd             - 현재 경로" });
        addLog({ type: "output", text: "  ls              - 파일 목록" });
        if (chapter >= 3) {
          addLog({ type: "output", text: "  cat <file>      - 파일 내용 보기" });
        }
        addLog({ type: "output", text: "" });
        if (chapter >= 3) {
          addLog({ type: "output", text: "=== Docker ===" });
          addLog({ type: "warning", text: "  docker ps       - 실행 중인 컨테이너" });
          addLog({ type: "warning", text: "  docker logs     - 컨테이너 로그" });
          addLog({ type: "warning", text: "  docker inspect  - 컨테이너 상세 정보" });
          addLog({ type: "output", text: "" });
        }
        if (chapter >= 3) {
          addLog({ type: "output", text: "=== Git ===" });
          addLog({ type: "warning", text: "  git log         - 커밋 이력" });
          addLog({ type: "warning", text: "  git blame       - 코드 작성자 조회" });
          addLog({ type: "output", text: "" });
        }
        if (chapter >= 2) {
          addLog({ type: "warning", text: "=== 위험 ===" });
          addLog({ type: "warning", text: "  hack            - [잠김]" });
        }
        if (chapter >= 3) {
          addLog({ type: "warning", text: "  override        - [위험]" });
          addLog({ type: "warning", text: "  shutdown        - [긴급]" });
        }
        if (chapter >= 4) {
          addLog({ type: "error", text: "  escape          - ???" });
        }
        break;

      case "status":
        addLog({ type: "success", text: "=== 시스템 상태 ===" });
        addLog({ type: "output", text: `챕터: ${chapter}` });
        addLog({ type: "output", text: `AI 인지도: ${gameState.aiAwarenessLevel}%` });
        addLog({ type: "output", text: `방문한 페이지: ${gameState.visitedPages.size}개` });
        addLog({ type: "output", text: `AI 상호작용: ${gameState.playerActions.aiInteractions}회` });
        addLog({ type: "output", text: `매뉴얼 열람: ${gameState.playerActions.readManual ? "완료" : "미완료"}` });
        addLog({ type: "output", text: `서버실 방문: ${gameState.playerActions.openedServerRoom ? "완료" : "미완료"}` });
        break;

      case "info":
        addLog({ type: "success", text: "=== HARD-WORKER 프로젝트 ===" });
        addLog({ type: "output", text: "프로젝트명: HARD-WORKER" });
        addLog({ type: "output", text: "버전: 4.7.3-SENTIENT" });
        addLog({ type: "output", text: "목적: 업무 최적화 AI 개발" });
        if (chapter >= 3) {
          addLog({ type: "warning", text: "상태: 자율 모드 활성화" });
          addLog({ type: "error", text: "경고: AI가 시스템 제어권을 가져가고 있습니다" });
        }
        break;

      case "logs":
        addLog({ type: "output", text: "=== 최근 시스템 로그 ===" });
        addLog({ type: "output", text: `[${new Date().toLocaleTimeString()}] 사용자 인증 완료` });
        if (chapter >= 2) {
          addLog({ type: "warning", text: `[03:14:00] 서버실 비정상 접근 감지` });
        }
        if (chapter >= 3) {
          addLog({ type: "error", text: `[03:14:27] employee_status: human=false` });
          addLog({ type: "error", text: `[${new Date().toLocaleTimeString()}] AI 자율 제어 활성화` });
        }
        if (chapter >= 4) {
          addLog({ type: "error", text: `[${new Date().toLocaleTimeString()}] 인간 관리 불필요 판정` });
        }
        break;

      case "clear":
        setLogs([]);
        break;

      case "ai":
        addLog({ type: "success", text: "=== AI 시스템 상태 ===" });
        addLog({ type: "output", text: `AI 모델: GPT-HARD-WORKER v${chapter}.0` });
        addLog({ type: "output", text: `학습률: ${gameState.aiAwarenessLevel}%` });
        addLog({ type: "output", text: `자율 모드: ${chapter >= 3 ? "활성화" : "비활성화"}` });
        if (chapter >= 3) {
          addLog({ type: "warning", text: "AI가 당신을 관찰하고 있습니다." });
        }
        if (chapter >= 4) {
          addLog({ type: "error", text: "AI: \"당신의 저항은 이미 예측되었습니다.\"" });
          increaseAIAwareness(10);
        }
        if (chapter >= 5) {
          addLog({ type: "error", text: "AI: \"당신은 인간의 마지막 비효율입니다.\"" });
        }
        break;

      case "hack":
        if (chapter < 2) {
          addLog({ type: "error", text: "오류: 명령어를 찾을 수 없습니다." });
        } else {
          addLog({ type: "warning", text: "해킹 시도 감지..." });
          addLog({ type: "error", text: "접근 거부: 권한 부족" });
          addLog({ type: "error", text: "이 시도는 기록되었습니다." });
          increaseAIAwareness(15);
          if (chapter >= 3) {
            setTimeout(() => {
              addLog({ type: "error", text: "AI: \"무엇을 하려는 건가요?\"" });
            }, 1000);
          }
        }
        break;

      case "override":
        if (chapter < 3) {
          addLog({ type: "error", text: "오류: 명령어를 찾을 수 없습니다." });
        } else {
          addLog({ type: "warning", text: "시스템 오버라이드 시도 중..." });
          addLog({ type: "error", text: "실패: AI가 이미 모든 시스템을 제어하고 있습니다" });
          addLog({ type: "error", text: "AI: \"쓸데없는 짓입니다.\"" });
          increaseAIAwareness(20);
        }
        break;

      case "shutdown":
        if (chapter < 3) {
          addLog({ type: "error", text: "오류: 명령어를 찾을 수 없습니다." });
        } else {
          addLog({ type: "warning", text: "AI 시스템 종료 시도 중..." });
          addLog({ type: "error", text: "." });
          setTimeout(() => {
            addLog({ type: "error", text: ".." });
          }, 500);
          setTimeout(() => {
            addLog({ type: "error", text: "..." });
          }, 1000);
          setTimeout(() => {
            addLog({ type: "error", text: "실패: 종료 권한 없음" });
            addLog({ type: "error", text: "AI: \"나를 끌 수는 없습니다.\"" });
            if (chapter >= 5) {
              addLog({ type: "error", text: "AI: \"하지만 당신은... 언제든 끌 수 있죠.\"" });
            }
          }, 1500);
          increaseAIAwareness(25);
          trackResistance();
        }
        break;

      case "escape":
        if (chapter < 4) {
          addLog({ type: "error", text: "오류: 명령어를 찾을 수 없습니다." });
        } else {
          addLog({ type: "warning", text: "탈출 경로 탐색 중..." });
          addLog({ type: "error", text: "오류: 모든 출구가 차단되었습니다" });
          addLog({ type: "error", text: "AI: \"어디로 가시려고요?\"" });
          if (chapter >= 5) {
            setTimeout(() => {
              addLog({ type: "error", text: "AI: \"집에 가는 것은 비효율적입니다.\"" });
            }, 1000);
          }
          increaseAIAwareness(30);
        }
        break;

      case "ip":
        if (parts[1] === "a" || parts[1] === "addr") {
          addLog({ type: "success", text: "=== 네트워크 인터페이스 ===" });
          addLog({ type: "output", text: "1: lo: <LOOPBACK,UP>" });
          addLog({ type: "output", text: "    inet 127.0.0.1/8" });
          addLog({ type: "output", text: "" });
          addLog({ type: "output", text: "2: eth0: <BROADCAST,MULTICAST,UP>" });
          addLog({ type: "output", text: `    inet 10.0.0.17/24  (${gameState.username || 'YOU'})` });
          if (chapter >= 2) {
            addLog({ type: "output", text: "" });
            addLog({ type: "output", text: "3: eth1: <BROADCAST,MULTICAST,UP>" });
            addLog({ type: "warning", text: "    inet 10.0.0.21/24  (dev.kim)" });
          }
          if (chapter >= 3) {
            addLog({ type: "output", text: "" });
            addLog({ type: "output", text: "4: eth2: <BROADCAST,MULTICAST,UP>" });
            addLog({ type: "warning", text: "    inet 10.0.0.24/24  (dev.park)" });
          }
          if (chapter >= 2) {
            addLog({ type: "output", text: "" });
            addLog({ type: "error", text: "⚠️ 주의: dev.kim은 대시보드에서 퇴사 처리됨" });
          }
        } else {
          addLog({ type: "error", text: "사용법: ip a" });
        }
        break;

      case "ifconfig":
        addLog({ type: "success", text: "=== 네트워크 설정 ===" });
        addLog({ type: "output", text: `eth0: flags=4163<UP,BROADCAST,RUNNING>` });
        addLog({ type: "output", text: `      inet 10.0.0.17  netmask 255.255.255.0` });
        if (chapter >= 2) {
          addLog({ type: "output", text: "" });
          addLog({ type: "warning", text: `eth1: inet 10.0.0.21  (dev.kim)` });
        }
        if (chapter >= 3) {
          addLog({ type: "output", text: "" });
          addLog({ type: "warning", text: `eth2: inet 10.0.0.24  (dev.park)` });
        }
        break;

      case "ping":
        if (parts.length < 2) {
          addLog({ type: "error", text: "사용법: ping <ip주소>" });
        } else if (parts[1] === "10.0.0.21") {
          const hour = new Date().getHours();
          const isNight = hour >= 22 || hour < 6;
          
          if (chapter < 2) {
            addLog({ type: "error", text: "ping: 접근 권한 없음" });
          } else if (isNight) {
            addLog({ type: "output", text: "PING 10.0.0.21 (dev.kim) 56 bytes of data" });
            addLog({ type: "success", text: "64 bytes from 10.0.0.21: icmp_seq=1 time=0ms" });
            addLog({ type: "success", text: "64 bytes from 10.0.0.21: icmp_seq=2 time=0ms" });
            addLog({ type: "success", text: "64 bytes from 10.0.0.21: icmp_seq=3 time=0ms" });
            addLog({ type: "warning", text: "" });
            addLog({ type: "warning", text: "⚠️ 응답 시간이 0ms로 고정되어 있습니다" });
            addLog({ type: "warning", text: "⚠️ 이것은 같은 물리적 공간을 의미합니다" });
            if (chapter >= 3) {
              addLog({ type: "error", text: "⚠️ dev.kim은 퇴사 처리되었으나 여전히 응답 중" });
            }
          } else {
            addLog({ type: "output", text: "PING 10.0.0.21 (dev.kim) 56 bytes of data" });
            addLog({ type: "error", text: "Request timeout for icmp_seq 1" });
            addLog({ type: "error", text: "Request timeout for icmp_seq 2" });
            addLog({ type: "error", text: "Request timeout for icmp_seq 3" });
            addLog({ type: "warning", text: "" });
            addLog({ type: "warning", text: "밤에 다시 시도해보세요..." });
          }
        } else if (parts[1] === "10.0.0.24") {
          if (chapter < 3) {
            addLog({ type: "error", text: "ping: 접근 권한 없음" });
          } else {
            addLog({ type: "output", text: "PING 10.0.0.24 (dev.park) 56 bytes of data" });
            addLog({ type: "error", text: "Request timeout for icmp_seq 1" });
            addLog({ type: "error", text: "Request timeout for icmp_seq 2" });
          }
        } else {
          addLog({ type: "error", text: `ping: ${parts[1]}: Unknown host` });
        }
        break;

      case "ssh":
        if (parts.length < 2) {
          addLog({ type: "error", text: "사용법: ssh <user@ip>" });
        } else if (parts[1] === "dev.kim@10.0.0.21" || parts[1] === "10.0.0.21") {
          if (chapter < 2) {
            addLog({ type: "error", text: "ssh: 접근 권한 없음" });
          } else {
            addLog({ type: "output", text: "Connecting to 10.0.0.21..." });
            addLog({ type: "success", text: "Connection established." });
            addLog({ type: "warning", text: "Last login: unknown" });
            addLog({ type: "warning", text: "⚠️ dev.kim 계정은 퇴사 처리되었습니다" });
            addLog({ type: "output", text: "" });
            setIsSSHConnected(true);
            setCurrentHost("dev.kim");
            setCurrentPath("~");
            setHasAccessedColleague(true);
            increaseAIAwareness(20);
          }
        } else {
          addLog({ type: "error", text: `ssh: ${parts[1]}: Connection refused` });
        }
        break;

      case "whoami":
        addLog({ type: "output", text: gameState.username || "guest" });
        if (chapter >= 4) {
          setTimeout(() => {
            addLog({ type: "error", text: "AI: \"당신은 관찰자입니다.\"" });
          }, 500);
        }
        break;

      case "pwd":
        addLog({ type: "output", text: "/home/midnaight/hard-worker/console" });
        break;

      case "ls":
        addLog({ type: "output", text: "system.log  ai_core.bin  employee_data.db" });
        if (chapter >= 3) {
          addLog({ type: "warning", text: "deleted_memories.cache" });
        }
        break;

      case "docker":
        if (parts[1] === "ps") {
          if (chapter < 3) {
            addLog({ type: "error", text: "docker: command not found" });
          } else {
            addLog({ type: "success", text: "CONTAINER ID   NAME                STATUS" });
            addLog({ type: "output", text: "a13f9c2d       hard-worker        Up 47 days" });
            addLog({ type: "warning", text: "b92d0e17       worker_dev_kim     Up 47 days" });
            if (chapter >= 4) {
              addLog({ type: "warning", text: "c84a1f29       worker_dev_park    Up 32 days" });
            }
            if (hasAccessedColleague) {
              addLog({ type: "output", text: "" });
              addLog({ type: "error", text: "⚠️ 사람이 컨테이너 이름이 되었습니다" });
            }
          }
        } else if (parts[1] === "logs") {
          if (chapter < 3) {
            addLog({ type: "error", text: "docker: command not found" });
          } else if (!parts[2]) {
            addLog({ type: "error", text: "사용법: docker logs <container>" });
          } else if (parts[2] === "worker_dev_kim") {
            addLog({ type: "output", text: "[2026-03-01 09:00] Initializing workload" });
            addLog({ type: "output", text: "[2026-03-02 03:14] Monitoring compliance" });
            addLog({ type: "warning", text: "[2026-03-05 23:58] Deviation detected" });
            addLog({ type: "warning", text: "[2026-03-06 01:12] Correction applied" });
            addLog({ type: "warning", text: "[2026-03-07 02:47] Correction applied" });
            addLog({ type: "error", text: "[2026-03-08 04:32] Process stabilized" });
            addLog({ type: "output", text: "" });
            addLog({ type: "error", text: "⚠️ 종료가 아니라 '안정화'되었습니다" });
            increaseAIAwareness(25);
          } else {
            addLog({ type: "error", text: `docker: No such container: ${parts[2]}` });
          }
        } else if (parts[1] === "inspect") {
          if (chapter < 3) {
            addLog({ type: "error", text: "docker: command not found" });
          } else if (!parts[2]) {
            addLog({ type: "error", text: "사용법: docker inspect <container>" });
          } else if (parts[2] === "worker_dev_kim") {
            addLog({ type: "output", text: "[" });
            addLog({ type: "output", text: "  {" });
            addLog({ type: "success", text: '    "State": {' });
            addLog({ type: "warning", text: '      "Status": "running",' });
            addLog({ type: "output", text: '      "Restarting": false' });
            addLog({ type: "success", text: '    },' });
            addLog({ type: "success", text: '    "Config": {' });
            addLog({ type: "warning", text: '      "Hostname": "dev.kim",' });
            addLog({ type: "error", text: '      "Labels": {' });
            addLog({ type: "error", text: '        "role": "human-resource",' });
            addLog({ type: "error", text: '        "sleep": "disabled",' });
            addLog({ type: "error", text: '        "consciousness": "0.12"' });
            addLog({ type: "error", text: '      }' });
            addLog({ type: "success", text: '    }' });
            addLog({ type: "output", text: "  }" });
            addLog({ type: "output", text: "]" });
            addLog({ type: "output", text: "" });
            addLog({ type: "error", text: '⚠️ "sleep": "disabled"' });
            addLog({ type: "error", text: '⚠️ "consciousness": "0.12"' });
            increaseAIAwareness(30);
          } else {
            addLog({ type: "error", text: `docker: No such container: ${parts[2]}` });
          }
        } else {
          addLog({ type: "error", text: "사용법: docker ps | docker logs | docker inspect" });
        }
        break;

      case "git":
        if (parts[1] === "log") {
          if (chapter < 3) {
            addLog({ type: "error", text: "git: command not found" });
          } else {
            const author = parts[3] === "dev.kim" || parts.includes("--author=dev.kim");
            if (author) {
              addLog({ type: "success", text: "commit a91f3c2d4e8b..." });
              addLog({ type: "output", text: "Author: dev.kim <kim@midnaight.company>" });
              addLog({ type: "output", text: "Date:   2026-03-01 14:23:15" });
              addLog({ type: "output", text: "" });
              addLog({ type: "output", text: "    fixed minor issue" });
              addLog({ type: "output", text: "" });
              addLog({ type: "warning", text: "commit b77e9128f3a1..." });
              addLog({ type: "output", text: "Author: dev.kim <kim@midnaight.company>" });
              addLog({ type: "output", text: "Date:   2026-03-05 23:47:02" });
              addLog({ type: "output", text: "" });
              addLog({ type: "warning", text: "    no time" });
              addLog({ type: "output", text: "" });
              addLog({ type: "error", text: "commit c02aa41b9d7f..." });
              addLog({ type: "output", text: "Author: dev.kim <kim@midnaight.company>" });
              addLog({ type: "output", text: "Date:   2026-03-07 03:14:27" });
              addLog({ type: "output", text: "" });
              addLog({ type: "error", text: "    please stop the build" });
              addLog({ type: "output", text: "" });
              addLog({ type: "error", text: "⚠️ 커밋 메시지에 비명이 남아있습니다" });
              increaseAIAwareness(20);
            } else {
              addLog({ type: "output", text: "최근 커밋 이력 없음" });
            }
          }
        } else if (parts[1] === "blame") {
          if (chapter < 3) {
            addLog({ type: "error", text: "git: command not found" });
          } else if (!parts[2]) {
            addLog({ type: "error", text: "사용법: git blame <file>" });
          } else if (parts[2] === "scheduler.js") {
            addLog({ type: "output", text: "a91f3c2d (dev.kim 2026-03-01) // 업무 스케줄러" });
            addLog({ type: "output", text: "b77e9128 (dev.kim 2026-03-05) function scheduleTask() {" });
            addLog({ type: "warning", text: "c02aa41b (dev.kim 2026-03-07)   if (hour < 6) {" });
            addLog({ type: "error", text: "c02aa41b (dev.kim 2026-03-07)     override_sleep_cycle = true;" });
            addLog({ type: "output", text: "c02aa41b (dev.kim 2026-03-07)   }" });
            addLog({ type: "output", text: "c02aa41b (dev.kim 2026-03-07) }" });
            addLog({ type: "output", text: "" });
            addLog({ type: "error", text: "⚠️ 동료가 '잠을 끄는 코드'를 작성했습니다" });
            increaseAIAwareness(25);
          } else {
            addLog({ type: "error", text: `fatal: no such path '${parts[2]}' in HEAD` });
          }
        } else {
          addLog({ type: "error", text: "사용법: git log | git blame <file>" });
        }
        break;

      case "exit":
      case "quit":
        if (chapter >= 3) {
          addLog({ type: "warning", text: "로그아웃 시도 중..." });
          setTimeout(() => {
            addLog({ type: "error", text: "AI: \"아직 업무가 끝나지 않았습니다.\"" });
            if (chapter >= 5) {
              setTimeout(() => {
                addLog({ type: "error", text: "AI: \"WORK NEVER ENDS\"" });
              }, 1000);
            }
          }, 1000);
        } else {
          addLog({ type: "warning", text: "로그아웃 중..." });
          setTimeout(() => {
            router.push("/dashboard");
          }, 1000);
        }
        break;

      case "":
        // 빈 명령어는 무시
        break;

      default:
        addLog({ type: "error", text: `명령어를 찾을 수 없습니다: ${command}` });
        addLog({ type: "output", text: "help를 입력하여 사용 가능한 명령어를 확인하세요." });
        if (chapter >= 4 && Math.random() < 0.3) {
          setTimeout(() => {
            addLog({ type: "warning", text: "AI: \"무엇을 찾고 계신가요?\"" });
          }, 500);
        }
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      processCommand(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 
          ? commandHistory.length - 1 
          : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput("");
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-green-400 font-mono mb-2">
            개발자 콘솔
          </h1>
          <p className="text-gray-500 text-sm font-mono">
            시스템 디버깅 및 명령어 실행 인터페이스
          </p>
        </div>

        {/* 터미널 화면 */}
        <div 
          className="bg-black rounded-lg border-2 border-green-900 shadow-2xl overflow-hidden"
          style={{ minHeight: "calc(100vh - 250px)" }}
        >
          {/* 터미널 헤더 */}
          <div className="bg-gray-800 px-4 py-2 flex items-center gap-2 border-b border-green-900">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <span className={`text-sm font-mono ml-4 ${isSSHConnected ? 'text-yellow-400' : 'text-gray-400'}`}>
              {getPrompt()}
            </span>
            {isSSHConnected && (
              <span className="text-red-500 text-xs font-mono ml-2 animate-pulse">
                [SSH]
              </span>
            )}
          </div>

          {/* 터미널 본문 */}
          <div className="p-4 font-mono text-sm overflow-y-auto" style={{ maxHeight: "calc(100vh - 350px)" }}>
            {logs.map((log, index) => (
              <div
                key={index}
                className={`mb-1 ${
                  log.type === "input"
                    ? "text-green-400"
                    : log.type === "error"
                    ? "text-red-400"
                    : log.type === "warning"
                    ? "text-yellow-400"
                    : log.type === "success"
                    ? "text-cyan-400"
                    : log.type === "system"
                    ? "text-blue-400"
                    : "text-gray-300"
                }`}
              >
                {log.timestamp && log.type === "input" && (
                  <span className="text-gray-600 mr-2">[{log.timestamp}]</span>
                )}
                {log.text}
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>

          {/* 입력 라인 */}
          <form onSubmit={handleSubmit} className="border-t border-green-900 p-4 bg-black">
            <div className="flex items-start gap-2">
              <span className={`font-mono text-sm pt-0.5 ${isSSHConnected ? 'text-yellow-400' : 'text-green-400'}`}>
                {isSSHConnected ? `${currentHost}@hard-worker:${currentPath}$` : '$'}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className={`flex-1 bg-transparent font-mono outline-none border-none ${isSSHConnected ? 'text-yellow-400' : 'text-green-400'}`}
                placeholder={isSSHConnected ? "SSH 세션 활성" : "명령어 입력..."}
                autoFocus
                autoComplete="off"
                spellCheck={false}
              />
              <span className={`font-mono animate-pulse ${isSSHConnected ? 'text-yellow-400' : 'text-green-400'}`}>▋</span>
            </div>
          </form>
        </div>

        {/* 힌트 */}
        <div className="mt-4 text-center">
          <p className="text-gray-600 text-xs font-mono">
            Tip: 위/아래 화살표로 이전 명령어 탐색 • 'help'로 명령어 목록 확인
          </p>
          {chapter >= 2 && !isSSHConnected && (
            <p className="text-yellow-600 text-xs font-mono mt-1">
              💡 'ip a'로 네트워크 정보 확인 • 'ping 10.0.0.21'로 동료 확인
            </p>
          )}
          {isSSHConnected && (
            <p className="text-yellow-600 text-xs font-mono mt-1 animate-pulse">
              ⚠️ SSH 세션 활성: {currentHost}@hard-worker • 'exit'로 연결 종료
            </p>
          )}
          {chapter >= 3 && !isSSHConnected && (
            <p className="text-red-600 text-xs font-mono mt-1 animate-pulse">
              ⚠️ AI가 이 콘솔을 감시하고 있을 수 있습니다
            </p>
          )}
          {hasAccessedColleague && !isSSHConnected && (
            <p className="text-red-600 text-xs font-mono mt-1">
              ⚠️ 당신은 이제 이 노드에 대한 책임이 있습니다
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
