import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.flatMap((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return [
        <code key={index} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.86em] text-brass">
          {part.slice(1, -1)}
        </code>,
      ];
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return [<strong key={index}>{inline(part.slice(2, -2))}</strong>];
    }
    return part ? [<span key={index}>{part}</span>] : [];
  });
}

export function GuideMarkdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (line.startsWith("```")) {
      const fence: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) {
        fence.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      nodes.push(
        <pre key={`fence-${index}`} className="overflow-x-auto border border-border bg-muted p-4 font-mono text-xs leading-6 text-foreground">
          {fence.join("\n")}
        </pre>,
      );
      continue;
    }
    if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={index} className="pt-2 text-base text-foreground">
          {inline(line.slice(4))}
        </h3>,
      );
      index += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      nodes.push(
        <h2 key={index} className="pt-3 text-lg text-foreground">
          {inline(line.slice(3))}
        </h2>,
      );
      index += 1;
      continue;
    }
    if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
      const ordered = /^\d+\.\s/.test(line);
      const items: string[] = [];
      while (index < lines.length && (lines[index].startsWith("- ") || /^\d+\.\s/.test(lines[index]))) {
        items.push(lines[index].replace(/^(- |\d+\.\s)/, ""));
        index += 1;
      }
      const List = ordered ? "ol" : "ul";
      nodes.push(
        <List key={`list-${index}`} className={ordered ? "list-decimal space-y-2 pl-5" : "list-disc space-y-2 pl-5"}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{inline(item)}</li>
          ))}
        </List>,
      );
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !lines[index].startsWith("#") && !lines[index].startsWith("- ") && !/^\d+\.\s/.test(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    nodes.push(<p key={`p-${index}`}>{inline(paragraph.join(" "))}</p>);
  }

  return <div className="space-y-4 text-[15px] leading-7 text-foreground/90">{nodes}</div>;
}
