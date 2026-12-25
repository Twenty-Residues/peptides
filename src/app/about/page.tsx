import type { Metadata } from "next";
import Link from "next/link";
import { editorial, site } from "@/lib/site";
import { peptides } from "@/lib/peptides";
import { REVIEW_ERROR_DAYS, REVIEW_WARN_DAYS } from "@/lib/review";
import { Disclaimer } from "@/components/Disclaimer";
import { masthead } from "../../../data/masthead";
import { medicallyReviewed, reviewers } from "../../../data/reviewers";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who runs Peptides.info, who pays for it, how entries are checked, and what is still missing.",
  alternates: { canonical: "/about" },
};

const link = "font-medium text-plum-500 underline underline-offset-4";
const h2 = "mt-12 text-2xl font-medium text-plum";
const body = "mt-3 max-w-prose leading-relaxed text-ink/80";
const list = "mt-3 max-w-prose list-disc space-y-2 pl-5 leading-relaxed text-ink/80";

export default function AboutPage() {
  const { people, funding, operator } = masthead;
  const checked = medicallyReviewed();
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-medium text-plum">About {site.name}</h1>
      <p className="mt-4 max-w-prose text-lg leading-relaxed text-ink/85">
        {site.name} is a reference, not a clinic and not a store. We grade each
        claim about a peptide by how well it is proven, and we link the record
        behind it. You can check our work without trusting us.
      </p>

      <h2 className={h2}>What this site can&apos;t tell you</h2>
      <ul className={list}>
        <li>
          Whether you should take a peptide. That needs a clinician who knows
          your history.
        </li>
        <li>
          That a peptide is harmless because we list no warning. Often nobody
          has looked.
        </li>
        <li>
          How well a peptide works from its badge alone. A Tier 1 badge can sit
          on a trial that found no benefit.
        </li>
      </ul>

      <h2 className={h2}>Who runs it</h2>
      <p className={body}>
        {operator} runs the site. The byline on each entry reads{" "}
        {editorial.writtenBy}.
      </p>
      {people.length > 0 ? (
        <ul className={list}>
          {people.map(p => (
            <li key={p.name}>
              <span className="font-semibold text-plum">{p.name}</span>, {p.role}. Interests: {p.interests}
            </li>
          ))}
        </ul>
      ) : (
        <p className={body}>
          We have not named the people behind that byline. Until we do, judge
          each claim by its source, not by us.
        </p>
      )}

      <h2 className={h2}>Medical review</h2>
      <p className={body}>
        {checked === 0
          ? `No named clinician has reviewed any of the ${peptides.length} entries yet.`
          : `A named clinician has reviewed ${checked} of ${peptides.length} entries.`}{" "}
        An editorial review date means an editor checked the entry against its
        sources. It is not a medical review. We credit a clinician only with
        their name, credential, interests and the date.
      </p>
      {reviewers.length > 0 && (
        <ul className={list}>
          {reviewers.map(r => (
            <li key={r.name}>
              <span className="font-semibold text-plum">{r.name}</span>, {r.credential}. Interests: {r.interests}
            </li>
          ))}
        </ul>
      )}

      <h2 id="funding" className={h2 + " scroll-mt-24"}>Who pays for it</h2>
      <p className={body}>
        We run no ads and no sponsored placements. We take no referral fees and
        no commissions. We don&apos;t sell peptides.
      </p>
      {funding.paidBy ? (
        <p className={body}>
          {funding.paidBy} Interests in any peptide business: {funding.interests}{" "}
          Confirmed <time dateTime={funding.confirmed!}>{funding.confirmed}</time>.
        </p>
      ) : (
        <p className={body}>
          That says where the money doesn&apos;t come from. We have not yet
          published who covers the costs, or whether the people behind the site
          have a stake in any peptide business. Read us with that in mind.
        </p>
      )}

      <h2 className={h2}>How an entry is made</h2>
      <ul className={list}>
        <li>
          We draft from primary and regulatory records: trials, drug labels,
          registrations and papers.
        </li>
        <li>
          Each claim gets a tier under{" "}
          <Link href="/methodology" className={link}>the Standard</Link>. Weak
          evidence stays labeled weak, however often it is repeated.
        </li>
        <li>
          Entries not checked for {REVIEW_WARN_DAYS} days are marked overdue. After{" "}
          {REVIEW_ERROR_DAYS} days, we can&apos;t publish a new version of the
          site until someone checks them.
        </li>
        <li>
          Papers a journal has retracted, questioned or corrected are listed on{" "}
          <Link href="/retractions" className={link}>one page</Link>.
        </li>
      </ul>

      <h2 className={h2}>When we&apos;re wrong</h2>
      <p className={body}>
        Tell us at{" "}
        <a href={`mailto:${editorial.contact}`} className={link}>{editorial.contact}</a>.
        Include the page and the better source. Each entry logs its changes. You
        can also download{" "}
        <Link href="/data" className={link}>every claim and its source</Link> and
        check them yourself.
      </p>

      <Disclaimer className="mt-12 rounded-2xl border border-line bg-surface p-5 text-sm text-muted" />
    </main>
  );
}
