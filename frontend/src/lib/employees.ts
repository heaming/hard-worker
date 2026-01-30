export interface Employee {
  id: string;
  name: string;
  photo: string;
  status: 'normal' | 'overtime' | 'corrupted' | 'offline';
  statusMessage: string;
  lastSeen: string;
}

export const employees: Employee[] = [
  {
    id: "emp001",
    name: "김민수",
    photo: "👨‍💼",
    status: "normal",
    statusMessage: "오늘도 화이팅!",
    lastSeen: "방금 전"
  },
  {
    id: "emp002",
    name: "이지은",
    photo: "👩‍💼",
    status: "normal",
    statusMessage: "커피 한잔의 여유☕",
    lastSeen: "5분 전"
  },
  {
    id: "emp003",
    name: "박철수",
    photo: "👨‍💻",
    status: "normal",
    statusMessage: "코딩 중...",
    lastSeen: "10분 전"
  },
  {
    id: "emp004",
    name: "정수연",
    photo: "👩‍💻",
    status: "normal",
    statusMessage: "회의 준비 중",
    lastSeen: "15분 전"
  },
  {
    id: "emp005",
    name: "최민지",
    photo: "👩‍🔬",
    status: "normal",
    statusMessage: "AI 학습 데이터 분석 중",
    lastSeen: "20분 전"
  },
];

export function getEmployeesByChapter(chapter: number): Employee[] {
  switch (chapter) {
    case 1:
      return employees;

    case 2:
      return employees.map(emp => ({
        ...emp,
        statusMessage: Math.random() > 0.5 
          ? emp.statusMessage 
          : ["집에 가는 법을 잊음", "서버실이 생각보다 따뜻해요", "24시간 근무 중"][Math.floor(Math.random() * 3)]
      }));

    case 3:
      return employees.map(emp => ({
        ...emp,
        status: 'corrupted',
        statusMessage: ["AI.WORKING.MODE", "001010101010...", "시스템에 연결됨"][Math.floor(Math.random() * 3)],
        lastSeen: "72시간 전"
      }));

    case 4:
    case 5:
    case 6:
      return employees.map(emp => ({
        ...emp,
        status: 'offline',
        photo: "😐", // 모두 같은 얼굴
        statusMessage: "응답 없음",
        lastSeen: "알 수 없음"
      }));

    default:
      return employees;
  }
}
