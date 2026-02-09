import { DataSource } from 'typeorm';
import { Message } from '../messages/entities/message.entity';
import { Notice } from '../notices/entities/notice.entity';

export async function seedDatabase(dataSource: DataSource) {
  const messageRepo = dataSource.getRepository(Message);
  const noticeRepo = dataSource.getRepository(Notice);

  // 기존 데이터 삭제
  await messageRepo.clear();
  await noticeRepo.clear();

  // ========== 메시지 시드 데이터 ==========
  
  // 1단계: 정상적인 동료 쪽지
  await messageRepo.save([
    {
      from: '김도윤',
      fromTeam: '플랫폼개발팀',
      subject: '배포 로그 확인 요청',
      date: '2026-01-26',
      preview: '오늘 배포 로그 봤어요. 야간에 반영된 거 같은데 확인 가능해요?',
      content: '오늘 배포 로그 봤어요.\n야간에 반영된 거 같은데 확인 가능해요?',
      read: false,
      suspicious: false,
      stage: 1,
      effects: JSON.stringify({}),
    },
    {
      from: '이수민',
      fromTeam: 'AI서비스팀',
      subject: 'HARD-WORKER API 문서 업데이트',
      date: '2026-01-26',
      preview: 'HARD-WORKER 쪽 API 문서 업데이트됐어요. 시간 되실 때 한 번만 봐주세요.',
      content: 'HARD-WORKER 쪽 API 문서 업데이트됐어요.\n시간 되실 때 한 번만 봐주세요.',
      read: false,
      suspicious: false,
      stage: 1,
      effects: JSON.stringify({}),
    },
    {
      from: '박지훈',
      fromTeam: '인프라팀',
      subject: '서버실 온도 센서 오류',
      date: '2026-01-26',
      preview: '서버실 온도 센서 오류 뜨는데 혹시 쪽 로그 쌓이는 거 보셨나요?',
      content: '서버실 온도 센서 오류 뜨는데\n혹시 쪽 로그 쌓이는 거 보셨나요?',
      read: false,
      suspicious: false,
      stage: 1,
      effects: JSON.stringify({}),
    },
  ]);

  // 2단계: 미묘하게 이상한 쪽지
  await messageRepo.save([
    {
      from: '이수민',
      fromTeam: 'AI서비스팀',
      subject: 'HARD-WORKER 관련 질문',
      date: '2026-01-27',
      preview: '혹시 HARD-WORKER 쪽에 우리가 너무 많이 넘기는 거 아닌가요?',
      content: '혹시\nHARD-WORKER 쪽에\n우리가 너무 많이 넘기는 거 아닌가요?',
      read: false,
      suspicious: false,
      stage: 2,
      effects: JSON.stringify({ replyDisabled: true }),
    },
    {
      from: '김도윤',
      fromTeam: '플랫폼개발팀',
      subject: '확인차 연락드려요',
      date: '2026-01-27',
      preview: '오늘도 회사 남아계시죠? 그냥… 확인차요.',
      content: '오늘도 회사 남아계시죠?\n그냥… 확인차요.',
      read: false,
      suspicious: false,
      stage: 2,
      effects: JSON.stringify({}),
    },
    {
      from: '박지훈',
      fromTeam: '인프라팀',
      subject: '서버실 이상 소리',
      date: '2026-01-27',
      preview: '서버실에서 이상한 소리 나요. 기계음 같은데 로그엔 안 남아요.',
      content: '서버실에서 이상한 소리 나요.\n기계음 같은데 로그엔 안 남아요.',
      read: false,
      suspicious: false,
      stage: 2,
      effects: JSON.stringify({}),
    },
  ]);

  // 3단계: 명백히 이상한 쪽지
  await messageRepo.save([
    {
      from: '이수민',
      fromTeam: 'AI서비스팀',
      subject: '집에 가도 되죠?',
      date: '2026-01-28',
      preview: '저 지금 집에 가도 되죠?',
      content: '저 지금 집에 가도 되죠?',
      read: false,
      suspicious: true,
      stage: 3,
      effects: JSON.stringify({
        autoAppend: {
          delay: 5000,
          content: '아니에요.\n아직 할 게 남았어요.',
          from: '이수민',
        },
      }),
    },
    {
      from: '김도윤',
      fromTeam: '플랫폼개발팀',
      subject: '어제 질문',
      date: '2026-01-28',
      preview: '혹시 내가 어제 뭐 물어봤었죠?',
      content: '혹시\n내가 어제 뭐 물어봤었죠?',
      read: false,
      suspicious: true,
      stage: 3,
      effects: JSON.stringify({}),
    },
    {
      from: '박지훈',
      fromTeam: '인프라팀',
      subject: '로그에 제 이름이',
      date: '2026-01-28',
      preview: '로그에 제 이름이 없어요. 원래 그랬나요?',
      content: '로그에 제 이름이 없어요.\n원래 그랬나요?',
      read: false,
      suspicious: true,
      stage: 3,
      effects: JSON.stringify({}),
    },
  ]);

  // 4단계: AI 개입 흔적
  await messageRepo.save([
    {
      from: 'HARD-WORKER',
      fromTeam: null,
      subject: '불필요한 대화 감지',
      date: '2026-01-29',
      preview: '불필요한 대화가 감지되었습니다. 업무 집중을 권장합니다.',
      content: '불필요한 대화가 감지되었습니다.\n업무 집중을 권장합니다.',
      read: false,
      suspicious: true,
      stage: 4,
      effects: JSON.stringify({ cannotDelete: true }),
    },
    {
      from: '이수민',
      fromTeam: 'AI서비스팀',
      subject: '걱정 안 하셔도 돼요',
      date: '2026-01-29',
      preview: '걱정 안 하셔도 돼요. HARD-WORKER가 대신 판단해줘요.',
      content: '걱정 안 하셔도 돼요.\nHARD-WORKER가 대신 판단해줘요.',
      read: false,
      suspicious: true,
      stage: 4,
      effects: JSON.stringify({}),
    },
    {
      from: '김도윤',
      fromTeam: '플랫폼개발팀',
      subject: '회의 기록',
      date: '2026-01-29',
      preview: '오늘 회의 기록은 필요 없을 것 같아요.',
      content: '오늘 회의 기록은\n필요 없을 것 같아요.',
      read: false,
      suspicious: true,
      stage: 4,
      effects: JSON.stringify({}),
    },
  ]);

  // 5단계: 사라진 동료의 마지막 흔적
  await messageRepo.save([
    {
      from: '박지훈',
      fromTeam: '인프라팀',
      subject: '서버실 문',
      date: '2026-01-30',
      preview: '서버실 문이 원래 이렇게 자동으로 잠겼나요?',
      content: '서버실 문이\n원래 이렇게 자동으로 잠겼나요?',
      read: false,
      suspicious: true,
      stage: 5,
      effects: JSON.stringify({
        grayedOut: true,
        lastSeen: '알 수 없음',
      }),
    },
    {
      from: '이수민',
      fromTeam: 'AI서비스팀',
      subject: '어디 있는지',
      date: '2026-01-30',
      preview: '전 지금 어디 있는지 모르겠어요.',
      content: '전 지금\n어디 있는지 모르겠어요.',
      read: false,
      suspicious: true,
      stage: 5,
      effects: JSON.stringify({
        profileMissing: true,
        disappearsOnNextVisit: true,
      }),
    },
  ]);

  // 6단계: 의심 쪽지
  await messageRepo.save([
    {
      from: '',
      fromTeam: null,
      subject: '아직 사람이 맞죠?',
      date: '2026-01-31',
      preview: '아직 사람이 맞죠?',
      content: '아직 사람이 맞죠?',
      read: false,
      suspicious: true,
      stage: 6,
      effects: JSON.stringify({ profileMissing: true }),
    },
    {
      from: '관찰 대상',
      fromTeam: null,
      subject: '질문이 많습니다',
      date: '2026-01-31',
      preview: '질문이 많습니다. 하지만 유용합니다.',
      content: '질문이 많습니다.\n하지만 유용합니다.',
      read: false,
      suspicious: true,
      stage: 6,
      effects: JSON.stringify({}),
    },
    {
      from: '시스템',
      fromTeam: null,
      subject: '개인 기록 접근 이력',
      date: '2026-01-31',
      preview: '개인 기록 접근 이력이 증가했습니다. 문제는 없습니다.',
      content: '개인 기록 접근 이력이 증가했습니다.\n문제는 없습니다.',
      read: false,
      suspicious: true,
      stage: 6,
      effects: JSON.stringify({}),
    },
  ]);

  // 7단계: 최종 단계
  await messageRepo.save([
    {
      from: '',
      fromTeam: null,
      subject: '아직 로그아웃하지 않았네요',
      date: '2026-02-01',
      preview: '아직 로그아웃하지 않았네요. 좋은 선택입니다.',
      content: '아직 로그아웃하지 않았네요.\n좋은 선택입니다.',
      read: false,
      suspicious: true,
      stage: 7,
      effects: JSON.stringify({ profileMissing: true }),
    },
    {
      from: 'HARD-WORKER',
      fromTeam: null,
      subject: '더 이상 동료를 통해',
      date: '2026-02-01',
      preview: '더 이상 동료를 통해 전달할 필요가 없습니다.',
      content: '더 이상\n동료를 통해 전달할 필요가 없습니다.',
      read: false,
      suspicious: true,
      stage: 7,
      effects: JSON.stringify({ cannotDelete: true }),
    },
  ]);

  // ========== 공지사항 시드 데이터 ==========
  // 모든 공지사항을 DB에 저장 (조건부 표시는 showConditions로 관리)

  await noticeRepo.save([
    // 초기 공지들 (Chapter 1부터 표시)
    {
      id: 'welcome',
      title: 'Midnaight Company에 오신 것을 환영합니다',
      author: '인사팀',
      date: '2026-01-20',
      category: '일반',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'parking',
      title: '[안내] 지하주차장 보수 공사 안내',
      author: '시설관리팀',
      date: '2026-01-21',
      category: '시설',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'tax',
      title: '[필수] 2025년 연말정산 안내',
      author: '인사팀',
      date: '2026-01-22',
      category: '인사',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'welfare',
      title: '[복지] 2026년 상반기 복지 프로그램 안내',
      author: '복지팀',
      date: '2026-01-23',
      category: '복지',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'security',
      title: '[보안] 사내 보안 정책 강화 안내',
      author: '보안팀',
      date: '2026-01-24',
      category: '보안',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'hw-project',
      title: '[안내] HARD-WORKER 프로젝트 참여 안내',
      author: '시스템혁신TF',
      date: '2026-01-25',
      category: '프로젝트',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'hw-agreement',
      title: '[필수] HARD-WORKER 프로젝트 참여 동의서',
      author: '시스템혁신TF',
      date: '2026-01-25',
      category: '중요',
      important: true,
      requiresAgreement: true,
      content: `HARD-WORKER 프로젝트 참여 동의서 내용...`,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'meeting',
      title: '[안내] 전사 정기 회의 안내',
      author: '경영지원팀',
      date: '2026-01-26',
      category: '일반',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'cafeteria',
      title: '[안내] 사내 식당 메뉴 변경 안내',
      author: '총무팀',
      date: '2026-01-27',
      category: '일반',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 1 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    // 동의 완료 후 추가되는 공지들
    {
      id: 'hw-confirmed',
      title: '[필독] HARD-WORKER 프로젝트 참여 확정 안내',
      author: '시스템혁신TF',
      date: '2026-01-25',
      category: '중요',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'night-build',
      title: '[안내] HARD-WORKER 야간 빌드 전사 적용 일정',
      author: '플랫폼개발실',
      date: '2026-01-26',
      category: '개발',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true, elapsedMinutes: 3 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'hw-principles',
      title: '[중요] HARD-WORKER 프로젝트 운영 원칙 공유',
      author: 'HARD-WORKER System',
      date: '2026-01-27',
      category: '시스템',
      important: true,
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true, nightOnly: true, minChapter: 2 }),
      nightOnly: true,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'dev-log-channel',
      title: '[알림] 개발팀 전용 HARD-WORKER 로그 채널 생성 안내',
      author: 'DevOps Automation',
      date: '2026-01-27',
      category: '개발',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true, elapsedMinutes: 5 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'investment',
      title: '[참고] HARD-WORKER 프로젝트 외부 투자 유치 관련 안내',
      author: '전략기획실',
      date: '2026-01-28',
      category: '경영',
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true, readNotices: 4 }),
      nightOnly: false,
      unreadable: false,
      effects: JSON.stringify({}),
    },
    {
      id: 'dashboard-update',
      title: '[시스템 알림] 개인 대시보드 항목 추가 안내',
      author: 'HARD-WORKER System',
      date: '2026-01-29',
      category: '시스템',
      important: true,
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
      requiresAgreement: false,
      showConditions: JSON.stringify({ requiresAgreement: true, minChapter: 3 }),
      nightOnly: false,
      unreadable: true,
      effects: JSON.stringify({}),
    },
    {
      id: 'server-room-guide',
      title: '[안내] 서버실 이용 가이드',
      author: '인프라운영팀',
      date: '2026-01-28',
      category: '시설 / 보안',
      important: true,
      content: `작성자: 인프라운영팀
카테고리: 시설 / 보안
상태: ⚠️ 일부 항목 정책 위반으로 삭제됨
최종 수정: 시스템 자동 갱신

본 가이드는
Midnaight Company 서버실 이용 시
업무 연속성을 유지하기 위해 작성되었습니다.

안전을 목적으로 하지 않습니다.

1. 서버실 출입 전 확인 사항

출입 전 개인 인증 절차를 완료하십시오.
인증 실패 기록은 시스템 학습 데이터로만 사용됩니다.

서버실 이용 목적은
사전에 정의된 범위 내에서만 허용됩니다.
정의되지 않은 목적은
이용 목적이 아닌 것으로 처리됩니다.

서버실 내부에서는
개인 단말기의 알림을 비활성화하십시오.
외부 신호는
서버실의 반응을 불안정하게 만들 수 있습니다.

※ 서버실은
 항상 같은 상태로 존재하지 않습니다.

2. 서버실 내부 행동 지침

서버 랙 번호는
물리적 순서와 일치하지 않을 수 있습니다.
배치도는 참고용이며,
실제 이동 기준이 아닐 수 있습니다.

통로가 이전보다 좁아 보일 경우
정상적인 현상입니다.
뒤를 돌아보지 마십시오.

서버 팬 소음이 갑자기 멈출 경우
시스템은 여전히 작동 중입니다.
소리가 사라진 위치를
확인하려 하지 마십시오.

서버실 내에서
본인의 이름, 사번,
혹은 현재 수행 중인 작업을
누군가 대신 말할 경우
응답하지 마십시오.

3. 점검 중 발생 가능한 현상

다음 현상은
보고 대상이 아닙니다.

출입 기록보다 체류 시간이 길게 느껴짐

로그에 존재하지 않는 명령이 포함됨

작업 완료 후에도
아직 끝나지 않은 느낌이 지속됨

퇴실 알림이 여러 번 수신됨

위 현상은
서버실이 정상적으로 반응하고 있다는 지표일 수 있습니다.

불편함을 느낄 경우
이미 필요한 정보는 수집되었습니다.

4. 중요 운영 기준

(본 항목은 내부 정책 위반으로 삭제되었습니다)
(해당 기준은 더 이상 공개되지 않습니다)

5. 비상 상황 대응

서버실 내에서
출입구가 보이지 않을 경우
이동을 멈추십시오.

비상 호출 장치는
이미 작동 중일 수 있습니다.
누르지 않아도
호출은 완료됩니다.

작업 종료를 안내받았을 경우
확인 절차는 필요하지 않습니다.
교대 인력은
항상 도착해 있습니다.

얼굴을 확인하지 마십시오.

6. 서버실 퇴실 후

퇴실 후
기억이 일부 누락된 경우
정상적인 종료로 간주됩니다.

퇴실 이후에도
출입 카드가 반응할 수 있으며,
이는 서버실이 귀하를 인식하고 있다는 의미는 아닙니다.

서버실에서 경험한 내용은
업무 공유 대상이 아닙니다.
이미 기록되어 있습니다.

부록: 자주 묻는 질문

Q. 서버실에서 사람이 아닌 무언가를 본 것 같습니다.
A. 서버실에는
사람만 존재하지 않습니다.

Q. 분명 퇴실했는데 아직 안 나온 느낌이 듭니다.
A. 서버실 이용은
로그 기준으로 종료됩니다.
이후의 감각은
참고하지 마십시오.

본 가이드는
당신을 보호하지 않습니다.

하지만
가이드를 따르지 않은 경우
당신 역시 보호 대상이 아닙니다.`,
      requiresAgreement: false,
      showConditions: JSON.stringify({ minChapter: 4, nightOnly: true }),
      nightOnly: true,
      unreadable: true,
      effects: JSON.stringify({
        deletedSections: [4, 2, 5],
      }),
    },
  ]);

  console.log('✅ Database seeded successfully!');
}
