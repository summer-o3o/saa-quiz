# saa-quiz — SAA-C03 기출 연습 사이트

## 구조
- 정적 사이트: Vite + React + TypeScript + Tailwind CSS v4, 해시 라우터, zustand(+localStorage), motion, vite-plugin-pwa
- 문제 원본: `~/Desktop/workspace/aws-course/test/자격증 기출.pdf` (Q1~Q725). **aws-course 폴더는 읽기만 한다. 옮기거나 고치지 않는다.**
- `tools/extract_pdf.py` → `tools/raw/raw.json`(PDF 원문, git 제외) + `public/data/img/`(그림)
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
- 용어는 AWS 한국어 공식 문서 표기 "한국어(영어)"로, 줄임말은 "한국어(영어 전체, 줄임말)". 표기는 `aws-course/notes/용어집.md`를 따른다. 원래 영어로 부르는 서비스 이름은 영어 그대로.
- 쉬운 한국어, 짧은 문장. 독자는 AWS를 처음 배우는 프론트엔드 개발자.
- 최근 바뀐 숫자 규칙: 최근 2년 안에 바뀐 한도는 최신 값과 예전 값을 함께 쓴다. "최대 50TB (2025년 12월 변경, 예전 5TB). 시험 보기에 50TB가 없으면 5TB를 골라요."
  - S3 객체 50TB(예전 5TB), SQS 메시지 1,024KB(2025-08, 예전 256KB), Kinesis 레코드 10MiB(2025-10, 예전 1MiB), Aurora 256TB(2025-07, 예전 128TB), Aurora Global Database 보조 리전 10개(2025-05, 예전 5개), gp3 80,000 IOPS·2,000MiB/s·64TiB(2025-09, 예전 16,000·1,000·16TiB)
- 서비스 종료·신규 가입 중단 규칙: 문제에서 빼지 않고 "참고: 언제부터 새 고객이 쓸 수 없음, 대신 쓰는 서비스" 한 줄 + "시험에는 여전히 나올 수 있음".
  - Snowball Edge(2025-11 새 주문 불가 → DataSync 등), S3 Object Lambda(2025-10), 단독형 S3 Glacier 볼트·볼트 잠금(2025-10 → S3 Glacier 스토리지 클래스·객체 잠금)
- SMS MFA는 지원 종료(보기에 나오면 오답).

## 정답 판단
- AWS 공식 문서 기준. PDF 정답과 다르면 `pdfMismatch` + 근거 링크, 확신이 낮으면 `ambiguous`.
- 문제·보기 문장은 PDF에서 스크립트로 뽑고 `tools/normalize.ts`가 띄어쓰기·줄바꿈만 자동으로 다듬는다.

## 실전 모드
- 기본 130분 (한국어 시험은 ESL +30분 미적용). 설정 선택지는 130분 / 160분(영어 시험 연습용)만. 시간 배분: 문제당 약 2분, 100분 안에 1회독 + 30분 깃발 문제 다시 보기 (`src/logic/pace.ts`).
- 저장 형식 v2: v1의 160분 설정을 130분으로 옮김 (`migrateProgress`). 기록은 지우지 않는다.

## 배포
- GitHub Pages: main에 push하면 `.github/workflows/pages.yml`이 빌드·배포 → https://summer-o3o.github.io/saa-quiz/ (CI에는 raw.json이 없어서 커밋된 `public/data/questions.json`으로 빌드. 해설을 바꾸면 `npm run build` 후 questions.json까지 커밋)
- 원격 저장소: https://github.com/summer-o3o/saa-quiz.git (origin, main)
- Tailscale 기기끼리만: `tailscale serve` → https://<맥이름>.<tailnet>.ts.net (이 주소 하나만 쓴다. 주소가 바뀌면 localStorage 기록이 따로 저장됨)
