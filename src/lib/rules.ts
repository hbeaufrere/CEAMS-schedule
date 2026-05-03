import type { BlockType } from "@/db/schema";
import { BLOCK_META } from "./blockTypes";

export type Person = {
  id: string;
  initials: string;
  name: string;
  role: "faculty" | "resident" | "intern" | "student";
  fteClinicPct: number | null;
  residentYear: number | null;
};

export type BlockRow = {
  weekId: string;
  personId: string;
  type: BlockType;
};

export type RuleViolation = {
  personId: string;
  personLabel: string;
  severity: "error" | "warn" | "info";
  message: string;
  actual: number;
  target: number | string;
};

// Targets for each role/year. "weeks" are 1-week blocks.
const FACULTY_TARGETS = {
  // Total weeks of clinic per year, derived from FTE % * total weeks (we use 52)
  totalWeeks: 52,
};

const RESIDENT_TARGETS = {
  vacation: 5,
  prof_dev: 8,
  // Year-1: 4 weeks SAC ZOO + 2 weeks MMC
  year1: { sac_zoo: 4, mmc: 2 },
  // Year-2: 4 weeks Oakland Zoo + 4 weeks Sacramento Zoo
  year2: { oakland_zoo: 4, sac_zoo: 4 },
};

function countByType(blocks: BlockRow[], personId: string) {
  const counts = new Map<BlockType, number>();
  for (const b of blocks) {
    if (b.personId !== personId) continue;
    counts.set(b.type, (counts.get(b.type) ?? 0) + 1);
  }
  return counts;
}

function clinicWeeks(counts: Map<BlockType, number>) {
  let n = 0;
  for (const [t, c] of counts) if (BLOCK_META[t].countsAsClinic) n += c;
  return n;
}

export function validate(people: Person[], blocks: BlockRow[]): RuleViolation[] {
  const violations: RuleViolation[] = [];

  for (const p of people) {
    const counts = countByType(blocks, p.id);
    const label = `${p.name} (${p.initials})`;

    if (p.role === "faculty" && p.fteClinicPct != null) {
      const target = Math.round((p.fteClinicPct / 100) * FACULTY_TARGETS.totalWeeks);
      const actual = clinicWeeks(counts);
      const delta = Math.abs(actual - target);
      if (delta > 2) {
        violations.push({
          personId: p.id,
          personLabel: label,
          severity: "error",
          message: `Clinic weeks (${actual}) off target ${target} for ${p.fteClinicPct}% FTE`,
          actual,
          target,
        });
      } else if (delta > 0) {
        violations.push({
          personId: p.id,
          personLabel: label,
          severity: "info",
          message: `Clinic weeks ${actual} vs target ${target} (${p.fteClinicPct}% FTE)`,
          actual,
          target,
        });
      }
    }

    if (p.role === "resident") {
      const vac = counts.get("vacation") ?? 0;
      if (vac !== RESIDENT_TARGETS.vacation) {
        violations.push({
          personId: p.id,
          personLabel: label,
          severity: vac < RESIDENT_TARGETS.vacation - 1 || vac > RESIDENT_TARGETS.vacation + 1 ? "warn" : "info",
          message: `Vacation weeks: ${vac} (target ${RESIDENT_TARGETS.vacation})`,
          actual: vac,
          target: RESIDENT_TARGETS.vacation,
        });
      }
      const pd = counts.get("prof_dev") ?? 0;
      if (pd !== RESIDENT_TARGETS.prof_dev) {
        violations.push({
          personId: p.id,
          personLabel: label,
          severity: Math.abs(pd - RESIDENT_TARGETS.prof_dev) > 2 ? "warn" : "info",
          message: `Prof. dev. weeks: ${pd} (target ${RESIDENT_TARGETS.prof_dev})`,
          actual: pd,
          target: RESIDENT_TARGETS.prof_dev,
        });
      }
      const primary = counts.get("primary") ?? 0;
      const referral = counts.get("referral") ?? 0;
      if (Math.abs(primary - referral) > 2) {
        violations.push({
          personId: p.id,
          personLabel: label,
          severity: "warn",
          message: `Primary/referral imbalance: ${primary} P vs ${referral} R`,
          actual: primary - referral,
          target: 0,
        });
      }

      if (p.residentYear === 1) {
        const sac = counts.get("sac_zoo") ?? 0;
        const mmc = counts.get("mmc") ?? 0;
        if (sac !== RESIDENT_TARGETS.year1.sac_zoo) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-1 Sacramento Zoo: ${sac} (target ${RESIDENT_TARGETS.year1.sac_zoo})`,
            actual: sac,
            target: RESIDENT_TARGETS.year1.sac_zoo,
          });
        }
        if (mmc !== RESIDENT_TARGETS.year1.mmc) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-1 Marine Mammal Ctr: ${mmc} (target ${RESIDENT_TARGETS.year1.mmc})`,
            actual: mmc,
            target: RESIDENT_TARGETS.year1.mmc,
          });
        }
        const v437 = counts.get("vet437") ?? 0;
        if (v437 < 1) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-1 should be on VET437 teaching block (currently ${v437})`,
            actual: v437,
            target: ">=1",
          });
        }
      }

      if (p.residentYear === 2) {
        const oak = counts.get("oakland_zoo") ?? 0;
        const sac = counts.get("sac_zoo") ?? 0;
        if (oak !== RESIDENT_TARGETS.year2.oakland_zoo) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-2 Oakland Zoo: ${oak} (target ${RESIDENT_TARGETS.year2.oakland_zoo})`,
            actual: oak,
            target: RESIDENT_TARGETS.year2.oakland_zoo,
          });
        }
        if (sac !== RESIDENT_TARGETS.year2.sac_zoo) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-2 Sacramento Zoo: ${sac} (target ${RESIDENT_TARGETS.year2.sac_zoo})`,
            actual: sac,
            target: RESIDENT_TARGETS.year2.sac_zoo,
          });
        }
        const v436 = counts.get("vet436") ?? 0;
        if (v436 < 1) {
          violations.push({
            personId: p.id,
            personLabel: label,
            severity: "warn",
            message: `Year-2 should be on VET436 teaching block (currently ${v436})`,
            actual: v436,
            target: ">=1",
          });
        }
      }
    }
  }

  return violations;
}

export function summarizePerson(blocks: BlockRow[], personId: string) {
  const counts = countByType(blocks, personId);
  const result: Record<string, number> = {};
  for (const [t, c] of counts) result[t] = c;
  result["clinic"] = clinicWeeks(counts);
  return result;
}
