import type { SearchEntry } from "@/lib/search";
import { HeaderBar } from "./HeaderBar";
import { SearchPalette } from "./SearchPalette";

export function Header({ index }: { index: SearchEntry[] }) {
  return (
    <>
      <HeaderBar palette />
      {/* Keep the full-screen dialog outside the sticky header's backdrop filter. */}
      <SearchPalette index={index} />
    </>
  );
}
