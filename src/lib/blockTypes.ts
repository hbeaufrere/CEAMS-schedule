import type { BlockType } from "@/db/schema";

export type BlockMeta = {
  type: BlockType | "empty";
  label: string;
  short: string;
  color: string; // tailwind bg class
  // Does this count as a "clinic" week toward the faculty FTE % budget?
  countsAsClinic: boolean;
};

export const BLOCK_META: Record<BlockType | "empty", BlockMeta> = {
  empty: { type: "empty", label: "—", short: "", color: "bg-white", countsAsClinic: false },
  primary: { type: "primary", label: "Primary", short: "P", color: "bg-emerald-200", countsAsClinic: true },
  referral: { type: "referral", label: "Referral", short: "R", color: "bg-blue-200", countsAsClinic: true },
  er: { type: "er", label: "ER", short: "ER", color: "bg-amber-200", countsAsClinic: true },
  prof_dev: { type: "prof_dev", label: "Prof. Dev.", short: "PD", color: "bg-sky-300", countsAsClinic: false },
  vacation: { type: "vacation", label: "Vacation", short: "VAC", color: "bg-orange-300", countsAsClinic: false },
  away: { type: "away", label: "Away", short: "AW", color: "bg-purple-200", countsAsClinic: false },
  sac_zoo: { type: "sac_zoo", label: "Sacramento Zoo", short: "SAC ZOO", color: "bg-orange-400", countsAsClinic: false },
  oakland_zoo: { type: "oakland_zoo", label: "Oakland Zoo", short: "OAKLAND", color: "bg-orange-500", countsAsClinic: false },
  mmc: { type: "mmc", label: "Marine Mammal Ctr", short: "MMC", color: "bg-orange-200", countsAsClinic: false },
  vet400: { type: "vet400", label: "VET400", short: "VET400", color: "bg-yellow-200", countsAsClinic: false },
  vet411: { type: "vet411", label: "VET411", short: "VET411", color: "bg-yellow-300", countsAsClinic: false },
  vet436: { type: "vet436", label: "VET436", short: "VET436", color: "bg-yellow-400", countsAsClinic: false },
  vet437: { type: "vet437", label: "VET437", short: "VET437", color: "bg-yellow-500", countsAsClinic: false },
  shadow_p: { type: "shadow_p", label: "Shadow Primary", short: "SHADOW P", color: "bg-emerald-100", countsAsClinic: false },
  shadow_r: { type: "shadow_r", label: "Shadow Referral", short: "SHADOW R", color: "bg-blue-100", countsAsClinic: false },
  fish_week: { type: "fish_week", label: "Fish Week", short: "FISH WEEK", color: "bg-teal-200", countsAsClinic: false },
  other: { type: "other", label: "Other", short: "OTHER", color: "bg-zinc-200", countsAsClinic: false },
};
