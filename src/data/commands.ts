export type Command = {
  id: string;
  /** 원문 명령어 표기 (검색·참조용) */
  command: string;
  /** 사용 구조 — 대괄호 부분이 직접 입력할 인자입니다. */
  syntax: string;
  /** 인자 설명 (원문에 근거한 범위만) */
  args?: { name: string; note: string }[];
  /** 명령어 복사 버튼이 복사하는 텍스트 — 인자가 있으면 이름과 공백까지만 */
  copy: string;
  description: string;
  /** 사용 예시 (각각 복사 가능) */
  examples?: string[];
  /** 실행 결과 이미지 (선택) */
  image?: string;
};

export const commands: Command[] = [
  {
    id: "pb",
    command: "/pb 1~6",
    syntax: "/pb [슬롯 번호]",
    args: [{ name: "슬롯 번호", note: "파티 슬롯 1~6" }],
    copy: "/pb ",
    examples: ["/pb 1", "/pb 6"],
    description: "지정한 파티 슬롯의 포켓몬을 포켓몬북 형태의 아이템으로 변환합니다.",
    image: "commands.pb",
  },
  { id: "village", command: "/마을", syntax: "/마을", copy: "/마을", description: "상세 설명 추가 예정", image: "commands.village" },
  { id: "night-vision", command: "/야투", syntax: "/야투", copy: "/야투", description: "야간투시 효과를 얻습니다.", image: "commands.night-vision" },
  { id: "storage", command: "/창고", syntax: "/창고", copy: "/창고", description: "개인 창고를 바로 엽니다.", image: "commands.storage" },
  {
    id: "whisper",
    command: "/귓 (닉네임)",
    syntax: "/귓 [닉네임]",
    args: [{ name: "닉네임", note: "귓속말을 받을 플레이어 닉네임" }],
    copy: "/귓 ",
    description: "특정 플레이어에게 귓속말을 보냅니다.",
    examples: ["/귓 플레이어닉네임"],
  },
  {
    id: "trash",
    command: "/쓰레기통", syntax: "/쓰레기통",
    copy: "/쓰레기통",
    description: "필요 없는 아이템을 버릴 수 있는 쓰레기통을 엽니다.",
    image: "commands.trash",
  },
  {
    id: "auto-plant",
    command: "/자동심기", syntax: "/자동심기",
    copy: "/자동심기",
    description: "작물을 우클릭하여 수확과 심기를 동시에 진행합니다.",
    image: "commands.auto-plant",
  },
  {
    id: "village-fly",
    command: "/마을비행", syntax: "/마을비행",
    copy: "/마을비행",
    description: "마을 내에서 비행할 수 있습니다.",
    image: "commands.village-fly",
  },
];
