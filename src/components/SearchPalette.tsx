"use client";

import Link from "next/link";
import { loadScientificIndex } from "@/lib/scientific-search-client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  KIND_LABEL,
  searchIndex,
  type SearchEntry,
  type SearchKind,
} from "@/lib/searchScoring";

/** Anything on the site can open the palette by dispatching this event. */
export const OPEN_SEARCH_EVENT = "peptides:open-search";

export function SearchPalette({ index }: { index: SearchEntry[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const [scientific, setScientific] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const completeIndex = useMemo(() => scientific ? [...index, ...scientific] : index, [index, scientific]);

  useEffect(() => {
    if (!open || scientific) return;
    let current = true;
    loadScientificIndex().then(entries => {
      if (current) { setScientific(entries); setFailed(false); setCursor(0); }
    }, () => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [open, scientific, attempt]);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const grouped = useMemo((): [SearchKind, SearchEntry[]][] => {
    if (!q.trim()) {
      // Empty query: a short, useful default — the newest news and the first few peptides.
      const news = index.filter((e) => e.kind === "news").slice(0, 3);
      const peps = index.filter((e) => e.kind === "peptide").slice(0, 5);
      return [["peptide", peps], ["news", news]];
    }
    return searchIndex(completeIndex, q);
  }, [index, completeIndex, q]);

  const flat = useMemo(() => grouped.flatMap(([, list]) => list), [grouped]);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setCursor(0);
  }, []);

  const go = useCallback(
    (e: SearchEntry) => {
      close();
      router.push(e.href);
    },
    [close, router],
  );

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        if (open) close();
        else setOpen(true);
      } else if (ev.key === "/" && !open) {
        const t = ev.target as HTMLElement | null;
        const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
        if (!typing) {
          ev.preventDefault();
          setOpen(true);
        }
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    inputRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-i="${cursor}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-plum/40 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        onKeyDown={e => { if (e.key === "Escape") close(); }}
        aria-label="Search the site"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
      >
        <label className="relative block border-b border-line">
          <span className="sr-only">Search</span>
          <svg
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={flat.length > 0}
            aria-activedescendant={flat[cursor] ? `${listId}-${cursor}` : undefined}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              // The input is the only tab stop. Arrow keys navigate its options.
              if (e.key === "Tab") { e.preventDefault(); if (failed) retryRef.current?.focus(); }
              else if (e.key === "Escape") close();
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                if (flat.length) setCursor((c) => Math.min(c + 1, flat.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter" && flat[cursor]) {
                e.preventDefault();
                go(flat[cursor]);
              }
            }}
            placeholder="Search peptides, receptors, PDB, PMID…"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent py-4 pr-20 pl-11 text-base text-ink outline-none placeholder:text-ink/45"
          />
          <kbd aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted">
            esc
          </kbd>
        </label>

        {!scientific && !failed && <p role="status" className="px-5 py-2 text-xs text-muted">Loading scientific index…</p>}
        {!scientific && failed && <div role="status" className="px-5 py-2 text-xs text-muted">
          Scientific records unavailable. Basic search remains active.{" "}
          <button ref={retryRef} type="button" className="text-plum underline" onKeyDown={e => { if (e.key === "Tab") { e.preventDefault(); inputRef.current?.focus(); } }} onClick={() => { setFailed(false); setAttempt(a => a + 1); inputRef.current?.focus(); }}>Retry</button>
        </div>}
        {flat.length === 0 && (scientific || failed) && (
          <p role="status" className="px-5 py-8 text-center text-sm text-muted">
            {failed ? "No matches in basic search." : "No matching records. Try a peptide name, receptor symbol, PDB accession, PMID or claim ID."}
          </p>
        )}
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label="Search results"
          hidden={!flat.length}
          className="max-h-[60vh] overflow-y-auto py-2"
        >
          {flat.length > 0 && (
            grouped.map(([kind, list]) => (
              <li key={kind} role="presentation">
                <p aria-hidden="true" className="px-5 pt-3 pb-1 text-xs font-semibold tracking-widest text-muted uppercase">
                  {KIND_LABEL[kind]}
                </p>
                <ul role="group" aria-label={KIND_LABEL[kind]}>
                  {list.map((e) => {
                    const i = flat.indexOf(e);
                    const active = i === cursor;
                    return (
                      <li
                        key={e.href}
                        id={`${listId}-${i}`}
                        data-i={i}
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setCursor(i)}
                        onMouseDown={(ev) => {
                          ev.preventDefault();
                          go(e);
                        }}
                        className={`flex cursor-pointer items-baseline justify-between gap-4 px-5 py-2.5 ${
                          active ? "bg-plum-050" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-plum">{e.title}</p>
                          {e.sub && (
                            <p className="truncate text-sm text-ink/70">{e.sub}</p>
                          )}
                        </div>
                        <span
                          aria-hidden="true"
                          data-search-sequence={e.slug}
                          className="search-sequence ml-auto shrink-0 self-center"
                        />
                        {e.meta && (
                          <span className="shrink-0 font-mono text-xs text-muted">
                            {e.meta}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line px-5 py-2 text-xs text-muted">
          <span>↑↓ to move · ↵ to open</span>
          <span>No tracking. Search runs in your browser.</span>
        </div>
      </div>
    </div>
  );
}

/** A header button that opens the palette. Works with JS on; links to the catalog otherwise. */
export function SearchButton({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/peptides"
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
      }}
      aria-label="Search"
      className={`inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink/70 transition-colors hover:border-plum-500/40 hover:text-plum ${className}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <span className="hidden md:inline">Search</span>
      <kbd aria-hidden className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted md:inline">
        ⌘K
      </kbd>
    </Link>
  );
}
