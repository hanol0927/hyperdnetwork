/**
 * 원본 데이터(src/data/*)를 편집 가능한 데이터 묶음 형태로 모은 기본값.
 * 관리자가 아무것도 바꾸지 않았다면 사이트는 이 값을 그대로 보여줍니다.
 */
import type { SiteDataSet } from "@/lib/data/types";
import { bannedAbilities, bannedMoves, bugItems, gymBasicRules, gymCommonRules, gymLevelExample, gymNotice, serverRules } from "./rules";
import { commands } from "./commands";
import { contents, featuredContentIds } from "./contents";
import { catalogByKey, itemCatalog, wikiItems } from "./items";
import { systemGroups } from "./systems";
import { boxes, ownerApiTiers, playerApiTiers, type BoxId } from "./api-rewards";
import { schedule, site } from "./site";

export const defaultData: SiteDataSet = {
  site: {
    heroLine1: site.heroLines[0],
    heroLine2: site.heroLines[1],
    openAt: schedule.openAt,
    openLabel: schedule.openLabel,
    shutdownFrom: schedule.shutdown.from,
    shutdownTo: schedule.shutdown.to,
    featured: featuredContentIds,
  },
  serverRules: serverRules.map((r) => ({ id: r.id, text: r.text, kind: r.kind, images: r.images })),
  gymNotice,
  gymCommonRules,
  gymBasicRules,
  gymLevelExample,
  bannedMoves: bannedMoves.map((g) => ({ ...g, moves: [...g.moves] })),
  bannedAbilities,
  bugItems: bugItems.map((b) => ({ id: b.asset === "gym.banned-balloon" ? "balloon" : b.name, name: b.name })),
  commands: commands.map((c) => ({
    id: c.id,
    syntax: c.syntax,
    description: c.description,
    copy: c.copy,
    args: c.args ?? [],
    examples: c.examples ?? [],
    command: c.command,
  })),
  contents: contents.map((c) => ({ ...c, players: c.players ?? "" })),
  items: wikiItems.map((w) => ({ key: w.key, name: catalogByKey[w.key].name })),
  catalog: itemCatalog.filter((i) => !wikiItems.some((w) => w.key === i.key)).map((i) => ({ key: i.key, name: i.name })),
  systems: systemGroups.flatMap((g) =>
    g.systems.map((s) => ({ id: s.id, group: g.id, name: s.name, description: s.description, icon: s.icon, command: s.command ?? "" })),
  ),
  playerApiTiers,
  ownerApiTiers,
  boxContents: Object.fromEntries(
    Object.values(boxes).map((b) => [b.id, (b.contents ?? []).map((c) => ({ key: c.key, qty: c.qty ?? null }))]),
  ) as Record<BoxId, { key: string; qty: number | null }[]>,
  boxNames: Object.fromEntries(Object.values(boxes).map((b) => [b.id, b.name])) as Record<BoxId, string>,
};
