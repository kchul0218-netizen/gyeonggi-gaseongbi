"use client";

import { useState } from "react";
import HomeHero from "@/components/HomeHero";
import HomeSearchBar from "@/components/HomeSearchBar";
import HomeUnifiedSearchResults from "@/components/HomeUnifiedSearchResults";
import RegionGrid from "@/components/RegionGrid";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";

export default function HomeContent() {
  const [query, setQuery] = useState("");
  const hasQuery = query.trim().length > 0;

  return (
    <div className={`w-full ${PAGE_BOTTOM_CLASS}`}>
      <HomeHero />
      <HomeSearchBar query={query} onQueryChange={setQuery} />

      {hasQuery ? (
        <HomeUnifiedSearchResults query={query} />
      ) : (
        <RegionGrid />
      )}
    </div>
  );
}
