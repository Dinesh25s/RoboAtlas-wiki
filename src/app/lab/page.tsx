import { LabApp } from "@/components/lab-app";
import { PageIntro } from "@/components/page-intro";
import { LAB_PARTS } from "@/lib/lab-data";

export const metadata = { title: "Lab" };

export default function LabHomePage() {
  return (
    <div className="mx-auto w-[min(1600px,calc(100%-1.25rem))] overflow-x-clip py-6">
      <PageIntro kicker={`Lab · ${LAB_PARTS.length} parts · five machines`} title="RoboAtlas Lab">
        Pick a mode, choose a machine, and work on the 3D stage. Every part, lesson, and quick-start points back to the catalog, the Library, and the landmark papers. Progress stays in this browser.
      </PageIntro>
      <LabApp />
    </div>
  );
}
