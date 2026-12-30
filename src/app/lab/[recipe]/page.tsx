import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LabStudio } from "@/components/lab-studio";
import { domainLabel, getRecipe, labRecipes } from "@/lib/lab";

export function generateStaticParams() {
  return labRecipes.map((recipe) => ({ recipe: recipe.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ recipe: string }> }) {
  const { recipe } = await params;
  return { title: getRecipe(recipe)?.title || "Lab recipe" };
}

export default async function LabRecipePage({ params }: { params: Promise<{ recipe: string }> }) {
  const { recipe: recipeId } = await params;
  const recipe = getRecipe(recipeId);
  if (!recipe) notFound();

  return (
    <div className="shell py-10">
      <Breadcrumb items={[{ href: "/lab", label: "Lab" }, { label: recipe.title }]} />
      <header className="border-b border-border pb-5">
        <p className="font-mono text-xs text-muted-foreground">
          {domainLabel(recipe.domain)} · {recipe.difficulty} · {recipe.time}
        </p>
        <h1 className="mt-2 text-[2rem] leading-tight">{recipe.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{recipe.goal}</p>
      </header>
      <LabStudio recipe={recipe} />
    </div>
  );
}
