import Link from "next/link";
import { LabBrowser } from "@/components/lab-browser";
import { PageIntro } from "@/components/page-intro";
import { LAB_CHECKED, LAB_NOTE, labRecipes } from "@/lib/lab";

export const metadata = { title: "Lab" };

const BAYS = [
  { href: "/labs/ground", label: "Ground bay" },
  { href: "/labs/air", label: "Air bay" },
  { href: "/labs/water", label: "Water bay" },
  { href: "/labs/space", label: "Space bay" },
  { href: "/labs/humanoids", label: "Humanoid bay" },
];

const TOOLS = [
  { href: "/workbench?tool=diffdrive", label: "Differential drive" },
  { href: "/workbench?tool=uav", label: "UAV thrust" },
  { href: "/workbench?tool=costmap", label: "Nav2 costmap" },
  { href: "/workbench?tool=drive", label: "Drive sizing" },
  { href: "/workbench?tool=urdf", label: "URDF check" },
  { href: "/workbench", label: "All workbench tools" },
];

export default function LabHomePage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker={`Lab · ${labRecipes.length} recipes · checked ${LAB_CHECKED}`} title="RoboAtlas Lab">
        Build recipes with a sim-first path, a planning bill of materials, catalog stacks, and landmark papers. The 3D bays and workbench tools stay on their existing pages.
      </PageIntro>
      <p className="max-w-3xl text-sm leading-6 text-muted-foreground">{LAB_NOTE}</p>

      <section className="mt-8">
        <h2 className="text-lg">Recipes</h2>
        <LabBrowser />
      </section>

      <section className="mt-12">
        <h2 className="text-lg">3D bays</h2>
        <p className="mt-2 text-sm text-muted-foreground">Open a bay to orbit the model and check the numbers for that robot type.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {BAYS.map((bay) => (
            <li key={bay.href}>
              <Link href={bay.href} className="float-card block p-4 hover:-translate-y-0.5">
                <h3 className="text-base">{bay.label}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Existing 3D bay</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 pb-6">
        <h2 className="text-lg">Workbench tools</h2>
        <p className="mt-2 text-sm text-muted-foreground">Size the drive, hover, costmap, and model before a recipe leaves simulation.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href} className="float-card block p-4 hover:-translate-y-0.5">
                <h3 className="text-base">{tool.label}</h3>
                <p className="mt-2 text-sm text-muted-foreground">Opens the existing workbench</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
