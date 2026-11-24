export const site = {
  name: "HYPERD NETWORK",
  nameKo: "하이퍼드 네트워크",
  title: "하이퍼드 네트워크 공식 위키",
  description:
    "마인크래프트 포켓몬 서버 하이퍼드 네트워크의 공식 위키. 서버 규칙, 명령어, 아이템, 콘텐츠, 시스템과 보상 정보를 확인하세요.",
  heroLines: ["하이퍼드에서 시작하는 새로운 모험.", "당신의 모험에 필요한 모든 정보를 만나보세요."],
  // 배포 도메인이 정해지면 NEXT_PUBLIC_SITE_URL 로 지정하세요.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const schedule = {
  /** 서버 오픈: 2026.12.13 (일) 16:00 KST */
  openAt: "2026-12-13T16:00:00+09:00",
  openLabel: "2026.12.13 (일) 16:00",
  shutdown: { from: "08:00", to: "16:00" },
  timezone: "KST",
};

export const rewardSheet = {
  id: "1WmddBRb-J4EIHo0xTkKTgjTCIhLBfTxPL_GtQx63QPA",
  url: "https://docs.google.com/spreadsheets/d/1WmddBRb-J4EIHo0xTkKTgjTCIhLBfTxPL_GtQx63QPA/edit?usp=sharing",
  title: "하이퍼드 클리어 및 수집 보상 정리",
};
