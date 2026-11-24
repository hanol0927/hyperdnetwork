import type { Metadata } from "next";
import { RewardSheetPage } from "@/components/pages/reward-sheet";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "도감 보상",
  description: "포켓몬 도감 달성률에 따라 지급되는 보상입니다.",
};

export default function Page() {
  return <RewardSheetPage sheet="pokedex" />;
}
