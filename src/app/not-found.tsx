import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonClass } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <FileQuestion className="mb-4 size-8 text-fg-3" aria-hidden />
      <h1 className="text-[28px] text-fg">문서를 찾을 수 없습니다</h1>
      <p className="mt-2 text-fg-2">주소가 바뀌었거나 아직 작성되지 않은 문서입니다. 상단 검색(Ctrl + K)으로 찾아보세요.</p>
      <Link href="/" className={buttonClass("primary", "md", "mt-8")}>
        위키 홈으로
      </Link>
    </main>
  );
}
