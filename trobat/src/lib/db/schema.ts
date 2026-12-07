import {
  boolean,
  doublePrecision,
  pgTable,
  serial,
  text,
  integer,
  date,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const items = pgTable(
  "items",
  {
    id: serial("id").primaryKey(),
    ref: text("ref").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    description: text("description").notNull().default(""),
    /** Detalls que només ha de conèixer el propietari. Mai es mostren en públic. */
    privateDetails: text("private_details").notNull().default(""),
    photoUrl: text("photo_url"),
    municipalityCode: text("municipality_code").notNull(),
    provinceCode: text("province_code").notNull(),
    placeFound: text("place_found").notNull().default(""),
    foundLat: doublePrecision("found_lat"),
    foundLon: doublePrecision("found_lon"),
    foundOn: date("found_on").notNull(),
    custodyType: text("custody_type").notNull(),
    custodyName: text("custody_name").notNull().default(""),
    custodyAddress: text("custody_address").notNull().default(""),
    custodyHours: text("custody_hours").notNull().default(""),
    custodyPhone: text("custody_phone").notNull().default(""),
    custodyLat: doublePrecision("custody_lat"),
    custodyLon: doublePrecision("custody_lon"),
    reporterName: text("reporter_name").notNull().default(""),
    reporterEmail: text("reporter_email").notNull().default(""),
    reporterPhone: text("reporter_phone").notNull().default(""),
    /** custodiat | reclamat | retornat | amagat */
    status: text("status").notNull().default("custodiat"),
    /** Objectes ficticis per a presentacions: només es veuen en mode demostració */
    isDemo: boolean("is_demo").notNull().default(false),
    /** Idioma en què es va registrar (ca | es | en) */
    lang: text("lang").notNull().default("ca"),
    manageToken: text("manage_token").notNull().unique(),
    searchText: text("search_text").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    returnedAt: timestamp("returned_at", { withTimezone: true }),
  },
  (t) => [
    index("items_status_idx").on(t.status),
    index("items_muni_idx").on(t.municipalityCode),
    index("items_found_idx").on(t.foundOn),
    index("items_demo_idx").on(t.isDemo),
  ],
);

export const claims = pgTable(
  "claims",
  {
    id: serial("id").primaryKey(),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    /** Descripció de proves: què hi ha dins, marques, número de sèrie... */
    proof: text("proof").notNull(),
    lostOn: date("lost_on"),
    /** pendent | acceptada | rebutjada */
    status: text("status").notNull().default("pendent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("claims_item_idx").on(t.itemId)],
);

export const supportMessages = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  itemRef: text("item_ref").notNull().default(""),
  message: text("message").notNull(),
  /** obert | tancat */
  status: text("status").notNull().default("obert"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Item = typeof items.$inferSelect;
export type Claim = typeof claims.$inferSelect;
export type SupportMessage = typeof supportMessages.$inferSelect;
