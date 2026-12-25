"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function HomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <form
      className="mt-5 flex max-w-xl gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
      }}
    >
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Nav2, PX4, Jazzy, URDF…"
        aria-label="Search stacks, domains, and tools"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
