#!/bin/bash
set -e

# ─────────────────────────────────────────────────
# Storypath 초기 셋업 스크립트
# 순서대로 실행하세요
# ─────────────────────────────────────────────────

echo ""
echo "🚀 Storypath 셋업을 시작합니다"
echo "─────────────────────────────────────────────────"
echo ""

# ─── Step 1: .env.local 설정 ────────────────────
echo "📋 Step 1/5: Supabase 환경 변수 설정"
echo ""

if grep -q "your-supabase-url" .env.local 2>/dev/null; then
  read -p "  Supabase URL을 입력하세요: " SUPABASE_URL
  read -p "  Supabase ANON KEY를 입력하세요: " SUPABASE_ANON_KEY

  cat > .env.local << EOF
# Supabase
NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
EOF

  echo "  ✅ .env.local 설정 완료"
else
  echo "  ✅ .env.local 이미 설정됨 — 건너뜁니다"
fi

echo ""

# ─── Step 2: DB 마이그레이션 ─────────────────────
echo "📋 Step 2/5: DB 스키마 생성"
echo ""
echo "  Supabase 대시보드에서 SQL Editor를 열고"
echo "  아래 파일의 내용을 복사-붙여넣기 해주세요:"
echo ""
echo "  📄 supabase/migrations/001_initial_schema.sql"
echo ""
read -p "  DB 스키마를 적용했나요? (y/n): " DB_DONE

if [ "$DB_DONE" != "y" ]; then
  echo ""
  echo "  ⚠️  DB 스키마를 먼저 적용해 주세요"
  echo "  Supabase Dashboard > SQL Editor > New Query"
  echo "  위 파일 내용을 붙여넣고 Run 클릭"
  echo ""
  read -p "  적용 후 Enter를 눌러 계속하세요..."
fi

echo "  ✅ DB 스키마 적용 완료"
echo ""

# ─── Step 3: Storage 버킷 생성 ───────────────────
echo "📋 Step 3/5: Supabase Storage 'media' 버킷 생성"
echo ""
echo "  Supabase Dashboard > Storage > New Bucket"
echo "  - 이름: media"
echo "  - Public bucket: ✅ 켜기"
echo ""
read -p "  media 버킷을 생성했나요? (y/n): " STORAGE_DONE

if [ "$STORAGE_DONE" != "y" ]; then
  echo ""
  echo "  ⚠️  media 버킷을 먼저 생성해 주세요"
  read -p "  생성 후 Enter를 눌러 계속하세요..."
fi

echo "  ✅ Storage 버킷 생성 완료"
echo ""

# ─── Step 4: 의존성 확인 ─────────────────────────
echo "📋 Step 4/5: 의존성 설치 확인"
echo ""

if [ ! -d "node_modules" ]; then
  echo "  npm install 실행 중..."
  npm install
else
  echo "  ✅ node_modules 이미 존재 — 건너뜁니다"
fi

echo ""

# ─── Step 5: 빌드 테스트 ─────────────────────────
echo "📋 Step 5/5: 빌드 테스트"
echo ""

echo "  타입 체크 중..."
npm run typecheck
echo "  ✅ 타입 체크 통과"

echo ""
echo "  빌드 중..."
npm run build
echo "  ✅ 빌드 성공"

echo ""
echo "─────────────────────────────────────────────────"
echo "🎉 셋업 완료!"
echo ""
echo "  개발 서버 시작:  npm run dev"
echo "  브라우저 열기:   http://localhost:3000"
echo ""
echo "  PWA 아이콘 교체: public/icons/icon-192.png"
echo "                   public/icons/icon-512.png"
echo "─────────────────────────────────────────────────"
