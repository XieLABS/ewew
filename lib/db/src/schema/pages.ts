import { pgTable, text, timestamp, serial, boolean, integer, jsonb } from "drizzle-orm/pg-core";

export const pagesTable = pgTable("pages", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull(),
  title: text("title").notNull().default("Untitled Page"),
  slug: text("slug").notNull().unique(),
  isPublished: boolean("is_published").notNull().default(false),
  theme: text("theme").notNull().default("romantic"),
  background: jsonb("background"),
  viewCount: integer("view_count").notNull().default(0),
  reactionHeart: integer("reaction_heart").notNull().default(0),
  reactionCry: integer("reaction_cry").notNull().default(0),
  reactionFire: integer("reaction_fire").notNull().default(0),
  reactionEyes: integer("reaction_eyes").notNull().default(0),
  reactionStar: integer("reaction_star").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Page = typeof pagesTable.$inferSelect;
export type InsertPage = typeof pagesTable.$inferInsert;
