import { GET as llms } from "@/app/llms.txt/route";
import { resources } from "@/lib/catalog";

export function GET() {
  const base = llms();
  return base.text().then((text) => {
    const extra = [
      "",
      "## Stack notes",
      ...resources.map((resource) => `- ${resource.title}: ${resource.short_description} License ${resource.license_spdx || "not verified"}.`),
      "",
    ];
    return new Response(`${text}${extra.join("\n")}`, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  });
}
