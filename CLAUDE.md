# saa-quiz — SAA-C03 기출 연습 사이트

## 구조
- 정적 사이트: Vite + React + TypeScript + Tailwind CSS v4, 해시 라우터, zustand(+localStorage), motion, vite-plugin-pwa
- 문제 원본: `~/Desktop/workspace/aws-course/test/자격증 기출.pdf` (Q1~Q725) + 새 기출 `자격증 기출2.pdf`(200문제, Q726~Q925). `자격증 기출3.pdf`는 강사가 직접 만든 문제라 넣지 않는다(저장소·커밋 기록에도 남기지 않음). `자격증 기출4.pdf`는 서비스 요약 노트라 문제 없음. **aws-course 폴더는 읽기만 한다. 옮기거나 고치지 않는다.**
- `tools/extract_pdf.py` → `tools/raw/raw.json`(PDF 원문, git 제외) + `public/data/img/`(그림)
- `tools/extract_new.py` → `tools/raw/raw2.json` (새 기출 슬라이드형 PDF: 분류 표지 → "문제 N" → "해설", 분류마다 번호가 1부터라 전체 번호는 Q726부터 이어 붙임. 원래 위치는 `source` 예: "기출2 AWS S3 문제 1")
- 새 기출 문제는 `flags.new` → 화면에 NEW 뱃지, 실전 모드·유형별 풀기·한 문제씩·오답노트마다 "전체 / 새 기출만" 범위 버튼(`ScopeToggle`, 기본값 새 기출만, 누른 값은 `settings.scope`에 모드별 저장돼 껐다 켜도 유지. 저장 형식 v3에서 예전 기본값 'all'을 'new'로 한 번 맞춤. `?q=`로 새 기출이 아닌 문제를 열 때처럼 자동으로 바뀌는 범위는 저장하지 않음). 실전 세트(전체·새 기출 모두)는 실제 시험처럼 유형이 고르게 섞인 65개씩: `src/shared/logic/examSets.ts`의 `mixedSets`(유형마다 고정 무작위로 줄 세워 비율대로 섞고 세트 안 순서도 섞음, id 해시라 빌드마다 같음). 전체 세트는 build-data가 `sets`로, 새 기출 세트는 화면에서 만들고 남는 문제는 랜덤 65문제에서, 세션 기록에 `onlyNew`. 한 문제씩의 새 기출 순서·위치는 `newOrder`·`newCursor`로 따로 저장. 예전 주소 `/new`는 한 문제씩 새 기출 범위로 연결. 실전 모드·무작위 65문제는 그대로 무작위
- 이어 풀기 카드(홈·실전 모드)는 `src/shared/components/ui/SwipeResume.tsx`: 왼쪽으로 밀면 휴지통 → 확인 모달 → `setActiveExam(undefined)`. `npm run shots`가 터치로 쓸어서 검사
- 하루 30문항은 없앴다 (`/daily`는 `/topic`으로 연결, 진행 중이던 `activeDaily`·`dailyImmediate`는 migrateProgress에서 버림, 끝난 기록은 "예전 기록"으로 보임). 대신 유형별 풀기: `src/data/topics.ts`(11가지 유형, 순서는 기출2 분류 순서로 고정: S3·스토리지·데이터 전송·데이터베이스·컴퓨팅 1~3·네트워크·데이터 분석·보안·비용 관리. 새 기출은 source 분류 그대로, 첫 PDF 문제는 강의 섹션으로(여러 섹션이면 여러 유형) + 비용 서비스면 비용 관리에도) · `/topic`에서 유형 고르기 → `/topic/run?t=key` 무작위 순서("섞어 풀기" 버튼을 눌러야 체크박스가 나옴 → 여러 유형 `?t=a,b`, 겹치는 문제는 한 번, 순서는 `mixedOrder`로 고른 유형을 비율대로 고르게 흩뿌려 매번 새로 섞음, 모드·고른 목록은 sessionStorage `saa-quiz:topic-mix`. 유형 줄이나 섞어 풀기 버튼을 누르면 "몇 문제 풀까요?" 창(`CountPicker`: 슬라이더 1개 단위·−/+ 버튼, 최대=그 유형·고른 유형 문제 수, 처음 값은 지난번 수, localStorage `saa-quiz:topic-count`, 0=전체, 수를 줄였을 때만 보이는 "전체 N문제 바로 풀기" 버튼은 수 없이 전체로) → 주소 `&n=`, 섞인 순서 앞에서 n개) · 오답노트 정렬 "유형별"
- 이어 풀기: 유형별 풀기·오답노트 다시 풀기는 문제를 확인할 때마다(오답노트 기록과 같은 때, `onSave`) `activeQuiz.topic`/`activeQuiz.review`(섞인 ids·다음 위치·`QuizSummary`)에 저장, 마지막 문제를 확인하면 지움. 홈·유형별 풀기·오답노트 화면에 `QuizResumeCard`(`src/shared/components/ui`, 주소는 `quizResumePathOf`)(실전과 같은 `SwipeResume`, 밀어서 지우기) → `?resume=1`. 새로 시작하면 첫 문제 확인 때 덮어씀. 저장 형식 버전은 그대로(빈 값이면 없음)
- 이전 문제 보기: 한 문제씩 풀기 화면 머리의 "이전" 버튼 → `PeekView`(이번에 푼 문제를 내 답·정답·해설과 함께, 다시 채점 안 함, ←/→·Esc). 이어 풀기면 지난번에 푼 것도 보임
- 확인 뒤 문제 글이 화면 위로 사라지면 머리 아래에 한 줄로 따라온다(`data-sticky-stem`, 누르면 펼침). 해설: 오답 이유는 그 보기 카드 아래, 정답 이유는 정답 보기 카드 아래(`ChoiceCard`의 `reason`). 정답이 여럿이면 정답 이유 줄을 정답 보기마다 나눠 붙임(`src/shared/logic/correctSplit.ts`가 글 겹침으로 배정, 애매하면 authored `correctFor`(줄마다 라벨, '*'=공통, 모두 '*'면 첫 정답 보기에 한꺼번에)). 🔑 줄도 규칙(줄바꿈·괄호 밖 " / ")마다 맞는 정답 보기 카드에(`splitKeyRules`: 보기 글+그 보기 몫 해설 줄과 겹침, 규칙이 정답 수 이상이면 모든 정답 보기가 하나씩 받게), 틀리면 authored `keyFor`(규칙마다 라벨, '*'=공통 → 마지막 정답 보기) → questions.json `keys.lineFor`. 형광펜 키워드는 문제마다 데이터로 둔다(`tools/authored`의 `key`·`marks`·`noKeys` → questions.json `keys`, `src/shared/logic/keywords.ts`의 `findHighlights`). "조건 → 답" 짝: 문제 글 조건 1~3개 + 정답 보기에서 조건을 채우는 말은 노랑(`mark.hl`), 오답 보기에서 조건을 어기는 말은 빨강(`mark.hl-bad`), 정답 이유 상자에 🔑 한 줄. 키워드는 글 그대로(부분 문자열), 오답 해설 줄에 그 보기 키워드와 따옴표로 문제 키워드가 들어가야 함(`check-data`가 검사, keys 없으면 오류). `noKeys`는 그림 보기·보기 전체가 틀린 사실일 때만. 해설 문장 규칙(check-data가 오류로 막음): 키워드·해설의 괄호 짝 맞추기, 해설에 원문 어미 "~니다" 금지, 한 문장에 따옴표 인용 1개까지, 인용은 14자 이하 문제 키워드만(긴 조각은 풀어 씀)
- 용어 뜻풀이: 한 문제 안에서 서비스·기능 이름이 처음 나오면 바로 뒤에 `(쉬운 뜻)`. 뜻은 `tools/glossary.json`(용어집 하나) → `npx tsx tools/gloss-fill.ts`(먼저 `npm run data`, 문제 글을 문맥으로 읽음). 규칙은 `tools/gloss.ts`: 보기 A부터 화면 순서(단, 정답 해설은 결과 화면에서 먼저 나오므로 정답 줄 안에서 처음 나온 용어에도 뜻), 괄호 안은 건너뜀, 굵은 글씨·따옴표 안이면 그 뒤에 붙이고 덩어리가 용어보다 길면 "용어: 뜻". 용어집에서 만든 뜻(자동, `known`·`oldGlosses`로 알아봄)은 지우고 다시 만들고, 사람이 쓴 뜻은 남기고 빠진 용어만 " / 용어: 뜻". 문맥별 뜻은 `contexts`(tier 0 → 가까운 곳 → 줄 → 그 보기 글(정답 해설은 정답 보기) → 문제, 같은 단계는 먼저 나온 낱말, `weak`은 맨 나중, `local`은 줄까지만, `choice`(+`all`)는 그 해설의 보기 글에 낱말이 그대로 있을 때만: 예) 보기에 'API Gateway'와 'HTTP API'가 함께 나올 때만 API Gateway 제품 뜻, 아니면 일반 뜻). 사람이 쓴 뜻 속 "용어: 용어집 뜻" 조각도 문맥에 맞춰 다시 쓰고 같은 용어 조각은 하나만 남김. 용어집 뜻을 바꿀 땐 옛 뜻을 `oldGlosses`에 남겨야 지워짐. 손으로 쓰는 뜻이 용어집 뜻과 똑같으면 자동으로 보고 지워지니 다르게 쓸 것. `check-data`의 '뜻풀이 경고'는 0이어야 함. 묶음 기능(VPC 흐름 로그 등)은 용어집에 따로 넣어 앞 단어만 풀리지 않게
- 유형 분류 = 인프런 「예상 기출 163문제」 강사 분류. 첫 PDF 문제는 authored `core`(정답 핵심 서비스 1~2개, services 태그 중에서, 오답에만 나오는 서비스는 안 됨)를 `src/data/topics.ts`의 `CORE_RULES`로 유형에 넣는다(2개까지). 규칙 표에 없으면 섹션 매핑으로 대신(check-data '유형 규칙 경고'로 목록), core 없으면 오류. 새 기출은 source 분류. 섹션 번호(sections)는 aws-course 노트 연결용(Snow·Storage Gateway는 노트상 섹션 16). 강사 분류 특이점: CloudFront는 보안, Global Accelerator는 컴퓨팅 1, AWS Backup·S3 이벤트 알림은 컴퓨팅 3, Kinesis는 데이터 분석. core는 정답이 만들거나 설정하는 서비스만: 데이터가 놓인 곳·오리진·목적지(S3), 호출하는 쪽·권한 받는 쪽(Lambda), 보호·백업·접속 대상(RDS·DynamoDB), 원래 있던 리소스(EC2·EKS·ALB)는 빼고, 정답 두 부분이면 양쪽 핵심을 모두. S3 유형은 S3 기능(클래스·수명 주기·버전·객체 잠금·배치 작업·암호화·미리 서명된 URL·복제·Transfer Acceleration·스토리지 렌즈)을 쓸 때만. 규칙 추가: Application Auto Scaling=컴퓨팅 2, RDS 스토리지 설정=DB, 통합 결제·할인 공유=비용, CloudWatch 지표 스트림·Logs 구독=데이터 분석, Lambda@Edge=컴퓨팅 2, 구매 옵션 조합(예약·스팟·Savings Plans + 온디맨드)이면 온디맨드 인스턴스도 비용 관리(topicsOf). 🔑 줄 따옴표는 키워드만("'A' 나오면 → X", check-data 오류)
- 서비스 태그는 한 서비스 한 이름(공식 "Amazon …/AWS …"). 줄임·다른 이름은 `tools/service-tags.ts`의 ALIASES로 막고, 표기만 다른 같은 서비스 태그는 check-data 오류. 통계(서비스별 정답률)·오답노트 묶음이 태그 이름으로 모이고, 기록은 문제 id로 저장돼서 태그를 바꿔도 이어짐
- 효과음·진동은 `src/shared/lib/feedback.ts`: 화면을 벗어나면 AudioContext를 닫고 다음 탭에서 새로 만든다(아이폰이 돌아온 뒤 소리 없는 상태에 머무는 문제). navigator.vibrate가 없으면(아이폰) 숨긴 `<input switch>` 눌러 햅틱
- 지문·보기 번역이 깨진 곳은 authored `fixes`(`[원문 조각, 고친 글]`, 지문·보기 모두에 적용)로 고친다. 원문 뜻은 그대로, 바꾼 보기의 형광펜 키워드가 보기 글에 남는지 check-data로 확인. 질문 문장이 빠진 지문도 fixes로 끝에 붙임
- `tools/authored/batch-NN.json` : 문제별로 직접 쓴 정답 판단·해설·태그 (65문제 묶음)
- 풀이 길잡이: `tools/authored-solve/bNN.json`(문제 번호 → `gist` 문제 한 줄 요약 + `steps` 보기마다 한 줄 `"B: 이유"`, 줄 수 = 보기 수(보기가 10개면 10줄), 보기 순서(A, B, C…) 그대로, 정답 줄은 초록 ✓ 라벨. check-data가 줄 수·빠진 보기·순서를 오류로 막음) → build-data가 authored에 합쳐 `explanation.gist`·`steps` → 해설 맨 위 "🧭 이렇게 풀어요" 상자(`SolveGuide`, 문제 키워드 형광펜). 모든 문제에 있어야 함(check-data 오류). 문제 위 분류 한 줄은 `questionCategoryOf`: 새 기출은 source, 첫 PDF 문제는 "기출1 유형 분류"
- 정답이 여럿이면 🔑 규칙도 정답 보기마다 하나 이상(`correctSplit.test.ts`가 실제 데이터로 검사). 규칙이 정답 수보다 적으면 정답마다 한 줄씩 나눠 쓰고 `keyFor`로 배정
- `tools/build-data.ts` → `public/data/questions.json` (raw + authored 합치기, zod 검사)
- `tools/check-data.ts` : 데이터 검사 ("문제 없음"이 나와야 함)
- 타입/스키마: `src/data/schema.ts` · 저장 형식: `src/store/` (버전 번호 `STORAGE_VERSION`, 문제 id로 저장)

## 코드 규칙 (항상 지킴)
좋은 코드 = 고치기 쉬운 코드. 사람이 한 번에 머리에 담는 맥락은 6~7개뿐이라, 읽는 사람이 붙잡아야 할 것을 줄이는 게 목표다. 네 가지로 본다: **가독성**(읽기 쉬움) · **예측 가능성**(이름·인자·반환값만 보고 동작을 앎) · **응집도**(함께 고칠 코드가 함께 있음) · **결합도**(고쳤을 때 영향 범위가 작음). 넷을 한꺼번에 다 채우긴 어렵다(7절). lint(`.oxlintrc.json`)가 중첩 삼항(`no-nested-ternary`)·`function` 선언(`func-style`)·인자 3개 이상(`max-params: 2`)을 오류로 막는다. 새 코드를 쓰거나 고칠 때마다 아래를 하나씩 확인한다.

### 1. 가독성 — 맥락 줄이기
**1-1. 같이 실행되지 않는 코드는 나눈다**
- 문제: 한 컴포넌트가 권한·모드·있음/없음에 따라 완전히 다른 동작을 하면, `useEffect`와 JSX 곳곳에 서로 상관없는 분기가 섞여 읽을 때마다 "지금 어느 경우지?"를 따라가야 한다.
- 고치기: 분기는 맨 위에서 한 번만 하고, 갈래마다 컴포넌트를 따로 만든다. 각 갈래 컴포넌트 안에는 그 경우의 코드만 있다.
```tsx
export const ExamScreen = () => {
  const session = useProgress((s) => s.activeExam)
  return session ? <ExamRunView session={session} /> : <NoActiveExam />
}
```
- 이 저장소: `ExamScreen`·`ExamResult`(`ResultView`/`Empty`)·`QuestionDetail`(`DetailView`/`Empty`)·`ExamSetCard`(`LastRecord`/`NoRecord`)·`NoteRow`(`ActiveNoteRow`/`GraduatedNoteRow`)

**1-2. 구현 상세는 감춘다**
- 문제: 화면 컴포넌트 안에 "로그인 확인 후 이동", "확인 창 띄우고 결과 처리" 같은 세부 동작이 직접 들어 있으면 화면의 본래 역할이 묻힌다.
- 고치기: 세부 동작은 감싸는 컴포넌트(가드)나 훅, 버튼 같은 작은 컴포넌트로 묶는다. 화면 파일을 위에서 읽으면 화면 구성이 목차처럼 보여야 한다.
```tsx
const App = () => <AuthGuard><LoginStartPage /></AuthGuard>  // 확인·이동은 AuthGuard 안에
```
- 이 저장소: `QuizScreen`은 `useQuizRun`(채점·진행)·`useAnswerFeedback`(소리·축하)·`useQuizKeys`(키보드)를 부르고 `QuizHeader`·`ChoiceList`·`CheckBar`를 놓기만 한다. 오답노트 넣기/빼기는 `NoteAction`·`NoteToggle`이 알아서

**1-3. 로직 종류에 따라 합쳐진 함수를 쪼갠다**
- 문제: 훅 하나가 쿼리 값 다섯 개를 모두 관리하는 식으로 책임이 계속 늘면, 이름이 하는 일을 못 드러내고 값 하나만 바뀌어도 그 훅을 쓰는 곳이 모두 다시 그려진다.
- 고치기: 값 하나·관심사 하나당 훅 하나. 이름이 책임을 그대로 말하게(`useCardIdQueryParam`처럼).
```ts
export const useTopicCount = () => {
  const [count, setCount] = useState<number>(loadCount)
  useEffect(() => saveCount(count), [count])
  return { count, remember: (n: number, total: number) => setCount(n >= total ? 0 : n) }
}
```
- 이 저장소: 유형별 풀기 = `useTopicRows`(목록 계산)·`useTopicMix`(섞어 풀기 선택)·`useTopicCount`(문제 수 기억)·`useTopicRun`(풀 문제 순서)

### 2. 가독성 — 이름 붙이기
**2-1. 복잡한 조건에 이름을 붙인다**
- 문제: `filter` 안에 `some` 안에 `&&`가 겹치면 무엇을 고르는지 한눈에 안 보인다.
- 고치기: 중간 조건을 뜻 있는 이름의 변수·함수로 꺼낸다. 단, 짧고 한 번만 쓰고 바로 읽히면 그대로 둔다. 복잡하거나, 여러 곳에서 쓰거나, 따로 테스트해야 하면 꺼낸다.
```ts
const isSameCategory = c.id === target.id
const isPriceInRange = p.prices.some((x) => min <= x && x <= max)
return isSameCategory && isPriceInRange
```
- 이 저장소: `opensOldQuestion`(useSingleScope), `isBackupStale(age)`, `isActiveNote(entry)`, `showsMissedLine({ g, reasonsInline })`, `isLowTime(ms)`

**2-2. 매직 넘버에 이름을 붙인다**
- 문제: `delay(300)`만 보면 애니메이션 기다림인지, 남은 테스트 코드인지 알 수 없다.
- 고치기: 뜻을 담은 상수로(`ANIMATION_DELAY_MS = 300`). 단위를 이름에(`_MS`, `_DAYS`).
- 이 저장소: `EXAM_SIZE`(65)·`PASS_PERCENT`(72)·`MINUTES_PER_QUESTION`(2)·`LOW_TIME_MS`·`WARNING_TOAST_MS`·`MAX_TICK_MS`·`STALE_BACKUP_DAYS`·`MAX_SERVICE_BADGES`·`DAYS_SHOWN`

### 3. 가독성 — 위에서 아래로 읽히게
**3-1. 시점 이동을 줄인다**
- 문제: 버튼이 왜 비활성인지 알려고 화면 → 정책 함수 → 정책 표를 세 번 오가야 하면, 규칙이 단순한데 추상화가 과한 것이다.
- 고치기: 단순한 규칙이면 쓰는 곳에서 바로 보이게 펼친다(`switch`나 화면 안의 작은 표). 규칙이 복잡해질 때만 따로 뺀다.
```tsx
const policy = { admin: { canInvite: true }, viewer: { canInvite: false } }[user.role]
return <Button disabled={!policy.canInvite}>초대</Button>
```
- 이 저장소: 결과 탭·오답노트 탭은 탭 목록을 컴포넌트 안에 작은 배열로 둠(`ResultFilterTabs`·`NoteTabs`). 여러 곳에서 쓰는 선택지만 logic으로(`NOTE_SORT_OPTIONS`·`THEME_OPTIONS`)

**3-2. 삼항 연산자를 단순하게 한다**
- 문제: 삼항 안에 삼항이 들어가면 어느 조건이 어느 값인지 구조가 안 보인다.
- 고치기: 삼항 안에 삼항 금지. `if` 조기 반환 함수로 빼서 필요한 값을 인자로 받는다. JSX에서도 같다(갈래마다 작은 컴포넌트, 그 안에서 `if`로 반환).
```ts
// 나쁨: state === 'hurry' ? '⏱ ' : state === 'good' ? '✓ ' : ''
export const paceIconOf = (state: PaceState): string => {
  if (state === 'hurry') return '⏱ '
  if (state === 'good') return '✓ '
  return ''
}
```
- 이 저장소: `paceIconOf`·`examSetStatus`·`feedbackKindOf`·`reviewLineOf`·`rateToneClass`·`markOf`·`sessionTitle`, JSX는 `BubbleContent`·`NoteStatus`·`NextOrSubmit`

**3-3. 왼쪽에서 오른쪽으로 읽히게 한다**
- 문제: `a >= b && a <= c`는 가운데 값을 두 번 확인하게 만든다.
- 고치기: 수학 부등식처럼 작은 값 → 가운데 → 큰 값. `80 <= score && score <= 100`, `min <= price && price <= max`, 기준 비교도 `PASS_PERCENT <= score`.

### 4. 예측 가능성
**4-1. 이름이 겹치지 않게 한다**
- 문제: 직접 만든 감싸기 함수를 라이브러리와 같은 이름(`http`)으로 내보내면, 쓰는 쪽은 그냥 GET인 줄 아는데 실제로는 토큰 조회까지 한다.
- 고치기: 감싼 것은 다른 이름(`httpService`)으로, 메서드 이름에 추가 동작을 드러낸다(`getWithAuth`). 브라우저·라이브러리 이름(`fetch`, `history`, `navigator`…)과 같은 이름으로 다른 일을 하지 않는다.

**4-2. 같은 종류의 함수는 반환 모양을 통일한다**
- 문제: 같은 계열 훅인데 하나는 쿼리 객체, 하나는 값만 돌려주면 쓸 때마다 확인해야 한다. 검증 함수가 하나는 `boolean`, 하나는 `{ ok, reason }`이면 `if (checkAge(age))`가 늘 참이 되는 버그가 생긴다.
- 고치기: 같은 계열은 같은 모양으로. 성공/실패로 갈리는 결과는 구분 가능한 유니언으로 만들어 `ok`가 `false`일 때만 `reason`에 접근하게 한다.
```ts
type ValidationResult = { ok: true } | { ok: false; reason: string }
```
- 이 저장소: 도메인 훅은 모두 객체 하나를 돌려준다(`{ ids, cursor, setCursor }`, `{ hl, reasons }`, `{ message, show, hide }`, `{ asking, start, cancel, confirm }`). 정답률 색은 모두 `'ok' | 'bad'`(`passTone`)

**4-3. 숨은 로직을 드러낸다**
- 문제: `fetchBalance` 안에 로그 남기기가 숨어 있으면 이름·반환 타입으로 알 수 없고, 로그가 실패하면 조회까지 깨진다.
- 고치기: 함수에는 이름이 말하는 일만 남기고, 부수 효과(로그·저장·소리·이동·스크롤)는 호출부(이벤트 핸들러)에서 따로 부른다. 꼭 안에 둬야 하면 이름이나 주석에 밝힌다.
```tsx
onClick={async () => { const b = await fetchBalance(); logging.log('balance_fetched'); await sync(b) }}
```
- 이 저장소: 확인 후 스크롤은 `onCheck` 핸들러에서 `scrollToGradedChoice()`로 따로. `useAnswerFeedback.show()`·`useExamSubmit`·`useExamStart`는 소리·저장·이동을 한다고 주석에 적음

### 5. 응집도
**5-1. 함께 수정되는 파일은 같은 폴더에 둔다**
- 문제: `components/`·`hooks/`·`utils/`처럼 종류별 최상위 폴더로 나누면 파일끼리 누가 누구를 쓰는지 안 보이고, 기능을 지울 때 여기저기 찌꺼기가 남는다.
- 고치기: 도메인 폴더 아래에 관련 파일을 모은다. 전체가 같이 쓰는 것만 최상위 공용 폴더에. 다른 도메인 폴더를 상대 경로로 import하면 잘못된 참조라는 신호.
```text
src/
├─ domains/<도메인>/{components,hooks,logic}   app·home·exam·practice·stats·search·settings
├─ shared/{components/{ui,question,explain,fun,stats},hooks,lib,logic}   두 도메인 이상이 쓰는 것만
├─ data/   문제 데이터·스키마      store/   저장(zustand)
```
- 도메인: app(라우트·탭·로더) · home · exam(실전 세트·실전 풀이·결과) · practice(한 문제씩·유형별·오답노트·풀이 화면) · stats · search · settings
- 다른 도메인 import 금지(app의 라우트만 예외). 함께 쓰게 되면 shared로 옮긴다. 기능을 지울 때 그 도메인 폴더만 지우면 끝나야 한다

**5-2. 매직 넘버를 없앤다(한 곳에 모은다)**
- 문제: 애니메이션 시간 300이 여러 곳에 흩어져 있으면 애니메이션만 바꿨을 때 한쪽이 조용히 깨진다.
- 고치기: 함께 바뀌어야 할 값은 이름 있는 상수 하나로 두고 모두 그걸 쓴다.
- 이 저장소: 합격선은 `PASS_PERCENT` 하나와 그걸 쓰는 `isPassing`·`passTone`·`rateToneClass`로만. 65문항은 `EXAM_SIZE`로만

**5-3. 폼(검증 묶음)의 응집도를 생각한다**
- 칸마다 따로 바뀌면 칸 단위로 검증을 둔다(독립적이고 다시 쓰기 좋음, 비동기·중복 확인에 맞음).
- 칸끼리 얽혀 함께 바뀌면(비밀번호 확인, 합계, 단계별 입력) 묶음 전체를 스키마 하나로 둔다.
- 기준: 바뀌는 단위가 칸인지 묶음 전체인지. 이 저장소의 데이터 검증은 묶음 단위(`src/data/schema.ts`의 zod, build-data·check-data가 함께 씀)

### 6. 결합도
**6-1. 책임을 하나씩 관리한다**
- 문제: 여러 곳이 의존하는 거대한 훅은 하나 고칠 때마다 영향 범위가 커진다(1-3과 같은 코드를 영향 범위 쪽에서 본 것).
- 고치기: 값·관심사별로 나눈 작은 훅을 각자 필요한 곳에서만 쓴다.

**6-2. 중복 코드를 허용한다**
- 문제: 여러 화면에 반복되는 로직을 공통 훅으로 묶었는데, 화면마다 로그 값·닫기 동작·문구가 달라지면 인자가 계속 늘고, 고칠 때마다 쓰는 곳을 모두 다시 확인해야 한다.
- 고치기: 동작·로그·모양이 앞으로도 항상 같다고 확실할 때만 공통화. 화면마다 달라질 여지가 있으면 중복을 그대로 둔다. 인자가 자꾸 늘어나는 공통 함수는 잘못 묶였다는 신호.
- 이 저장소: `ExamHeader`·`QuizHeader`·`PeekHeader`는 비슷하지만 따로 바뀌어서 따로 둠

**6-3. props drilling을 없앤다**
- 문제: 모달이 `items`·`onConfirm` 등을 자기는 안 쓰는 중간 컴포넌트를 거쳐 넘기면, 값 이름 하나 바뀔 때 전달 경로의 모든 컴포넌트를 고쳐야 한다.
- 고치기 1(먼저): 조합. 중간 컴포넌트는 값을 받지 말고 `children`을 받아, 부모가 자식을 직접 쓴다.
- 고치기 2(마지막 수단): 조합으로 안 되면 Context. 역할을 드러내는 props(`onClose`, `open`)는 그대로 둔다.
```tsx
<Modal open={open} onClose={onClose}>
  <ItemEditBody keyword={keyword} onKeywordChange={setKeyword} onClose={onClose}>
    <ItemEditList keyword={keyword} items={items} onConfirm={onConfirm} />
  </ItemEditBody>
</Modal>
```
- 이 저장소: `QuizHeader`·`ExamHeader`·`PeekHeader`는 따라오는 문제 글을 props로 받지 않고 `children`/`below`로 받는다. `NumberSheet`는 번호표와 제출 버튼을 `children`으로

### 7. 기준끼리 부딪칠 때
- 공통화·추상화하면 응집도는 오르지만 한 번 감싸져서 가독성이 떨어진다.
- 중복을 허용하면 결합도는 내려가지만 한쪽만 고치고 놓칠 수 있어 응집도가 떨어진다.
- 판단: **함께 안 고치면 버그가 나는 것**은 응집도를 우선해 공통화·추상화한다. 위험이 크지 않으면 가독성을 우선해 중복을 허용한다.

### 8. 이 저장소에서 덧붙인 규칙
- **UI는 UI끼리, 함수는 함수끼리.** 컴포넌트 파일엔 컴포넌트만(그 화면 안에서만 쓰는 작은 하위 컴포넌트는 같은 파일 가능), 훅 파일엔 훅만. 계산은 `logic/`(순수 함수), DOM·브라우저(스크롤·다운로드·테마·주소·측정)는 `lib/`. 컴포넌트·훅 안에 지역 헬퍼 함수를 두지 않고 import해서 쓴다.
- **컴포넌트는 그리기만.** 상태·`useMemo`·`useEffect` 묶음은 커스텀 훅(그 도메인의 `hooks/`). 이벤트 핸들러는 짧게, 길어지면 훅이 돌려주는 함수로.
- **함수는 모두 화살표 함수**(`const f = (…) => …`, 컴포넌트도 `export const X = (…) => …`). `function`은 `this`가 꼭 필요한 곳(프로토타입 덮어쓰기)만.
- **함수가 쓰는 데이터는 꼭 인자로 받는다.** 바깥 변수(컴포넌트 상태·다른 지역 값·모듈 상태)를 몰래 닫아 쓰지 않는다(상수는 예외). 지금 시각도 인자로(`now`). 훅이 돌려주는 핸들러만 그 훅의 상태를 쓴다. 목록 화면에 필요한 값은 미리 계산해 데이터로 넘긴다(예: `toSetView`가 세트마다 `have`·`bonus`·`open`·`minutes`를 붙임).
- **인자가 3개 이상이면 객체 하나로**(`({ a, b, c }: { … })`). 기본값 있는 선택 인자(`rand` 등)도 개수에 든다. 1~2개라도 뜻이 헷갈리면 객체로.
- **훅은 early return 앞에서 부른다.** 값이 아직 없을 수 있으면 훅이 `undefined`를 받아 빈 값을 돌려준다(예: `useChoiceReasons(q, checked)`).
- **새 파일 위치 고르기:** 그 도메인에서만 쓰면 `domains/<도메인>/…`, 두 도메인 이상이면 `shared/…`. 파일 하나에 주 컴포넌트·훅 하나, 이름 = 파일 이름.

### 9. 이름·타입·주석·테스트·확인 순서
- **이름:** 컴포넌트 `PascalCase`(무엇을 보여 주는지: `ExamSetCard`), 훅 `useXxx`(무엇을 다루는지: `useExamTimer`), 참·거짓 `isXxx`/`hasXxx`/`showsXxx`, 값을 만들어 주는 함수 `xxxOf`(`paceIconOf`, `missedLineOf`), 동작 `startXxx`/`toggleXxx`/`onXxx`(핸들러 props), 상수 `UPPER_SNAKE`(단위 포함).
- **타입:** `any` 금지. 데이터 모양은 `src/data/schema.ts`(zod)·`src/store/progress.ts`에서 가져다 쓴다(`Pick<Question, …>`로 필요한 것만). props 타입이 길면 `type XxxProps = {…}`로 위에. 선택지는 유니언 문자열(`'wrong' | 'all'`).
- **주석:** 내보내는 컴포넌트·훅·함수 위에 한국어 한 줄 `/** 무엇을 하는지 */`. 부수 효과·예외 규칙은 꼭 적는다. 코드를 그대로 읽어 주는 주석은 쓰지 않는다. 쉬운 한국어, 짧은 문장.
- **테스트:** 계산(`logic/`)은 그 파일 옆 `xxx.test.ts`(vitest). 실제 문제 데이터로 확인할 땐 `public/data/questions.json?raw`. 화면 동작은 `tools/screenshots.mjs`(`npm run shots`)에 ok/fail 검사로 추가.
- **확인 순서(커밋 전):** `npm run verify`(데이터 검사 "문제 없음" + tsc + lint 0 + 테스트 + 빌드) → 화면을 바꿨으면 `npm run shots`("문제 없음") → 커밋. 해설을 바꿨으면 `public/data/questions.json`까지 커밋.

## 명령
- `npm run dev` 개발 서버 · `npm run build` 빌드(데이터 합치기 포함) · `npm run verify` 데이터 검사+tsc+lint+테스트+빌드
- `npm run extract` PDF 다시 뽑기 · `npm run shots` 반응형 스크린샷(shots/)
- `tools/serve.sh` 서버 + tailscale serve (dist를 `~/Library/Application Support/saa-quiz/`로 복사해서 서빙: launchd는 ~/Desktop을 못 읽음) · `tools/update.sh` 빌드→반영 · `tools/serve-on.sh` / `tools/serve-off.sh` (launchd)

## 해설 규칙 (aws-course/CLAUDE.md에서 가져옴)
- 해설 형식: 정답 이유 2~3줄(문장마다 한 줄) + 오답마다 "→ 이 보기가 무엇을 하는데 문제 조건과 어디가 안 맞는지" 한 줄. PDF 해설의 공식 문서 링크는 살린다.
- 용어 뜻풀이 형식(독자는 AWS 노베이스): 정답 첫 줄 `**용어**(쉬운 뜻): 이유`, 오답 줄 `**보기 요약**(뜻): 어긴 조건('문제 키워드')`, 🔑 줄(`keys.line`, 줄바꿈으로 1~2줄)은 `'X' 나오면 → Y`. 형광펜에 번호(①②)는 붙이지 않는다. check-data가 `**` 시작·짝, 🔑 줄의 → 를 검사
- 용어는 AWS 한국어 공식 문서 표기 "한국어(영어)"로, 줄임말은 "한국어(영어 전체, 줄임말)". 표기는 `aws-course/notes/용어집.md`를 따른다. 원래 영어로 부르는 서비스 이름은 영어 그대로.
- 쉬운 한국어, 짧은 문장. 독자는 AWS를 처음 배우는 프론트엔드 개발자.
- 최근 바뀐 숫자 규칙: 최근 2년 안에 바뀐 한도는 최신 값과 예전 값을 함께 쓴다. "최대 50TB (2025년 12월 변경, 예전 5TB). 시험 보기에 50TB가 없으면 5TB를 골라요."
  - Lambda 최대 실행 시간 30분(2026-11, 예전 15분),  S3 객체 50TB(예전 5TB), SQS 메시지 1,024KB(2025-08, 예전 256KB), Kinesis 레코드 10MiB(2025-10, 예전 1MiB), Aurora 256TB(2025-07, 예전 128TB), Aurora Global Database 보조 리전 10개(2025-05, 예전 5개), gp3 80,000 IOPS·2,000MiB/s·64TiB(2025-09, 예전 16,000·1,000·16TiB), EventBridge 이벤트 1MB(2026-01, 예전 256KB), Cost Explorer 예측 18개월(2025-11, 예전 12개월)
- 서비스 종료·신규 가입 중단 규칙: 문제에서 빼지 않고 "참고: 언제부터 새 고객이 쓸 수 없음, 대신 쓰는 서비스" 한 줄 + "시험에는 여전히 나올 수 있음".
  - Snowball Edge(2025-11 새 주문 불가 → DataSync 등), S3 Object Lambda(2025-11-07), 단독형 S3 Glacier 볼트·볼트 잠금(2025-12-15 → S3 Glacier 스토리지 클래스·객체 잠금)
- SMS MFA는 지원 종료(보기에 나오면 오답).
- AWS Server Migration Service(SMS)는 2022-03-31 종료(2022-01-01부터 새 이전 작업 불가). 후속 AWS Application Migration Service는 2026-06에 AWS Transform MGN으로 이름이 바뀜.

## 정답 판단
- AWS 공식 문서 기준. PDF 정답과 다르면 `pdfMismatch` + 근거 링크, 확신이 낮으면 `ambiguous`.
- 문제·보기 문장은 PDF에서 스크립트로 뽑고 `tools/normalize.ts`가 띄어쓰기·줄바꿈만 자동으로 다듬는다.

## 실전 모드
- 기본 130분 (한국어 시험은 ESL +30분 미적용). 설정 선택지는 130분 / 160분(영어 시험 연습용)만. 시간 배분: 문제당 약 2분, 100분 안에 1회독 + 30분 깃발 문제 다시 보기 (`src/shared/logic/pace.ts`).
- 저장 형식 v2: v1의 160분 설정을 130분으로 옮김. v3: 범위 기본값을 새 기출만으로 (`migrateProgress`). 기록은 지우지 않는다.

## 배포
- 배포는 GitHub Pages만 한다 (Tailscale `tools/update.sh`는 따로 말하지 않으면 안 돌림)
- GitHub Pages: main에 push하면 `.github/workflows/pages.yml`이 빌드·배포 → https://summer-o3o.github.io/saa-quiz/ (CI에는 raw.json이 없어서 커밋된 `public/data/questions.json`으로 빌드. 해설을 바꾸면 `npm run build` 후 questions.json까지 커밋)
- 원격 저장소: https://github.com/summer-o3o/saa-quiz.git (origin, main)
- Tailscale 기기끼리만: `tailscale serve` → https://<맥이름>.<tailnet>.ts.net (이 주소 하나만 쓴다. 주소가 바뀌면 localStorage 기록이 따로 저장됨)
