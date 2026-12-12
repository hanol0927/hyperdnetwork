import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CircleAlert, ExternalLink } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { Callout, Section } from "@/components/ui/primitives";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { discordConfigured } from "@/lib/discord";
import { getStore, storageMode } from "@/lib/store/server";
import { AssetInventory } from "@/app/dev/assets/inventory";
import { LoginForm } from "./login-form";
import { DataEditButton } from "@/components/admin/data-editor";
import { SCHEMAS } from "@/lib/data/schemas";
import type { DatasetKey } from "@/lib/data/types";

export const metadata: Metadata = { title: "관리자", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** 화면에서 쓰지 않는 데이터 묶음 (API 보상은 하이퍼드 시트지에서 자동으로 불러옴) */
const HIDDEN_DATASETS = new Set<DatasetKey>(["bugItems", "playerApiTiers", "ownerApiTiers", "boxContents", "boxNames", "catalog"]);

function Status({ ok, label, detail }: { ok: boolean; label: string; detail: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-3.5">
      {ok ? <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" aria-hidden /> : <CircleAlert className="mt-1 size-4 shrink-0 text-warning" aria-hidden />}
      <div className="min-w-0">
        <p className="text-fg">{label}</p>
        <p className="text-[14px] text-fg-2">{detail}</p>
      </div>
    </li>
  );
}

export default async function AdminPage() {
  if (!(await isAdmin()))
    return (
      <DocPage href="/admin" title="관리자 로그인" description="위키 관리자만 접근할 수 있습니다." hideToc>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <Callout tone="warning" title="관리자 비밀번호가 설정되지 않았습니다">
            Vercel 프로젝트의 환경 변수에 ADMIN_PASSWORD 를 추가한 뒤 다시 배포해 주세요.
          </Callout>
        )}
      </DocPage>
    );

  const mode = storageMode();
  const discord = discordConfigured();
  const store = await getStore();
  const textEdits = Object.keys(store.contents).length + Object.keys(store.items).length;

  return (
    <DocPage href="/admin" title="관리자 대시보드" description="이미지 등록, 텍스트 수정, 패치노트 작성을 관리합니다." wide hideToc>
      <Section id="status" title="연결 상태">
        <ul className="divide-y divide-line border-y border-line">
          <Status
            ok={mode !== "none"}
            label="이미지·데이터 저장소"
            detail={
              mode === "blob"
                ? "Vercel Blob에 연결되어 있습니다."
                : mode === "local"
                  ? "로컬 개발 모드: .data/ 와 public/uploads/ 에 저장합니다."
                  : "연결되지 않았습니다. Vercel → Storage → Blob 저장소를 만들어 이 프로젝트에 연결하면 BLOB_READ_WRITE_TOKEN 이 자동으로 추가됩니다."
            }
          />
          <Status ok={discord.webhook} label="디스코드 웹후크" detail={discord.webhook ? "DISCORD_WEBHOOK_URL 이 설정되어 있습니다." : "DISCORD_WEBHOOK_URL 환경 변수를 추가해 주세요."} />
          <Status ok={discord.role} label="트레이너 역할 멘션" detail={discord.role ? "DISCORD_TRAINER_ROLE_ID 가 설정되어 있습니다." : "DISCORD_TRAINER_ROLE_ID 에 트레이너 역할 ID(숫자)를 넣어 주세요."} />
        </ul>
      </Section>

      <Section id="how" title="사용 방법">
        <ul className="flex flex-col gap-2 text-fg-2">
          <li>· 화면 아래 관리자 막대에서 <strong className="text-fg">편집 모드</strong>를 켜면, 모든 페이지의 이미지 자리에 파일을 끌어다 놓아 등록·교체할 수 있습니다.</li>
          <li>· 콘텐츠 상세의 <strong className="text-fg">개요</strong>(이름 · 정보 수정 버튼), 아이템 상세의 <strong className="text-fg">설명·사용 방법</strong> 아래에 수정 버튼이 나타납니다.</li>
          <li>
            · <Link href="/patch-notes#write" className="text-primary underline underline-offset-4">패치노트</Link>를 새로 쓰면 디스코드 채널에 트레이너 역할 멘션 알림이 갑니다. ({store.patchNotes.length}개 작성됨)
          </li>
          <li>· 지금까지 수정한 텍스트 {textEdits}건, 등록한 이미지 {Object.keys(store.images).length}장</li>
        </ul>
      </Section>

      <Section id="data" title="데이터 편집" description="각 페이지의 편집 버튼과 같은 편집기입니다. 저장하면 사이트 전체에 바로 반영됩니다.">
        <ul className="divide-y divide-line border-y border-line">
          {(Object.keys(SCHEMAS) as DatasetKey[]).filter((k) => !HIDDEN_DATASETS.has(k)).map((k) => (
            <li key={k} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="text-fg">{SCHEMAS[k].title}</span>
                {k in store.data && <span className="ml-2 rounded-[5px] bg-primary-tint px-1.5 py-0.5 text-[11px] text-primary">수정됨</span>}
              </span>
              <DataEditButton dataset={k} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="images" title="이미지 관리" description="모든 이미지 자리 목록입니다. 미리보기 칸에 파일을 끌어다 놓으면 바로 등록됩니다.">
        <AssetInventory />
        <p className="mt-3 flex items-center gap-1 text-[13px] text-fg-2">
          <ExternalLink className="size-3.5" aria-hidden /> 등록한 이미지는 저장 즉시 사이트에 반영됩니다.
        </p>
      </Section>
    </DocPage>
  );
}
