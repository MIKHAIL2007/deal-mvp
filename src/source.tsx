import { BookOpen, ChevronDown } from "lucide-react";
import type { Memory } from "../shared/types";
export function Source({ memory: m }: { memory: Memory }) {
  return (
    <details className="source">
      <summary>
        <BookOpen size={13} />
        View source
        <ChevronDown size={12} />
      </summary>
      <div>
        <b>{m.project}</b> · {m.studio}
        <blockquote>«{m.quote}»</blockquote>
      </div>
    </details>
  );
}
