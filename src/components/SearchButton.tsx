"use client";

export const OPEN_SEARCH_EVENT = "peptides:open-search";

/** Without JavaScript, send readers to the homepage's GET search form. */
export function SearchButton({ palette = true }: { palette?: boolean }) {
  return (
    <form
      action="/#home-q"
      onSubmit={(event) => {
        if (!palette) return;
        event.preventDefault();
        window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
      }}
    >
      <button
        type="submit"
        className="header-search"
        aria-label={palette ? "Search peptides, receptors and IDs" : "Search catalog"}
        aria-haspopup={palette ? "dialog" : undefined}
        aria-keyshortcuts={palette ? "/ Control+k Meta+k" : undefined}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m20.5 20.5-5-5" />
        </svg>
        <span>
          Search<span className="search-scope">{palette ? " peptides, receptors and IDs" : " catalog"}</span>
        </span>
        {palette && <kbd aria-hidden="true">/</kbd>}
      </button>
    </form>
  );
}
