import type { Metadata } from "next";
import Link from "next/link";
import { editorial, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The plain terms for reading Peptides.info: an independent educational reference, not medical advice and not a store.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "2026-12-22";

const link =
  "font-medium text-plum-500 underline-offset-4 hover:underline";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-medium text-plum">Terms of use</h1>
      <p className="mt-4 max-w-prose text-lg leading-relaxed text-ink/85">
        {site.name} is a reference you read. These terms are short because
        the arrangement is simple.
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">
        Education, not medical advice
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        Everything here describes published research and regulatory status
        for general education. It is not medical advice, diagnosis, or
        treatment, and reading it does not create a clinician–patient
        relationship. Decisions about your health belong with you and a
        licensed professional who knows your situation.
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">Not a store</h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        We don&apos;t sell or supply any product, and we take no payment for a
        placement. No supplier pays to appear in a price range. A citation is a pointer to a record, not an endorsement
        of the people behind it.
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">
        Price ranges are general
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        The synthesis cost page summarizes suppliers&apos; published list
        prices for catalog peptides and custom synthesis, each with its
        source and the date we read it. They are not quotes or offers, and
        they are not prices for any compound reviewed here. We don&apos;t
        take orders or handle payment. Figures exclude shipping and tax, and
        a quote for a real project can differ.
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">
        Regulatory status
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        Many compounds covered here are investigational and not approved for
        human use. Where we state an approval status, it reflects the cited
        record on the date shown. Rules differ by country and change over
        time.
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">
        Accuracy and updates
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        We work to keep every entry accurate and current, and we log each
        change. Research moves, though, and the site is provided as is,
        without warranties of completeness or fitness for any purpose. If
        something looks wrong, tell us at{" "}
        <a href={`mailto:${editorial.contact}`} className={link}>
          {editorial.contact}
        </a>
        . See{" "}
        <Link href="/methodology" className={link}>
          how we grade and correct claims
        </Link>
        .
      </p>

      <h2 className="mt-12 text-2xl font-medium text-plum">
        Outside links and reuse
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-ink/75">
        Citations and source links lead to sites we don&apos;t control, under
        their own terms and privacy practices. The{" "}
        <Link href="/data" className={link}>
          open data
        </Link>{" "}
        may be reused under the terms stated on that page.
      </p>

      <p className="mt-12 border-t border-line pt-6 text-sm text-muted">
        Last updated {UPDATED}. Operated by {site.org}. See also our{" "}
        <Link href="/privacy" className={link}>
          privacy page
        </Link>
        .
      </p>
    </main>
  );
}
