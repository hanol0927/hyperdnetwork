/**
 * 콘텐츠 데이터 — 설명은 원문 그대로입니다.
 * 태그와 참여 인원은 원문 설명에 근거가 있는 경우에만 지정합니다.
 */

export type ContentCategory = "battle" | "growth" | "life" | "community";

export const contentCategories: { id: ContentCategory; title: string }[] = [
  { id: "battle", title: "전투 및 모험" },
  { id: "growth", title: "수집 및 성장" },
  { id: "life", title: "생활 및 재화" },
  { id: "community", title: "꾸미기 및 커뮤니티" },
];

export type Content = {
  id: string;
  name: string;
  category: ContentCategory;
  description: string;
  /** 원문 근거가 있는 태그만 */
  tags: string[];
  /** 참여 인원 — 원문에 명시된 경우만 */
  players: string | null;
};

export const contents: Content[] = [
  // 전투 및 모험
  { id: "gym-battle", name: "체육관 도전", category: "battle", description: "체육관 관장과 전투하는 PvE 콘텐츠", tags: ["PvE"], players: null },
  { id: "raid-den", name: "레이드굴", category: "battle", description: "최대 4인이 도전할 수 있는 일반 포켓몬 포획 콘텐츠", tags: ["CO-OP", "포획"], players: "최대 4인" },
  { id: "dynamax-adventure", name: "다이맥스 어드벤처", category: "battle", description: "최대 4인이 도전할 수 있는 전설 포켓몬 포획 콘텐츠", tags: ["CO-OP", "포획"], players: "최대 4인" },
  { id: "rating", name: "레이팅", category: "battle", description: "다른 플레이어와 배틀할 수 있는 PvP 콘텐츠", tags: ["PvP"], players: null },
  { id: "battle-factory", name: "배틀 팩토리", category: "battle", description: "대여 포켓몬으로 진행하는 1인 PvE 로그라이크 콘텐츠", tags: ["PvE", "SOLO", "로그라이크"], players: "1인" },
  { id: "story-mode", name: "스토리 모드", category: "battle", description: "1인으로 진행하는 스토리 모험 콘텐츠", tags: ["SOLO"], players: "1인" },
  { id: "mega-raid", name: "폭주 메가진화 레이드", category: "battle", description: "최대 4인이 도전할 수 있는 핵앤슬래시 레이드 콘텐츠", tags: ["CO-OP", "핵앤슬래시"], players: "최대 4인" },
  // 수집 및 성장
  { id: "pokedex", name: "포켓몬 도감", category: "growth", description: "도감을 등록하여 보상을 얻는 수집 콘텐츠", tags: ["수집"], players: null },
  { id: "enhancement", name: "강화", category: "growth", description: "메가스톤을 강화하여 강해질 수 있는 성장 콘텐츠", tags: ["성장"], players: null },
  { id: "proficiency", name: "숙련도", category: "growth", description: "생활 활동과 연계하여 스킬을 해금하는 성장 콘텐츠", tags: ["성장", "생활"], players: null },
  // 생활 및 재화
  { id: "quests", name: "의뢰", category: "life", description: "일일 퀘스트 형태의 재화 수급 콘텐츠", tags: ["생활", "재화"], players: null },
  { id: "fishing", name: "낚시", category: "life", description: "미니게임을 통해 물고기를 얻는 재화 수급 콘텐츠", tags: ["생활", "재화", "미니게임"], players: null },
  { id: "cooking", name: "요리", category: "life", description: "리듬 게임으로 요리를 만들고 판매하는 재화 수급 콘텐츠", tags: ["생활", "재화", "리듬 게임"], players: null },
  { id: "game-corner", name: "게임 코너", category: "life", description: "룰렛을 비롯한 다양한 카지노 게임 콘텐츠", tags: ["카지노"], players: null },
  // 꾸미기 및 커뮤니티
  { id: "cosmetics", name: "치장", category: "community", description: "플레이어를 꾸밀 수 있는 코디 콘텐츠", tags: ["꾸미기"], players: null },
  { id: "hypergram", name: "하이퍼그램", category: "community", description: "서로의 이야기를 공유할 수 있는 SNS 콘텐츠", tags: ["커뮤니티"], players: null },
  { id: "pokemon-paint", name: "포켓몬 색칠", category: "community", description: "자유롭게 포켓몬을 색칠하는 꾸미기 콘텐츠", tags: ["꾸미기"], players: null },
  { id: "pixel-paint", name: "그림 색칠", category: "community", description: "도트를 찍어 원하는 그림을 그릴 수 있는 콘텐츠", tags: ["꾸미기"], players: null },
];

/** 홈의 주요 콘텐츠 (순서 유지) */
export const featuredContentIds = ["pokedex", "gym-battle", "raid-den", "dynamax-adventure", "rating", "battle-factory"];

/** 콘텐츠 상세 페이지의 선택 이미지 슬롯 */
export const contentDetailSlots = [
  { suffix: "howto", label: "이용 방법 스크린샷" },
  { suffix: "play", label: "플레이 화면" },
  { suffix: "reward", label: "보상 화면" },
] as const;
