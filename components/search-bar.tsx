"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchBar({
  placeholder = "Search scooter, SUV, or area...",
}: {
  placeholder?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : "/explore");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex w-full max-w-2xl items-center gap-2 rounded-full bg-card p-1.5 pl-4 text-on-card shadow-glow focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-navy"
    >
      <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
      <label htmlFor="home-search" className="sr-only">
        Search vehicles or areas
      </label>
      <input
        id="home-search"
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-body-md text-on-card placeholder:text-muted focus:outline-none focus:ring-0"
      />
      <button
        type="submit"
        aria-label="Search rides"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}
