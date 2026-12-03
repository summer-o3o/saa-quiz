#!/bin/bash
# 새 문제 묶음을 추가한 뒤: 데이터 검사 → 빌드 → 서버 반영. 폰은 다음 접속 때 자동 업데이트("새 문제가 추가됐어요").
set -eu
source "$(dirname "$0")/common.sh"
cd "$ROOT"
npm run check:data
npm run build
"$ROOT/tools/serve.sh"
url="$(ts_url)"
if [ -n "$url" ] && curl -fsS -o /dev/null "$url/data/questions.json"; then
  echo "✓ https 확인: $url/data/questions.json"
fi
