import type { Metadata } from "next";
import { DocPage } from "@/components/layout/doc-page";
import { contents } from "@/data/contents";
import { ContentsExplorer } from "./contents-explorer";

export const metadata: Metadata = {
  title: "콘텐츠",
  description: "전투 및 모험, 수집 및 성장, 생활 및 재화, 꾸미기 및 커뮤니티 콘텐츠를 확인하세요.",
};

export default function ContentsPage() {
  return (
    <DocPage
      href="/contents"
      title="콘텐츠"
      description={`하이퍼드 네트워크의 콘텐츠 ${contents.length}종을 분류별로 확인하세요.`}
      wide
      hideToc
    >
      <ContentsExplorer />
    </DocPage>
  );
}
