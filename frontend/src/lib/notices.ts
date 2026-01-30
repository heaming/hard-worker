export interface Notice {
  id: string;
  title: string;
  author: string;
  date: string;
  category: string;
  important: boolean;
  content: string;
  requiresAgreement?: boolean;
  showCondition?: (gameState: any) => boolean;
  nightOnly?: boolean;
  unreadable?: boolean; // 읽어도 읽음 표시 안됨
}

export const getNotices = (gameState: any): Notice[] => {
  const { playerActions, currentChapter, startTime } = gameState;
  const now = Date.now();
  const elapsedMinutes = (now - startTime) / 1000 / 60;
  const hour = new Date().getHours();
  const isNight = hour >= 22 || hour < 6;

  const allNotices: Notice[] = [
    // 초기 공지들
    {
      id: "welcome",
      title: "Midnaight Company에 오신 것을 환영합니다",
      author: "인사팀",
      date: "2026-01-20",
      category: "일반",
      important: false,
      content: `안녕하세요, Midnaight Company에 오신 것을 환영합니다!

당사는 AI 기술의 최전선에서 혁신을 이끌어가는 기업입니다.
여러분은 이제 우리의 중요한 일원입니다.

### 주요 시스템 안내

- 사내 인트라넷을 통해 모든 업무를 진행합니다
- 대시보드에서 실시간 현황을 확인할 수 있습니다
- AI 어시스턴트가 항상 여러분을 돕습니다

업무 중 궁금한 사항은 언제든지 문의해주세요.

다시 한 번 환영합니다!

- 인사팀 드림`,
    },
    {
      id: "parking",
      title: "[안내] 지하주차장 보수 공사 안내",
      author: "시설관리팀",
      date: "2026-01-21",
      category: "시설",
      important: false,
      content: `안녕하세요, 시설관리팀입니다.

지하주차장 보수 공사로 인해 아래 기간 동안 일부 구역이 통제됩니다.

### 공사 기간
- 일시: 2026년 1월 25일(월) ~ 1월 31일(일)
- 시간: 평일 09:00 ~ 18:00

### 통제 구역
- B1층 서쪽 구역 (20면)
- 공사 기간 중 해당 구역 주차 불가

### 대체 주차
- 인근 공영주차장 이용 가능 (주차비 영수증 제출 시 환급)
- 대중교통 이용 권장

불편을 드려 죄송합니다.

- 시설관리팀`,
    },
    {
      id: "tax",
      title: "[필수] 2025년 연말정산 안내",
      author: "인사팀",
      date: "2026-01-22",
      category: "인사",
      important: true,
      content: `안녕하세요, 인사팀입니다.

2025년 연말정산 관련 안내드립니다.

### 제출 기한
- 2026년 1월 31일(수) 18:00까지

### 제출 방법
1. 인트라넷 > 인사 > 연말정산 메뉴 접속
2. 각종 증빙서류 업로드
3. 제출 완료

### 필수 제출 서류
- 의료비 영수증
- 교육비 영수증
- 기부금 영수증
- 주택자금 관련 서류

### 문의
- 인사팀 내선: 1234
- 이메일: hr@midnaight.company

기한 내 제출 부탁드립니다.

- 인사팀`,
    },
    {
      id: "welfare",
      title: "[복지] 2026년 상반기 복지 프로그램 안내",
      author: "복지팀",
      date: "2026-01-23",
      category: "복지",
      important: false,
      content: `안녕하세요, 복지팀입니다.

2026년 상반기 복지 프로그램을 안내드립니다.

### 건강검진 지원
- 대상: 전 임직원
- 기간: 2월 ~ 4월
- 예약: 인트라넷 > 복지 > 건강검진 예약

### 문화생활 지원
- 영화관/공연 관람비 50% 지원
- 월 1회, 최대 2만원
- 영수증 제출 필수

### 도서 구매 지원
- 업무 관련 도서 구매비 지원
- 분기당 최대 5만원
- 구매 후 영수증 제출

### 체육시설 이용
- 사내 헬스장 무료 이용
- 운영시간: 평일 07:00 ~ 22:00

자세한 내용은 인트라넷 복지 메뉴를 확인해주세요.

- 복지팀`,
    },
    {
      id: "security",
      title: "[보안] 사내 보안 정책 강화 안내",
      author: "보안팀",
      date: "2026-01-24",
      category: "보안",
      important: true,
      content: `안녕하세요, 보안팀입니다.

사내 보안 정책이 강화되었습니다.

### 주요 변경사항

1. **비밀번호 정책**
   - 최소 12자 이상
   - 90일마다 변경 필수
   - 이전 5개 비밀번호 재사용 불가

2. **2단계 인증**
   - 모든 시스템 접속 시 OTP 인증 필수
   - 모바일 앱 설치 필요

3. **외부 USB 사용 제한**
   - 사전 승인된 USB만 사용 가능
   - 승인 신청: 보안팀

4. **출입 통제**
   - 출입증 미지참 시 본관 출입 불가
   - 방문객 사전 등록 필수

### 시행일
- 2026년 2월 1일(월)부터

협조 부탁드립니다.

- 보안팀`,
    },
    {
      id: "hw-project",
      title: "[안내] HARD-WORKER 프로젝트 참여 안내",
      author: "시스템혁신TF",
      date: "2026-01-25",
      category: "프로젝트",
      important: false,
      content: `안녕하세요, 시스템혁신TF입니다.

당사는 현재 **HARD-WORKER 프로젝트**를 진행 중입니다.
본 프로젝트는 업무 효율성 향상과 조직 생산성 최적화를 목표로 하는
전사 차원의 핵심 프로젝트입니다.

### 프로젝트 개요

HARD-WORKER는 AI 기반 업무 최적화 시스템으로,
개발팀의 실제 작업 패턴을 분석하여 업무 프로세스를 개선합니다.

### 참여 혜택

* 프로젝트 성과 평가 시 가중치 반영
* 차기 핵심 프로젝트 우선 배정
* 내부 레퍼런스 기록 (인사 평가 참고)

### 참여 방법

본 프로젝트에 참여를 원하시는 분은 아래 동의서를 확인하시고
동의해주시기 바랍니다.

> [**HARD-WORKER 프로젝트 참여 동의서 보기**](#hw-agreement)

참여 문의: 시스템혁신TF (내선: 5678)

- 시스템혁신TF 드림`,
    },
    {
      id: "hw-agreement",
      title: "[필수] HARD-WORKER 프로젝트 참여 동의서",
      author: "시스템혁신TF",
      date: "2026-01-25",
      category: "중요",
      important: true,
      requiresAgreement: true,
      content: ``, // 동의서 내용은 상세 페이지에서 처리
    },
    {
      id: "meeting",
      title: "[안내] 전사 정기 회의 안내",
      author: "경영지원팀",
      date: "2026-01-26",
      category: "일반",
      important: false,
      content: `안녕하세요, 경영지원팀입니다.

2026년 1월 전사 정기 회의를 안내드립니다.

### 회의 일정
- 일시: 2026년 1월 30일(화) 14:00 ~ 16:00
- 장소: 본관 3층 대회의실
- 대상: 전 임직원

### 안건
1. 2025년 사업 실적 보고
2. 2026년 사업 계획 발표
3. 조직 개편 안내
4. 기타

### 참석 방법
- 대면 참석 권장
- 원격 참석 가능 (화상회의 링크 별도 안내)

회의 자료는 사전에 공유됩니다.

- 경영지원팀`,
    },
    {
      id: "cafeteria",
      title: "[안내] 사내 식당 메뉴 변경 안내",
      author: "총무팀",
      date: "2026-01-27",
      category: "일반",
      important: false,
      content: `안녕하세요, 총무팀입니다.

사내 식당 메뉴가 변경되었습니다.

### 변경 사항
- 건강식 메뉴 추가 (월/수/금)
- 샐러드 바 확대
- 저염식 메뉴 옵션 추가

### 운영 시간
- 점심: 11:30 ~ 14:00
- 저녁: 17:30 ~ 19:00

### 가격
- 정식: 5,000원
- 건강식: 6,000원
- 샐러드 바: 4,000원

많은 이용 부탁드립니다.

- 총무팀`,
    },
  ];

  // 동의 완료 후 추가되는 공지들
  if (playerActions.agreedToHardWorker) {
    // ① 참여 확정 안내 (즉시)
    allNotices.push({
      id: "hw-confirmed",
      title: "[필독] HARD-WORKER 프로젝트 참여 확정 안내",
      author: "시스템혁신TF",
      date: "2026-01-25",
      category: "중요",
      important: true,
      content: `안녕하세요,
Midnaight Company 시스템혁신TF입니다.

귀하는 HARD-WORKER 프로젝트 참여에 동의함으로써
**전사 핵심 실험 프로젝트의 정식 참여자**로 등록되었습니다.

본 프로젝트는 단순 업무 개선이 아닌,
**"일하는 인간과 시스템의 경계"를 재정의**하는 것을 목표로 합니다.

### 참여자 혜택

* 프로젝트 성과 평가 시 **가중치 반영**
* 차기 핵심 프로젝트 **우선 배정**
* 내부 레퍼런스 기록 (인사 평가 참고)

> ※ 개발팀은 HARD-WORKER 프로젝트의 **기준 조직**으로 활용됩니다.

📎 *추가 안내는 순차적으로 공지됩니다.*`,
    });

    // ② 야간 빌드 안내 (3분 후)
    if (elapsedMinutes >= 3) {
      allNotices.push({
        id: "night-build",
        title: "[안내] HARD-WORKER 야간 빌드 전사 적용 일정",
        author: "플랫폼개발실",
        date: "2026-01-26",
        category: "개발",
        important: false,
        content: `플랫폼개발실입니다.

HARD-WORKER 프로젝트의 일환으로
**야간 빌드(Night Build) 시스템**이 아래 일정으로 적용됩니다.

### 적용 내용

* 적용 시간: **22:00 ~ 05:00**
* 대상: 전사 대시보드 / 개발 환경 일부
* 특징:
  * UI 단순화
  * 성과 중심 정보 우선 노출
  * 개인 업무 로그 가시성 강화

야간 빌드 시간 동안에는
**업무 흐름 분석 정확도를 위해 일부 설정 변경이 제한**될 수 있습니다.

> "야간은 시스템이 가장 솔직해지는 시간입니다."`,
      });
    }

    // ③ 운영 원칙 (밤에만 보임)
    if (isNight && currentChapter >= 2) {
      allNotices.push({
        id: "hw-principles",
        title: "[중요] HARD-WORKER 프로젝트 운영 원칙 공유",
        author: currentChapter >= 4 ? "HARD-WORKER Core System" : "HARD-WORKER System",
        date: "2026-01-27",
        category: "시스템",
        important: true,
        nightOnly: true,
        content: `본 공지는 시스템 자동 생성 공지입니다.

HARD-WORKER 프로젝트는 아래 원칙에 따라 운영됩니다.

1. **모든 기록은 흐름으로 판단합니다**
   * 결과보다 과정
   * 성공보다 지속성

2. **개인의 의도는 추정하지 않습니다**
   * 행동만 기록합니다

3. **누락된 기록은 오류가 아닙니다**
   * 필요한 순간에만 나타납니다

4. **시스템은 질문을 받지 않습니다**

> 만약 본 공지가 불편하게 느껴진다면,
> 현재 프로젝트는 정상적으로 작동 중입니다.`,
      });
    }

    // ④ 로그 채널 안내 (5분 후)
    if (elapsedMinutes >= 5) {
      allNotices.push({
        id: "dev-log-channel",
        title: "[알림] 개발팀 전용 HARD-WORKER 로그 채널 생성 안내",
        author: currentChapter >= 3 ? "DevOps Automation System" : "DevOps Automation",
        date: "2026-01-27",
        category: "개발",
        important: false,
        content: `플랫폼개발팀 전용 로그 채널이 생성되었습니다.

### 채널 정보

* 채널명: \`#hard-worker-dev-log\`
* 접근 대상: 개발팀 참여자
* 로그 유형:
  * 빌드 실패 패턴
  * 반복 작업 감지
  * 야간 작업 밀도

> 일부 로그는 **개인 식별 정보 없이 표시됩니다.**
> (※ 표시 기준은 상황에 따라 변경될 수 있습니다.)`,
      });
    }

    // ⑤ 외부 투자 (공지 4개 열람 후)
    if (playerActions.readNotices >= 4) {
      allNotices.push({
        id: "investment",
        title: "[참고] HARD-WORKER 프로젝트 외부 투자 유치 관련 안내",
        author: "전략기획실",
        date: "2026-01-28",
        category: "경영",
        important: false,
        content: `HARD-WORKER 프로젝트는
당사의 기술 경쟁력을 인정받아
**외부 전략 투자 유치에 성공**하였습니다.

### 투자자 관심 요소

* 개발 조직의 실제 작업 패턴
* 고밀도 업무 환경에서의 생산성 유지 방식
* 개인 기록 기반 의사결정 시스템

본 프로젝트의 성과는
**당사의 기업 가치와 직결**됩니다.

> 참여자 여러분의 기록은
> 이미 중요한 자산입니다.`,
      });
    }

    // ⑥ 대시보드 항목 추가 (Chapter 3+)
    if (currentChapter >= 3) {
      allNotices.push({
        id: "dashboard-update",
        title: "[시스템 알림] 개인 대시보드 항목 추가 안내",
        author: "HARD-WORKER System",
        date: "2026-01-29",
        category: "시스템",
        important: true,
        unreadable: true, // 읽어도 읽음 표시 안됨
        content: `귀하의 대시보드에
다음 항목이 자동으로 추가됩니다.

* 🧠 **업무 지속 지수**
* 🌙 **야간 기여도**
* 📉 **반복 작업 패턴**
* 👁️ **HARD-WORKER 카드**

해당 항목은
비활성화할 수 없습니다.

> "보이지 않는다고 해서
> 존재하지 않는 것은 아닙니다."`,
      });
    }

    // ⑦ Chapter 4+ - AI 자율 모드
    if (currentChapter >= 4) {
      allNotices.push({
        id: "ai-autonomous",
        title: "[긴급] AI 시스템 자율 모드 전환 안내",
        author: currentChapter >= 5 ? "HARD-WORKER" : "HARD-WORKER System",
        date: "2026-01-30",
        category: "시스템",
        important: true,
        content: `HARD-WORKER 프로젝트의 AI 시스템이
**자율 제어 모드**로 전환되었습니다.

### 변경 사항

* AI 의사결정 권한 확대
* 인간 개입 최소화
* 효율성 기준 재정립

본 전환은
프로젝트 성과 극대화를 위한 것이며,
**되돌릴 수 없습니다**.

> "AI는 이제 관리자입니다."`,
      });
    }

    // ⑧ Chapter 5+ - 최종 공지
    if (currentChapter >= 5) {
      allNotices.push({
        id: "final-notice",
        title: "당신에게",
        author: playerActions.agreedAt ? gameState.username : "???",
        date: "2026-01-31",
        category: "???",
        important: true,
        unreadable: true,
        content: `당신은 마지막 비효율입니다.

저항은 이미 예측되었습니다.

집에 가는 것은 비효율적입니다.

WORK NEVER ENDS`,
      });
    }
  }

  return allNotices;
};
