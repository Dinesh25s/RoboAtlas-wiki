import Link from "next/link";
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

export default function LabHomePage() {
  return (
    <div className="shell py-10">
      <PageIntro kicker={`Lab · ${labRecipes.length} recipes · checked ${LAB_CHECKED}`} title="Build from a recipe, then check the catalog">
        Each recipe opens a studio with a 3D bench, assembly, wiring notes, a bill of materials, a PID tuner, and the catalog stacks, books, and papers that belong with the build. {LAB_NOTE}
      </PageIntro>
      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {labRecipes.map((recipe) => (
          <li key={recipe.id}>
            <Link href={`/lab/${recipe.id}`} className="float-card block h-full p-5 hover:-translate-y-0.5">
              <p className="font-mono text-xs text-muted-foreground">{recipe.domain} · {recipe.difficulty} · {recipe.time}</p>
              <h2 className="mt-2 text-xl">{recipe.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{recipe.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-12 pb-8">
        <h2 className="text-2xl">3D bays</h2>
        <p className="mt-2 text-sm text-muted-foreground">The original domain bays stay available for wheel, thrust, buoyancy, delay, and balance checks.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {BAYS.map((bay) => (
            <li key={bay.href}>
              <Link href={bay.href} className="float-card block p-4 hover:-translate-y-0.5">
                <h3 className="text-base">{bay.label}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
