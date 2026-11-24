# HYPERD NETWORK 공식 위키

마인크래프트 포켓몬 서버 **하이퍼드 네트워크**의 공식 위키입니다.
Next.js(App Router) · TypeScript · Tailwind CSS v4 · Motion · Anime.js · Radix UI · Lucide 기반입니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

`dev`/`build` 전에 `scripts/scan-assets.mjs`가 자동으로 실행되어 `public/images`의 실제 파일을 확인합니다.

## 폴더 구조

```text
src/
├── app/                    페이지 (라우트)
│   ├── page.tsx            홈
│   ├── rules/ gym-rules/ commands/ items/ contents/ systems/
│   ├── rewards/api|pokedex/
│   └── dev/assets/         Asset Inventory (내비게이션 미노출)
├── components/
│   ├── layout/             헤더·사이드바·목차·검색(Ctrl/⌘+K)·테마
│   ├── media/              AssetImage, ImagePlaceholder, HeroImage, ContentThumbnail,
│   │                       ItemImage, ScreenshotGallery, ImageLightbox, ComparisonImage
│   ├── home/               히어로(Anime.js 라인), 오픈 카운트다운(Anime.js 숫자 전환)
│   └── ui/                 Button, Badge, Callout, Section, Skeleton, EmptyState …
├── data/                   ★ 위키 내용은 모두 여기서 수정합니다
│   ├── navigation.ts       사이드바 메뉴·순서(이전/다음 문서도 이 순서)
│   ├── site.ts             서버 오픈 일시·셧다운 시간·시트 주소
│   ├── rules.ts            서버 규칙·체육관 규칙·금지 기술/특성/아이템
│   ├── commands.ts         명령어
│   ├── items.ts            아이템 (공통 아이템 목록 + 상세 문서)
│   ├── contents.ts         콘텐츠 18종
│   ├── systems.ts          시스템
│   ├── api-rewards.ts      API 보상·상자 구성품
│   ├── assets.ts           이미지 중앙 설정 (경로·대체 텍스트·용도·권장 규격)
│   └── sheets-snapshot.ts  Google Sheets 연동 실패 시 사용하는 저장본
└── lib/sheets.ts           Google Sheets 연동·파서
```

새 콘텐츠·아이템·명령어는 `src/data`의 배열에 항목을 추가하면 목록, 상세 페이지, 통합 검색, 사이트맵, 이미지 슬롯에 자동으로 반영됩니다.
제공되지 않은 정보는 `null`로 두면 화면에 **정보 추가 예정**으로 표시됩니다.

## 이미지 추가

1. 개발 서버에서 `/dev/assets`를 열어 필요한 이미지, 권장 비율과 해상도, 파일 경로를 확인합니다.
2. 안내된 경로(예: `public/images/contents/raid-den/thumbnail.webp`)에 파일을 넣습니다.
3. `npm run dev`를 다시 시작하거나 `npm run assets:scan`을 실행하면 플레이스홀더가 실제 이미지로 바뀝니다.

- 파일명을 바꾸려면 `src/data/assets.ts`의 `src`만 수정하면 됩니다.
- **선택 이미지**(규칙 사례, 명령어 실행 화면, 시스템 GUI 등)는 등록 전에는 실제 서비스 화면에 아무것도 표시되지 않습니다. 개발 환경에서는 플레이스홀더로 위치를 보여줍니다.
- 아이템 이미지는 픽셀 아트 보간 없이(`image-rendering: pixelated`) 표시됩니다. 같은 아이템 이미지는 아이템 도감과 API 보상 상자가 함께 씁니다.
- 배포 환경에서 Asset Inventory를 열려면 `ASSET_INVENTORY=1`을 설정하세요.

## 도감 보상 (Google Sheets)

`/rewards/pokedex` 페이지는 공개 스프레드시트의 `도감 보상` 시트를 CSV로 서버에서 읽어 10분마다 갱신합니다.
시트는 **빈 행으로 구분된 블록**으로 읽습니다. 블록의 첫 행은 달성 조건, 그 아래 행은 해당 열의 보상입니다. 이 구조만 유지하면 행이나 열을 추가해도 그대로 반영됩니다.
시트 접근에 실패하면 `sheets-snapshot.ts`의 저장본을 표시하고 원본 링크를 안내합니다.

## 폰트

`Bithumb Gothic Original`은 **SIL Open Font License 1.1**로 배포된 폰트입니다(Copyright © 2026 Bithumb Co., Ltd.). 원본 TTF는 `public/fonts/`에 있으며, 서비스에는 같은 파일을 무손실 WOFF2로 변환한 `src/app/fonts/`의 파일을 `next/font/local`로 제공합니다. 외부 CDN은 사용하지 않습니다.
제공된 파일은 **Bold Italic 단일 굵기**입니다. 그래서 브라우저가 굵기를 합성하지 않도록 `font-synthesis: none`을 적용했습니다. 폰트에 없는 일부 글자(`神`, `⌘` 등)는 시스템 한글 폰트로 표시됩니다.

## 명령어 데이터

`src/data/commands.ts`의 각 명령어는 다음 필드를 가집니다.

- `syntax`: 화면에 표시하는 사용 구조입니다. `[슬롯 번호]`처럼 대괄호로 감싼 부분은 직접 입력하는 값입니다.
- `copy`: 오른쪽 복사 버튼이 복사하는 텍스트입니다. 인자가 있는 명령어는 이름과 공백까지만 복사합니다.
- `examples`: 사용 예시입니다. 예시마다 복사 버튼이 따로 붙습니다.

## 외부 라이브러리 적용 현황

- **Originkit — 미적용.** React/Next.js 소스는 originkit.dev 계정의 API 키(`cmp_live_…`)로 MCP 서버에서 받아야 하며, 하루 10회까지만 받을 수 있습니다. 공개 저장소나 npm 패키지, 사이트에 명시된 라이선스는 확인되지 않았습니다. 히어로 배경, 브랜드 그라데이션, 카드, 페이지 전환은 직접 구현한 컴포넌트를 사용합니다.
- **Bklit — 미적용.** 차트로 보여줄 실제 서버 통계가 아직 없습니다. 통계가 생기면 `src/data/stats.ts`에 출처와 함께 채우고, Bklit 설치 문서(https://bklit.com/docs/installation)에 따라 차트를 추가하세요. 더미 데이터는 넣지 않습니다.
- **Motion:** `LazyMotion` + `m` 컴포넌트를 사용하며, 기능 번들(`domMax`)은 비동기로 로드됩니다. 새 컴포넌트에서도 `motion.*` 대신 `m.*`를 사용하세요(strict 모드).

## 환경 변수

| 이름 | 용도 |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | 배포 도메인 (메타데이터, 사이트맵) |
| `ASSET_INVENTORY` | `1`이면 배포 환경에서도 `/dev/assets` 열림 |
