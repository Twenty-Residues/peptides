import { us503a } from "./us-503a";
import { us503b } from "./us-503b";
import { usBulkDrugSubstances } from "./us-bulk-drug-substances";
import { usImportAlert6680 } from "./us-import-alert-66-80";
import { usCustoms } from "./us-customs";
import { eu } from "./eu";
import { uk } from "./uk";
import { ca } from "./ca";
import { au } from "./au";
import type { JurisdictionRecord } from "../../../data/kinds";

export const jurisdictions: JurisdictionRecord[] = [
  us503a,
  us503b,
  usBulkDrugSubstances,
  usImportAlert6680,
  usCustoms,
  eu,
  uk,
  ca,
  au,
];
