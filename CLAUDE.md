# saa-quiz — SAA-C03 기출 연습 사이트

## 구조
- 정적 사이트: Vite + React + TypeScript + Tailwind CSS v4, 해시 라우터, zustand(+localStorage), motion, vite-plugin-pwa
- 문제 원본: `~/Desktop/workspace/aws-course/test/자격증 기출.pdf` (Q1~Q725) + 새 기출 `자격증 기출2.pdf`(200문제, Q726~Q925). `자격증 기출3.pdf`는 강사가 직접 만든 문제라 넣지 않는다(저장소·커밋 기록에도 남기지 않음). `자격증 기출4.pdf`는 서비스 요약 노트라 문제 없음. **aws-course 폴더는 읽기만 한다. 옮기거나 고치지 않는다.**
- `tools/extract_pdf.py` → `tools/raw/raw.json`(PDF 원문, git 제외) + `public/data/img/`(그림)
- `tools/extract_new.py` → `tools/raw/raw2.json` (새 기출 슬라이드형 PDF: 분류 표지 → "문제 N" → "해설", 분류마다 번호가 1부터라 전체 번호는 Q726부터 이어 붙임. 원래 위치는 `source` 예: "기출2 AWS S3 문제 1")
- 새 기출 문제는 `flags.new` → 화면에 NEW 뱃지, 실전 모드·유형별 풀기·한 문제씩·오답노트마다 "전체 / 새 기출만" 범위 버튼(`ScopeToggle`, 기본값 새 기출만, 누른 값은 `settings.scope`에 모드별 저장돼 껐다 켜도 유지. 저장 형식 v3에서 예전 기본값 'all'을 'new'로 한 번 맞춤. `?q=`로 새 기출이 아닌 문제를 열 때처럼 자동으로 바뀌는 범위는 저장하지 않음). 실전 세트(전체·새 기출 모두)는 실제 시험처럼 유형이 고르게 섞인 65개씩: `src/logic/examSets.ts`의 `mixedSets`(유형마다 고정 무작위로 줄 세워 비율대로 섞고 세트 안 순서도 섞음, id 해시라 빌드마다 같음). 전체 세트는 build-data가 `sets`로, 새 기출 세트는 화면에서 만들고 남는 문제는 랜덤 65문제에서, 세션 기록에 `onlyNew`. 한 문제씩의 새 기출 순서·위치는 `newOrder`·`newCursor`로 따로 저장. 예전 주소 `/new`는 한 문제씩 새 기출 범위로 연결. 실전 모드·무작위 65문제는 그대로 무작위
- 이어 풀기 카드(홈·실전 모드)는 `src/components/SwipeResume.tsx`: 왼쪽으로 밀면 휴지통 → 확인 모달 → `setActiveExam(undefined)`. `npm run shots`가 터치로 쓸어서 검사
- 하루 30문항은 없앴다 (`/daily`는 `/topic`으로 연결, 진행 중이던 `activeDaily`·`dailyImmediate`는 migrateProgress에서 버림, 끝난 기록은 "예전 기록"으로 보임). 대신 유형별 풀기: `src/data/topics.ts`(11가지 유형, 순서는 기출2 분류 순서로 고정: S3·스토리지·데이터 전송·데이터베이스·컴퓨팅 1~3·네트워크·데이터 분석·보안·비용 관리. 새 기출은 source 분류 그대로, 첫 PDF 문제는 강의 섹션으로(여러 섹션이면 여러 유형) + 비용 서비스면 비용 관리에도) · `/topic`에서 유형 고르기 → `/topic/run?t=key` 무작위 순서("섞어 풀기" 버튼을 눌러야 체크박스가 나옴 → 여러 유형 `?t=a,b`, 겹치는 문제는 한 번, 순서는 `mixedOrder`로 고른 유형을 비율대로 고르게 흩뿌려 매번 새로 섞음, 모드·고른 목록은 sessionStorage `saa-quiz:topic-mix`. 유형 줄이나 섞어 풀기 버튼을 누르면 "몇 문제 풀까요?" 창(`CountPicker`: 슬라이더 1개 단위·−/+ 버튼, 최대=그 유형·고른 유형 문제 수, 처음 값은 지난번 수, localStorage `saa-quiz:topic-count`, 0=전체) → 주소 `&n=`, 섞인 순서 앞에서 n개) · 오답노트 정렬 "유형별"
- 이어 풀기: 유형별 풀기·오답노트 다시 풀기는 문제를 확인하고 넘어갈 때마다 `activeQuiz.topic`/`activeQuiz.review`(섞인 ids·다음 위치·`QuizSummary`)에 저장, 끝까지 풀면 지움. 유형별 풀기·오답노트 화면 위 `QuizResumeCard`(실전과 같은 `SwipeResume`, 밀어서 지우기) → `?resume=1`. 새로 시작하면 첫 문제 확인 때 덮어씀. 저장 형식 버전은 그대로(빈 값이면 없음)
- 이전 문제 보기: 한 문제씩 풀기 화면 머리의 "이전" 버튼 → `PeekView`(이번에 푼 문제를 내 답·정답·해설과 함께, 다시 채점 안 함, ←/→·Esc). 이어 풀기면 지난번에 푼 것도 보임
- 확인 뒤 문제 글이 화면 위로 사라지면 머리 아래에 한 줄로 따라온다(`data-sticky-stem`, 누르면 펼침). 해설: 오답 이유는 그 보기 카드 아래, 정답 이유는 정답 보기 카드 아래(`ChoiceCard`의 `reason`). 정답이 여럿이면 정답 이유 줄을 정답 보기마다 나눠 붙임(`src/logic/correctSplit.ts`가 글 겹침으로 배정, 🔑 줄은 마지막 정답 보기, 애매하면 authored `correctFor`(줄마다 라벨, '*'=공통, 모두 '*'면 첫 정답 보기에 한꺼번에)). 형광펜 키워드는 문제마다 데이터로 둔다(`tools/authored`의 `key`·`marks`·`noKeys` → questions.json `keys`, `src/logic/keywords.ts`의 `findHighlights`). "조건 → 답" 짝: 문제 글 조건 1~3개 + 정답 보기에서 조건을 채우는 말은 노랑(`mark.hl`), 오답 보기에서 조건을 어기는 말은 빨강(`mark.hl-bad`), 정답 이유 상자에 🔑 한 줄. 키워드는 글 그대로(부분 문자열), 오답 해설 줄에 그 보기 키워드와 따옴표로 문제 키워드가 들어가야 함(`check-data`가 검사, keys 없으면 오류). `noKeys`는 그림 보기·보기 전체가 틀린 사실일 때만. 해설 문장 규칙(check-data가 오류로 막음): 키워드·해설의 괄호 짝 맞추기, 해설에 원문 어미 "~니다" 금지, 한 문장에 따옴표 인용 1개까지, 인용은 14자 이하 문제 키워드만(긴 조각은 풀어 씀)
- 용어 뜻풀이: 한 문제 안에서 서비스·기능 이름이 처음 나오면 바로 뒤에 `(쉬운 뜻)`. 뜻은 `tools/glossary.json`(용어집 하나) → `npx tsx tools/gloss-fill.ts`(먼저 `npm run data`, 문제 글을 문맥으로 읽음). 규칙은 `tools/gloss.ts`: 보기 A부터 화면 순서(단, 정답 해설은 결과 화면에서 먼저 나오므로 정답 줄 안에서 처음 나온 용어에도 뜻), 괄호 안은 건너뜀, 굵은 글씨·따옴표 안이면 그 뒤에 붙이고 덩어리가 용어보다 길면 "용어: 뜻". 용어집에서 만든 뜻(자동, `known`·`oldGlosses`로 알아봄)은 지우고 다시 만들고, 사람이 쓴 뜻은 남기고 빠진 용어만 " / 용어: 뜻". 문맥별 뜻은 `contexts`(tier 0 → 가까운 곳 → 줄 → 그 보기 글(정답 해설은 정답 보기) → 문제, 같은 단계는 먼저 나온 낱말, `weak`은 맨 나중, `local`은 줄까지만, `choice`(+`all`)는 그 해설의 보기 글에 낱말이 그대로 있을 때만: 예) 보기에 'API Gateway'와 'HTTP API'가 함께 나올 때만 API Gateway 제품 뜻, 아니면 일반 뜻). 사람이 쓴 뜻 속 "용어: 용어집 뜻" 조각도 문맥에 맞춰 다시 쓰고 같은 용어 조각은 하나만 남김. 용어집 뜻을 바꿀 땐 옛 뜻을 `oldGlosses`에 남겨야 지워짐. 손으로 쓰는 뜻이 용어집 뜻과 똑같으면 자동으로 보고 지워지니 다르게 쓸 것. `check-data`의 '뜻풀이 경고'는 0이어야 함. 묶음 기능(VPC 흐름 로그 등)은 용어집에 따로 넣어 앞 단어만 풀리지 않게
- 유형 분류 = 인프런 「예상 기출 163문제」 강사 분류. 첫 PDF 문제는 authored `core`(정답 핵심 서비스 1~2개, services 태그 중에서, 오답에만 나오는 서비스는 안 됨)를 `src/data/topics.ts`의 `CORE_RULES`로 유형에 넣는다(2개까지). 규칙 표에 없으면 섹션 매핑으로 대신(check-data '유형 규칙 경고'로 목록), core 없으면 오류. 새 기출은 source 분류. 섹션 번호(sections)는 aws-course 노트 연결용(Snow·Storage Gateway는 노트상 섹션 16). 강사 분류 특이점: CloudFront는 보안, Global Accelerator는 컴퓨팅 1, AWS Backup·S3 이벤트 알림은 컴퓨팅 3, Kinesis는 데이터 분석. core는 정답이 만들거나 설정하는 서비스만: 데이터가 놓인 곳·오리진·목적지(S3), 호출하는 쪽·권한 받는 쪽(Lambda), 보호·백업·접속 대상(RDS·DynamoDB), 원래 있던 리소스(EC2·EKS·ALB)는 빼고, 정답 두 부분이면 양쪽 핵심을 모두. S3 유형은 S3 기능(클래스·수명 주기·버전·객체 잠금·배치 작업·암호화·미리 서명된 URL·복제·Transfer Acceleration·스토리지 렌즈)을 쓸 때만. 규칙 추가: Application Auto Scaling=컴퓨팅 2, RDS 스토리지 설정=DB, 통합 결제·할인 공유=비용, CloudWatch 지표 스트림·Logs 구독=데이터 분석, Lambda@Edge=컴퓨팅 2, 구매 옵션 조합(예약·스팟·Savings Plans + 온디맨드)이면 온디맨드 인스턴스도 비용 관리(topicsOf). 🔑 줄 따옴표는 키워드만("'A' 나오면 → X", check-data 오류)
- 서비스 태그는 한 서비스 한 이름(공식 "Amazon …/AWS …"). 줄임·다른 이름은 `tools/service-tags.ts`의 ALIASES로 막고, 표기만 다른 같은 서비스 태그는 check-data 오류. 통계(서비스별 정답률)·오답노트 묶음이 태그 이름으로 모이고, 기록은 문제 id로 저장돼서 태그를 바꿔도 이어짐
- 효과음·진동은 `src/lib/feedback.ts`: 화면을 벗어나면 AudioContext를 닫고 다음 탭에서 새로 만든다(아이폰이 돌아온 뒤 소리 없는 상태에 머무는 문제). navigator.vibrate가 없으면(아이폰) 숨긴 `<input switch>` 눌러 햅틱
- 지문·보기 번역이 깨진 곳은 authored `fixes`(`[원문 조각, 고친 글]`, 지문·보기 모두에 적용)로 고친다. 원문 뜻은 그대로, 바꾼 보기의 형광펜 키워드가 보기 글에 남는지 check-data로 확인. 질문 문장이 빠진 지문도 fixes로 끝에 붙임
- `tools/authored/batch-NN.json` : 문제별로 직접 쓴 정답 판단·해설·태그 (65문제 묶음)
- `tools/build-data.ts` → `public/data/questions.json` (raw + authored 합치기, zod 검사)
- `tools/check-data.ts` : 데이터 검사 ("문제 없음"이 나와야 함)
- 타입/스키마: `src/data/schema.ts` · 저장 형식: `src/store/` (버전 번호 `STORAGE_VERSION`, 문제 id로 저장)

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
- 기본 130분 (한국어 시험은 ESL +30분 미적용). 설정 선택지는 130분 / 160분(영어 시험 연습용)만. 시간 배분: 문제당 약 2분, 100분 안에 1회독 + 30분 깃발 문제 다시 보기 (`src/logic/pace.ts`).
- 저장 형식 v2: v1의 160분 설정을 130분으로 옮김. v3: 범위 기본값을 새 기출만으로 (`migrateProgress`). 기록은 지우지 않는다.

## 배포
- 배포는 GitHub Pages만 한다 (Tailscale `tools/update.sh`는 따로 말하지 않으면 안 돌림)
- GitHub Pages: main에 push하면 `.github/workflows/pages.yml`이 빌드·배포 → https://summer-o3o.github.io/saa-quiz/ (CI에는 raw.json이 없어서 커밋된 `public/data/questions.json`으로 빌드. 해설을 바꾸면 `npm run build` 후 questions.json까지 커밋)
- 원격 저장소: https://github.com/summer-o3o/saa-quiz.git (origin, main)
- Tailscale 기기끼리만: `tailscale serve` → https://<맥이름>.<tailnet>.ts.net (이 주소 하나만 쓴다. 주소가 바뀌면 localStorage 기록이 따로 저장됨)
