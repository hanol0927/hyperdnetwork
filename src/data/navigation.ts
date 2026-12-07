import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Box,
  Coins,
  Gamepad2,
  Home,
  Megaphone,
  Settings2,
  ShieldCheck,
  Swords,
  Terminal,
} from "lucide-react";

export type NavItem = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export type NavGroup = {
  id: string;
  title: string;
  items: NavItem[];
};

export const navigation: NavGroup[] = [
  {
    id: "start",
    title: "시작하기",
    items: [
      { href: "/", title: "홈", description: "하이퍼드 네트워크 공식 위키", icon: Home },
      { href: "/patch-notes", title: "패치노트", description: "서버 업데이트 소식", icon: Megaphone },
      { href: "/rules", title: "서버 규칙", description: "서버에서 지켜야 할 기본 규칙", icon: ShieldCheck },
      { href: "/gym-rules", title: "체육관 규칙", description: "체육관 도전 전 반드시 확인할 규칙", icon: Swords },
      { href: "/commands", title: "명령어", description: "편리한 서버 이용을 위한 명령어", icon: Terminal },
    ],
  },
  {
    id: "guide",
    title: "게임 가이드",
    items: [
      { href: "/items", title: "아이템", description: "서버 전용 아이템 도감", icon: Box },
      { href: "/contents", title: "콘텐츠", description: "전투, 수집, 생활, 커뮤니티 콘텐츠", icon: Gamepad2 },
      { href: "/systems", title: "시스템", description: "서버 편의 기능과 관리 시스템", icon: Settings2 },
    ],
  },
  {
    id: "rewards",
    title: "보상 안내",
    items: [
      { href: "/rewards/api", title: "API 보상", description: "플레이어·서버장 API 보상과 상자 구성품", icon: Coins },
      { href: "/rewards/pokedex", title: "도감 보상", description: "도감 달성률별 보상", icon: BookOpen },
    ],
  },
];

export const flatNav: NavItem[] = navigation.flatMap((g) => g.items);

export function findNav(pathname: string) {
  // 상세 페이지(/items/xxx)는 상위 문서를 활성화합니다.
  const exact = flatNav.find((i) => i.href === pathname);
  if (exact) return exact;
  return flatNav
    .filter((i) => i.href !== "/" && pathname.startsWith(i.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

export function groupOf(href: string) {
  return navigation.find((g) => g.items.some((i) => i.href === href));
}

export function prevNext(href: string) {
  const idx = flatNav.findIndex((i) => i.href === href);
  return {
    prev: idx > 0 ? flatNav[idx - 1] : undefined,
    next: idx >= 0 && idx < flatNav.length - 1 ? flatNav[idx + 1] : undefined,
  };
}
