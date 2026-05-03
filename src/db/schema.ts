import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Faculty + residents + interns. Initials are the short label used on the grid.
export const people = sqliteTable("people", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull().unique(),
  role: text("role", { enum: ["faculty", "resident", "intern", "student"] }).notNull(),
  // Faculty FTE % in clinics (e.g. 40, 50, 70). Null for residents/interns.
  fteClinicPct: integer("fte_clinic_pct"),
  // Resident year (1, 2, 3). Null for non-residents.
  residentYear: integer("resident_year"),
  // Academic year this person is active in, e.g. "2025-2026".
  academicYear: text("academic_year").notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

// One row per ISO week of the academic year.
export const weeks = sqliteTable("weeks", {
  id: text("id").primaryKey(), // e.g. "2025-W31"
  academicYear: text("academic_year").notNull(),
  weekNumber: integer("week_number").notNull(), // 1..52, our internal numbering matching the spreadsheet
  startDate: text("start_date").notNull(), // ISO date YYYY-MM-DD (Monday)
  notes: text("notes"), // holidays / context
});

// Block types we assign to people for a given week. These map to the colored
// cells on the spreadsheet.
//   primary, referral, er         -> clinic duty (count toward FTE % in clinics)
//   prof_dev, vacation, away      -> off-clinic
//   sac_zoo, oakland_zoo, mmc     -> external rotations (residents)
//   vet400, vet411, vet436, vet437 -> teaching blocks (no faculty on; specific resident years on 436/437)
//   shadow_p, shadow_r, fish_week, other -> misc
export const BLOCK_TYPES = [
  "primary",
  "referral",
  "er",
  "prof_dev",
  "vacation",
  "away",
  "sac_zoo",
  "oakland_zoo",
  "mmc",
  "vet400",
  "vet411",
  "vet436",
  "vet437",
  "shadow_p",
  "shadow_r",
  "fish_week",
  "other",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const blocks = sqliteTable(
  "blocks",
  {
    id: text("id").primaryKey(),
    weekId: text("week_id")
      .notNull()
      .references(() => weeks.id, { onDelete: "cascade" }),
    personId: text("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    type: text("type", { enum: BLOCK_TYPES }).notNull(),
    notes: text("notes"),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
  },
);

// Faculty-specific weekly assignments parsed from leftmost columns of the
// spreadsheet (Primary Faculty, Referral Faculty, ER, Faculty On Call,
// Resident on call, Faculty Away). Stored separately because they reference
// initials/strings rather than people-as-blocks (multiple initials per cell, etc).
export const facultyAssignments = sqliteTable("faculty_assignments", {
  id: text("id").primaryKey(),
  weekId: text("week_id")
    .notNull()
    .references(() => weeks.id, { onDelete: "cascade" }),
  // What slot this is on the spreadsheet
  slot: text("slot", {
    enum: ["primary", "referral", "er", "faculty_on_call", "resident_on_call", "faculty_away"],
  }).notNull(),
  // Free-text initials, e.g. "HB", "AW/MH", "KK ER on F"
  value: text("value").notNull(),
});

// Pending change requests. Anyone can request a swap or new block; admin approves.
export const changeRequests = sqliteTable("change_requests", {
  id: text("id").primaryKey(),
  requestedBy: text("requested_by").notNull(), // free text name/email for now
  weekId: text("week_id").notNull(),
  personId: text("person_id").notNull(),
  // Either swap with another (weekId, personId) or change type
  changeType: text("change_type", { enum: ["swap", "set_type", "remove"] }).notNull(),
  payload: text("payload").notNull(), // JSON: { newType?, swapWeekId?, swapPersonId? }
  reason: text("reason"),
  status: text("status", { enum: ["pending", "approved", "rejected"] })
    .notNull()
    .default("pending"),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
  decidedAt: text("decided_at"),
  decidedBy: text("decided_by"),
});
