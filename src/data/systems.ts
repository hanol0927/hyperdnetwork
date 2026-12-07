import type { LucideIcon } from "lucide-react";
import {
  Archive,
  BookMarked,
  CalendarCheck,
  CircleHelp,
  Feather,
  ListChecks,
  MessageCircleQuestion,
  Sprout,
  SlidersHorizontal,
  Tag,
  Users,
} from "lucide-react";

/** 시스템 아이콘 — 관리자 편집기에서 이름으로 고를 수 있도록 문자열 키로 저장합니다. */
export const SYSTEM_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  calendar: { label: "달력", icon: CalendarCheck },
  quiz: { label: "물음표 말풍선", icon: MessageCircleQuestion },
  tag: { label: "태그", icon: Tag },
  sprout: { label: "새싹", icon: Sprout },
  feather: { label: "깃털", icon: Feather },
  book: { label: "책", icon: BookMarked },
  help: { label: "도움말", icon: CircleHelp },
  archive: { label: "보관함", icon: Archive },
  users: { label: "사람들", icon: Users },
  list: { label: "체크 목록", icon: ListChecks },
  sliders: { label: "조절 슬라이더", icon: SlidersHorizontal },
};
export const systemIcon = (key: string) => SYSTEM_ICONS[key]?.icon ?? SlidersHorizontal;

export type SystemEntry = {
  id: string;
  name: string;
  description: string;
  icon: string;
  /** 관련 명령어 id */
  command?: string;
};

export type SystemGroup = { id: string; title: string; systems: SystemEntry[] };

export const systemGroups: SystemGroup[] = [
  {
    id: "rewards",
    title: "보상 및 업적",
    systems: [
      { id: "daily", name: "데일리", description: "플레이타임에 따라 보상을 얻을 수 있는 시스템", icon: "calendar" },
      { id: "quiz", name: "퀴즈", description: "일정 시간마다 무작위로 퀴즈가 출제되는 시스템", icon: "quiz" },
      { id: "title", name: "칭호", description: "달성한 업적에 따라 칭호를 얻을 수 있는 시스템", icon: "tag" },
    ],
  },
  {
    id: "village",
    title: "마을 관리",
    systems: [
      {
        id: "auto-plant",
        name: "자동심기",
        description: "/자동심기 명령어를 사용하면 작물을 우클릭하여 수확과 심기를 동시에 진행할 수 있습니다.",
        icon: "sprout",
        command: "auto-plant",
      },
      {
        id: "village-fly",
        name: "마을비행",
        description: "/마을비행 명령어를 통해 마을 내에서 비행할 수 있습니다.",
        icon: "feather",
        command: "village-fly",
      },
    ],
  },
  {
    id: "convenience",
    title: "편의 기능",
    systems: [
      { id: "pokemon-wiki", name: "포켓몬 위키", description: "인터넷 검색 없이 인게임에서 포켓몬 정보를 확인할 수 있는 시스템", icon: "book" },
      { id: "help", name: "도움말", description: "F7을 눌러 서버 이용에 필요한 정보를 확인할 수 있는 시스템", icon: "help" },
      {
        id: "storage",
        name: "창고 및 상자 기능",
        description:
          "/창고 명령어로 개인 창고를 열 수 있으며, 상자를 열었을 때 아이템 정리와 관련된 편리한 단축키를 확인할 수 있는 시스템",
        icon: "archive",
        command: "storage",
      },
    ],
  },
  {
    id: "pokemon",
    title: "포켓몬 관리",
    systems: [
      { id: "party-preset", name: "파티 프리셋", description: "여러 포켓몬 파티를 저장하고 불러올 수 있는 시스템", icon: "users" },
      {
        id: "move-preset",
        name: "기술 프리셋",
        description: "포켓몬의 기술 구성을 저장하여 레이드와 레이팅에 맞는 기술을 별도로 관리할 수 있는 시스템",
        icon: "list",
      },
      {
        id: "pokebuilder",
        name: "포크빌더",
        description: "개체값, 성격, 노력치 등 포켓몬의 세부 설정을 한 번에 조정할 수 있는 시스템",
        icon: "sliders",
      },
    ],
  },
];

/** 시스템별 인게임 GUI 이미지 (asset id) — 창고는 GUI와 단축키 두 장 */
export const systemImages: Record<string, string[]> = {
  daily: ["systems.daily"],
  quiz: ["systems.quiz"],
  title: ["systems.title"],
  "auto-plant": ["systems.auto-plant"],
  "village-fly": ["systems.village-fly"],
  "pokemon-wiki": ["systems.pokemon-wiki"],
  help: ["systems.help"],
  storage: ["systems.storage", "systems.chest-shortcuts"],
  "party-preset": ["systems.party-preset"],
  "move-preset": ["systems.move-preset"],
  pokebuilder: ["systems.pokebuilder"],
};

export const allSystems = systemGroups.flatMap((g) => g.systems.map((s) => ({ ...s, group: g.id })));
