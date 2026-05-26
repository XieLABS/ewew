import { pgTable, text, timestamp, serial, integer, real, jsonb } from "drizzle-orm/pg-core";

export const elementsTable = pgTable("elements", {
  id: serial("id").primaryKey(),
  pageId: integer("page_id").notNull(),
  type: text("type").notNull(),
  x: real("x").notNull().default(0),
  y: real("y").notNull().default(0),
  width: real("width").notNull().default(200),
  height: real("height").notNull().default(100),
  rotation: real("rotation").notNull().default(0),
  opacity: real("opacity").notNull().default(1),
  zIndex: integer("z_index").notNull().default(0),
  animation: text("animation").default("none"),
  animationDelay: real("animation_delay").default(0),
  props: jsonb("props"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Element = typeof elementsTable.$inferSelect;
export type InsertElement = typeof elementsTable.$inferInsert;
