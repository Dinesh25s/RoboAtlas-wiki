import booksJson from "@/data/books.json";
import { getResource, resourcesBySlugs, type Resource } from "@/lib/catalog";
import { getRecipe, labRecipes, type LabRecipe } from "@/lib/lab";

export type BookShelfId = (typeof booksJson.shelves)[number]["id"];
export type ShelfBook = (typeof booksJson.books)[number];

export const BOOKS_CHECKED = booksJson.checked;
export const BOOKS_NOTE = booksJson.note;
export const BOOK_SHELVES = booksJson.shelves as Array<{ id: BookShelfId; label: string }>;
export const shelfBooks = booksJson.books as ShelfBook[];

export function getBook(id: string) {
  return shelfBooks.find((book) => book.id === id);
}

export function booksForDomain(domain: string) {
  return shelfBooks.filter((book) => book.domains.includes(domain));
}

export function featuredBooks() {
  const ids = ["modern-robotics", "planning-algorithms", "underactuated-robotics", "feedback-systems", "state-estimation-barfoot", "reinforcement-learning-sutton"];
  return ids.map((id) => getBook(id)).filter((book): book is ShelfBook => Boolean(book));
}

export function bookStacks(book: ShelfBook): Resource[] {
  return resourcesBySlugs(book.stackIds);
}

export function bookRecipes(book: ShelfBook): LabRecipe[] {
  return book.recipeIds
    .map((id) => getRecipe(id))
    .filter((recipe): recipe is LabRecipe => Boolean(recipe));
}

export function bookReadUrl(book: ShelfBook) {
  return "readUrl" in book && typeof book.readUrl === "string" ? book.readUrl : book.url;
}

export function missingBookRefs(book: ShelfBook) {
  const missingStacks = book.stackIds.filter((id) => !getResource(id));
  const missingRecipes = book.recipeIds.filter((id) => !labRecipes.some((recipe) => recipe.id === id));
  return { missingStacks, missingRecipes };
}

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
