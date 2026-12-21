import type { StudyMapData } from "../lib/study-map";
import { Finding } from "./EvidenceFinding";

const paths = {
  heart: "M16 28 5 17C-3 8 9-1 16 8 23-1 35 8 27 17Z M6 15h6l2-4 4 9 2-5h6",
  followUp: "M5 10a12 12 0 1 1-1 10M5 4v6h6M16 9v8l5 3",
  groups: "M4 16h5c7 0 5-9 12-9h7m-5-5 5 5-5 5M9 16c7 0 5 9 12 9h7m-5-5 5 5-5 5",
  scale: "M4 16h24M4 10v12M10 13v6M16 10v12M22 13v6M28 10v12",
  people: "M16 14a5 5 0 1 0-.01 0M7 27v-2a9 8 0 0 1 18 0v2M6 8a4 4 0 0 0 0 8M2 24q0-5 6-5M26 8a4 4 0 0 1 0 8M30 24q0-5-6-5",
  knee: "M6 2l3 10q0 6 8 4t0-7l-3-7M12 30l1-7q0-6 8-4t0 7l-1 4M25 10q4 5 2 9",
  sleep: "M26 20A12 12 0 0 1 12 5 12 12 0 1 0 26 20M22 4v8M18 8h8M28 13v4M26 15h4",
  mouse: "M5 21q5-14 15-9a5 5 0 1 1 5 4l5 6q-10 6-25 1Q-1 22 3 13M23 19h.2M12 25l-1 2M22 25l2 2",
  registry: "M11 6H5v23h22V6h-6M11 4h10v5H11zM10 15h12M10 20h12M10 25h6",
  notice: "M6 3h13l7 7v19H6zM19 3v8h7M16 15v5m0 4v.2",
  retraction: "M6 3h13l7 7v19H6zM19 3v8h7M12 16l8 8M20 16l-8 8",
};

export function StudyMap({ map }: { map: StudyMapData }) {
  return (
    <dl id="study-map">
      <dt className="px-4 pt-4 font-serif text-xl text-plum sm:px-6">What was studied?</dt>
      <dd className="px-4 sm:px-6">
        <ul className="divide-y divide-line">
          {map.studies.map(({ icon, label, title, line }) => {
            const notice = icon === "notice" || icon === "retraction";
            return (
              <li key={title} className="flex items-start gap-3 py-4 sm:gap-4">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl sm:size-12 ${
                  notice ? "bg-caution-bg text-caution" : "bg-plum-050 text-plum-500"
                }`}>
                  <svg aria-hidden="true" viewBox="0 0 32 32" className="size-6 sm:size-8"
                    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={paths[icon]} />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className={`text-xs font-medium tracking-wide uppercase ${notice ? "text-caution" : "text-plum-500"}`}>
                    {label}
                  </p>
                  <p className="mt-1 font-serif text-lg leading-tight text-plum">{title}</p>
                  <p className="mt-1 text-pretty leading-relaxed"><Finding line={line} /></p>
                </div>
              </li>
            );
          })}
        </ul>
      </dd>
      <dt className="bg-plum-050 px-4 pt-4 font-serif text-lg text-plum sm:px-6">{map.takeaway}</dt>
      <dd className="bg-plum-050 px-4 pt-1 pb-4 text-pretty leading-relaxed sm:px-6">
        {map.findings.map(line => <span key={line.text}><Finding line={line} />{" "}</span>)}
      </dd>
    </dl>
  );
}
