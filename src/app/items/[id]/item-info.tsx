"use client";

import { useAdmin } from "@/components/admin/admin-context";
import { EditableText } from "@/components/admin/editable-text";

type Field = { field: "description" | "usage" | "acquisition"; label: string; value: string | null; original: string | null };

/** 아이템 정보 — 값이 하나도 없으면 한 줄 안내, 편집 모드에서는 항상 세 칸을 보여줍니다. */
export function ItemInfoFields({ id, fields }: { id: string; fields: Field[] }) {
  const { editing } = useAdmin();
  if (!editing && !fields.some((f) => f.value))
    return <p className="text-fg-3">상세 설명, 사용 방법, 획득 방법은 정보 추가 예정입니다.</p>;
  return (
    <dl className="divide-y divide-line border-y border-line">
      {fields.map((f) => (
        <div key={f.field} className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
          <dt className="text-[14px] text-fg-3">{f.label}</dt>
          <dd className="text-fg">
            <EditableText kind="item" id={id} field={f.field} label={f.label} value={f.value} original={f.original} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
