import "dotenv/config";
import { db, schema } from "../src/db";
import type { BlockType } from "../src/db/schema";

const ACADEMIC_YEAR = "2025-2026";

// Faculty FTE % in clinics. Not-on-spreadsheet defaults to 100% if working full clinics.
const faculty = [
  { initials: "HB", name: "HB", fteClinicPct: 40 },
  { initials: "DG", name: "DG", fteClinicPct: 70 },
  { initials: "KK", name: "KK", fteClinicPct: 50 },
  { initials: "AW", name: "AW", fteClinicPct: 100 },
  { initials: "MH", name: "MH", fteClinicPct: 100 },
];

const residents = [
  { initials: "MARINA", name: "Marina", year: 3 },
  { initials: "ARIELLA", name: "Ariella", year: 2 },
  { initials: "ADAM", name: "Adam", year: 1 },
  { initials: "ALEX", name: "Alex", year: 1 },
];

// 60 weeks of the academic year, starting Monday 2025-07-28.
function addDays(iso: string, days: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const NUM_WEEKS = 60;
const FIRST_MONDAY = "2025-07-28";

// Week notes (holidays etc) keyed by 1-based week index.
const weekNotes: Record<number, string> = {
  6: "Mon Sep 1 - Labor Day",
  17: "Tue Nov 11 - Veterans Day",
  19: "Thu Nov 27 - Thanksgiving",
  22: "Thu Dec 25 - Christmas",
  23: "Thu Jan 1 - New Years",
  26: "Mon Jan 19 - MLK",
  33: "Mon Feb 16 - President's Day",
  35: "VET436",
  36: "VET436 / Fri Mar 27 - Cesar Chavez Day",
  42: "VET437",
  43: "VET437",
};

// Resident block assignments: arrays indexed [marina, ariella, adam, alex] per week.
// "" = unassigned (we'll skip), letters use BlockType keys.
// This is best-effort transcription from the 2025-26 image; correct via the UI.
type Slot = BlockType | "";
const residentSchedule: Slot[][] = [
  // wk 1 (28-Jul)
  ["", "referral", "primary", "er"],
  // wk 2 (4-Aug)
  ["", "referral", "er", "shadow_r"],
  // wk 3 (11-Aug)
  ["", "er", "referral", "shadow_p"],
  // wk 4 (18-Aug)
  ["", "referral", "primary", "primary"],
  // wk 5 (25-Aug) PROF DEV AEMV/ARAV conf for Marina+Ariella
  ["prof_dev", "prof_dev", "primary", "primary"],
  // wk 6 (1-Sep) Labor Day
  ["", "vacation", "primary", "er"],
  // wk 7 (8-Sep)
  ["er", "referral", "primary", "prof_dev"],
  // wk 8 (15-Sep)
  ["prof_dev", "referral", "primary", "er"],
  // wk 9 (22-Sep)
  ["er", "referral", "vacation", "primary"],
  // wk 10 (29-Sep)
  ["primary", "er", "prof_dev", "prof_dev"],
  // wk 11 (6-Oct)
  ["", "", "prof_dev", "er"],
  // wk 12 (13-Oct)
  ["vacation", "referral", "er", ""],
  // wk 13 (20-Oct)
  ["prof_dev", "primary", "primary", "prof_dev"],
  // wk 14 (27-Oct)
  ["referral", "primary", "er", "vacation"],
  // wk 15 (3-Nov)
  ["primary", "referral", "er", ""],
  // wk 16 (10-Nov) Veterans Day
  ["referral", "referral", "sac_zoo", "prof_dev"],
  // wk 17 (17-Nov)
  ["primary", "er", "sac_zoo", ""],
  // wk 18 (24-Nov) Thanksgiving
  ["vacation", "referral", "sac_zoo", "primary"],
  // wk 19 (1-Dec)
  ["primary", "prof_dev", "er", "primary"],
  // wk 20 (8-Dec)
  ["primary", "prof_dev", "referral", "fish_week"],
  // wk 21 (15-Dec)
  ["referral", "prof_dev", "primary", "er"],
  // wk 22 (22-Dec) Xmas
  ["vacation", "vacation", "er", "primary"],
  // wk 23 (29-Dec) New Years
  ["referral", "er", "vacation", "vacation"],
  // wk 24 (5-Jan) VET411
  ["primary", "referral", "er", "vet411"],
  // wk 25 (12-Jan) VET411
  ["prof_dev", "er", "primary", "vet411"],
  // wk 26 (19-Jan) MLK
  ["referral", "primary", "vacation", "er"],
  // wk 27 (26-Jan)
  ["primary", "referral", "er", "vacation"],
  // wk 28 (2-Feb)
  ["er", "referral", "prof_dev", "vacation"],
  // wk 29 (9-Feb)
  ["primary", "primary", "er", "prof_dev"],
  // wk 30 (16-Feb) President's Day
  ["", "primary", "vacation", "referral"],
  // wk 31 (23-Feb)
  ["vacation", "vacation", "primary", "er"],
  // wk 32 (2-Mar)
  ["er", "primary", "vacation", "primary"],
  // wk 33 (9-Mar)
  ["mmc", "referral", "primary", "er"],
  // wk 34 (16-Mar)
  ["mmc", "referral", "primary", "prof_dev"],
  // wk 35 (23-Mar) VET436
  ["", "vet436", "primary", "primary"],
  // wk 36 (30-Mar) VET436
  ["", "vet436", "primary", "er"],
  // wk 37 (6-Apr)
  ["prof_dev", "referral", "", "er"],
  // wk 38 (13-Apr)
  ["", "er", "oakland_zoo", "prof_dev"],
  // wk 39 (20-Apr)
  ["vacation", "primary", "oakland_zoo", ""],
  // wk 40 (27-Apr)
  ["primary", "primary", "oakland_zoo", "vacation"],
  // wk 41 (4-May)
  ["referral", "primary", "oakland_zoo", "er"],
  // wk 42 (11-May) VET437
  ["", "", "", "vet437"],
  // wk 43 (18-May) VET437
  ["prof_dev", "", "", "vet437"],
  // wk 44 (25-May) Memorial Day
  ["", "referral", "vacation", "primary"],
  // wk 45 (1-Jun)
  ["", "prof_dev", "primary", "primary"],
  // wk 46 (8-Jun)
  ["", "primary", "prof_dev", "primary"],
  // wk 47 (15-Jun)
  ["", "primary", "mmc", "primary"],
  // wk 48 (22-Jun)
  ["", "primary", "mmc", "er"],
  // wk 49 (29-Jun) Independence Day
  ["", "prof_dev", "referral", "referral"],
  // wk 50 (6-Jul)
  ["", "referral", "primary", "primary"],
  // wk 51 (13-Jul)
  ["", "referral", "primary", "prof_dev"],
  // wk 52 (20-Jul)
  ["", "", "", ""],
  // wk 53 (27-Jul)
  ["", "er", "prof_dev", "referral"],
];

// Faculty assignments per week: [primary, referral, er, faculty_on_call, resident_on_call, faculty_away]
const facultyAssignments: (string | "")[][] = [
  ["", "", "HB", "AM/AB", "DG out", ""],
  ["AW", "KK", "", "KK", "ML/AB", "DG out"],
  ["AW", "HB", "", "HB", "AB/AD", ""],
  ["AW", "DG", "", "AW", "AM", ""],
  ["MH", "KK", "AW", "MH", "ML", "DG/HB AEMV/ARAV"],
  ["AW", "", "", "AW", "AM", ""],
  ["HB", "DG", "", "HB", "AD", "AW OFF, KK MECCS"],
  ["HB", "", "", "HB", "AB", "AW OFF"],
  ["KK", "MH", "", "MH", "ML", "AW OFF"],
  ["", "", "", "KK", "AB", "AW OFF, ACZM EXAM 4-5, HB OFF FRIDAY"],
  ["AW", "DG", "", "DG", "AM", ""],
  ["AW", "", "", "AW", "AD", ""],
  ["HB", "DG", "AW", "DG", "AM", "AW OFF 24th-27th"],
  ["AW", "KK", "", "AW", "ML", ""],
  ["", "HB", "", "HB", "AB", ""],
  ["", "", "", "DG", "AD", "KK OFF, MH AAV"],
  ["HB", "DG", "", "AW", "ML", "MH AAV"],
  ["KK", "KK", "", "KK", "AB", "DG OFF"],
  ["MH", "DG", "", "MH/DG", "AM", ""],
  ["MH", "KK", "", "KK", "AD", ""],
  ["AW", "DG", "", "AW", "AB", ""],
  ["AW", "AW", "", "AW", "AM/AB", "HB OFF"],
  ["DG", "", "", "DG", "ML/AD", ""],
  ["MH", "AW", "", "MH/AW", "AB", "KK OFF VET411"],
  ["AW", "MH", "", "KK", "AB", "KK OFF VET411"],
  ["KK/AW Fr", "DG", "", "DG", "ML", ""],
  ["HB", "HB", "AW", "HB", "AB", ""],
  ["KK", "KK", "", "KK", "AD", ""],
  ["MH", "DG", "", "MH/HB", "AB", "HB OFF"],
  ["AW", "HB", "", "DG", "AB", "HB OFF, MH VAC"],
  ["HB", "", "", "HB", "AD", "MH VAC"],
  ["MH", "DG", "", "MH/DG", "AM", ""],
  ["AW", "", "", "AW", "AM", ""],
  ["MH", "HB", "AW", "KK", "ML", ""],
  ["", "", "", "", "AB", ""],
  ["AW", "AW", "", "KK", "ML", ""],
  ["AW/MH", "DG", "", "AW", "", "HB OFF, ICARE 11-16th, DG, KK OFF TH, FR"],
  ["AW", "MH", "", "MH/AW", "ML", "HB, DG, KK OFF"],
  ["MH", "KK", "", "KK", "AD", ""],
  ["AW/KK Mon", "HB", "SE", "HB", "AB", ""],
  ["MH", "MH/AB", "", "MH", "ML", ""],
  ["", "", "", "", "", ""],
  ["", "", "", "", "", ""],
  ["MH", "DG", "AW", "MH/DG", "AM", ""],
  ["DG", "HB", "KK", "DG", "AD", ""],
  ["KK", "", "KK", "DG", "ML", ""],
  ["MH", "KK", "", "AW", "AM", ""],
  ["KK", "AW", "", "AW", "AB", ""],
  ["AW", "HB", "", "KK", "AD", ""],
  ["", "", "", "", "ML", ""],
  ["DG", "KK", "AW", "DG", "AD", "HB OFF"],
  ["KK", "DG", "", "KK", "AM", "HB OFF, DG OFF FR"],
  ["AW M-W", "HB", "AW T,F", "HB", "AM", "HB OFF"],
];

async function main() {
  console.log("Clearing existing data...");
  await db.delete(schema.changeRequests);
  await db.delete(schema.facultyAssignments);
  await db.delete(schema.blocks);
  await db.delete(schema.weeks);
  await db.delete(schema.people);

  console.log("Seeding people...");
  await db.insert(schema.people).values([
    ...faculty.map((f) => ({
      id: `${ACADEMIC_YEAR}:${f.initials}`,
      name: f.name,
      initials: f.initials,
      role: "faculty" as const,
      fteClinicPct: f.fteClinicPct,
      residentYear: null,
      academicYear: ACADEMIC_YEAR,
      active: true,
    })),
    ...residents.map((r) => ({
      id: `${ACADEMIC_YEAR}:${r.initials}`,
      name: r.name,
      initials: r.initials,
      role: "resident" as const,
      fteClinicPct: null,
      residentYear: r.year,
      academicYear: ACADEMIC_YEAR,
      active: true,
    })),
  ]);

  console.log("Seeding weeks...");
  const weekRows = Array.from({ length: NUM_WEEKS }, (_, i) => {
    const start = addDays(FIRST_MONDAY, i * 7);
    return {
      id: `${ACADEMIC_YEAR}:W${String(i + 1).padStart(2, "0")}`,
      academicYear: ACADEMIC_YEAR,
      weekNumber: i + 1,
      startDate: start,
      notes: weekNotes[i + 1] ?? null,
    };
  });
  await db.insert(schema.weeks).values(weekRows);

  console.log("Seeding resident blocks...");
  const blockRows: (typeof schema.blocks.$inferInsert)[] = [];
  residentSchedule.forEach((week, wIdx) => {
    week.forEach((slot, rIdx) => {
      if (!slot) return;
      const r = residents[rIdx];
      const weekId = weekRows[wIdx].id;
      blockRows.push({
        id: `${weekId}:${r.initials}`,
        weekId,
        personId: `${ACADEMIC_YEAR}:${r.initials}`,
        type: slot,
        notes: null,
      });
    });
  });
  if (blockRows.length) await db.insert(schema.blocks).values(blockRows);

  console.log("Seeding faculty assignments...");
  const slotKeys = ["primary", "referral", "er", "faculty_on_call", "resident_on_call", "faculty_away"] as const;
  const fa: (typeof schema.facultyAssignments.$inferInsert)[] = [];
  facultyAssignments.forEach((week, wIdx) => {
    week.forEach((value, sIdx) => {
      if (!value) return;
      const weekId = weekRows[wIdx].id;
      fa.push({
        id: `${weekId}:${slotKeys[sIdx]}`,
        weekId,
        slot: slotKeys[sIdx],
        value,
      });
    });
  });
  if (fa.length) await db.insert(schema.facultyAssignments).values(fa);

  console.log(
    `Done. ${faculty.length} faculty, ${residents.length} residents, ${weekRows.length} weeks, ${blockRows.length} blocks, ${fa.length} faculty assignments.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
