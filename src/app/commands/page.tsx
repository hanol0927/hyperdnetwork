import type { Metadata } from "next";
import { DocPage } from "@/components/layout/doc-page";
import { Section } from "@/components/ui/primitives";
import { CommandTable } from "./command-table";
import { DataEditButton } from "@/components/admin/data-editor";

export const metadata: Metadata = {
  title: "명령어",
  description: "하이퍼드 네트워크에서 사용할 수 있는 명령어와 설명입니다.",
};

export default function CommandsPage() {
  return (
    <DocPage href="/commands" title="명령어" description="편리한 서버 이용을 위한 명령어입니다. 복사 버튼으로 바로 붙여넣을 수 있습니다." wide>
      <Section id="commands" title="명령어 목록" actions={<DataEditButton dataset="commands" />}>
        <CommandTable />
      </Section>
    </DocPage>
  );
}
