/** 서버 규칙 — 원문 그대로 유지합니다. */
export type ServerRule = {
  id: string;
  text: string;
  /** prohibited: 금지 사항, limit: 제한 허용, required: 필수 사항 */
  kind: "prohibited" | "limit" | "required";
  /** 규칙 이해를 돕는 선택 이미지 (asset id) */
  images?: string[];
};

export const serverRules: ServerRule[] = [
  { id: "stream-title", text: "데이터 수집을 위해 방송 제목에 반드시 '하이퍼드'를 포함해 주세요.", kind: "required" },
  { id: "no-overheat", text: "찐텐 금지", kind: "prohibited" },
  { id: "no-toxic", text: "비방 플레이 금지", kind: "prohibited" },
  { id: "no-strip-mining", text: "야생에서 일자굴 채굴 금지", kind: "prohibited", images: ["rules.strip-mining"] },
  { id: "farm-limit", text: "마을 농사는 최대 2층까지 허용", kind: "limit", images: ["rules.farm-limit", "rules.compare"] },
];

/** 체육관 규칙 */
export const gymNotice = [
  "반드시 규칙을 숙지하고 규칙에 맞게 플레이해 주세요.",
  "시청자분들과 함께 읽으시는 것을 권장합니다.",
  "퍼스트 클리어 달성 이후에는 체육관 규칙과 관계없이 클리어하셔도 됩니다.",
];

export const gymCommonRules = [
  "체육관 관장과 배틀할 때 훈수를 금지합니다.",
  "체육관을 클리어한 포켓몬을 무분별하게 돌려 쓰는 것을 방지하기 위해, 클리어에 사용한 포켓몬은 교환할 수 없습니다.",
  "체육관은 노말 난이도와 익스트림 난이도로 구분되며, 퍼스트 클리어 명예는 익스트림 난이도에만 존재합니다.",
  "체육관 트레이너 및 관장과 배틀할 때는 엔트리의 첫 번째 포켓몬이 선출됩니다.",
];

export const gymBasicRules = [
  "동일 포켓몬 사용 금지",
  "동일 아이템 사용 금지",
  "엔트리 내 Z기술과 메가진화 중 하나만 사용 가능",
  "배틀 중 가방 사용 금지 (예: 회복약)",
  "다이맥스 및 테라스탈 사용 금지",
  "해당 체육관의 레벨 제한에 맞지 않는 포켓몬 사용 금지",
];

export const gymLevelExample =
  "1관장의 레벨 제한은 30레벨입니다. 따라서 36레벨에 진화하는 리자몽은 사용할 수 없습니다.";

export type BannedMoveGroup = {
  category: string;
  moves: string[];
  /** 원문에 '등'이 붙은 분류 — 나열된 기술 외에도 같은 계열 기술이 포함됩니다. */
  andMore: boolean;
};

export const bannedMoves: BannedMoveGroup[] = [
  { category: "데미지 반사 계열", moves: ["길동무", "카운터", "미러코트"], andMore: true },
  { category: "강제 교체", moves: ["날려버리기", "울부짖기"], andMore: true },
  { category: "공격 방어", moves: ["방어", "킹실드", "토치카"], andMore: true },
  { category: "수면", moves: ["하품", "버섯포자", "수면가루"], andMore: true },
  { category: "턴 지연 공격", moves: ["공중날기", "구멍파기"], andMore: true },
  {
    category: "AI 상대 고성능 기술",
    moves: ["성묘", "바톤터치", "배북", "껍질깨기", "작아지기", "사이코필드", "목숨걸기", "스텔스록", "압정뿌리기"],
    andMore: false,
  },
  { category: "공격 및 함정 설치", moves: ["비검천중파", "암석엑스"], andMore: false },
];

export const bannedAbilities = ["괴짜", "게으름", "사이코메이커", "여왕의위엄", "비비드바디", "테일아머"];

export const bugItems = [{ name: "풍선", asset: "gym.banned-balloon" }];

export const gymScreenshots = [
  "gym.overview",
  "gym.leader",
  "gym.battle-start",
  "gym.entry",
  "gym.level-limit",
];
