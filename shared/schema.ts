import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Participants - young creatives in the programme
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  age: integer("age").notNull(),
  status: text("status").notNull().default("active"), // active, inactive, graduated
  programmeId: varchar("programme_id"),
  progressPercent: integer("progress_percent").notNull().default(0),
  joinedAt: text("joined_at").notNull(),
});

export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
});

export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participants.$inferSelect;

// Programmes - creative learning tracks
export const programmes = pgTable("programmes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // digital-art, music, video, design, coding
  duration: text("duration").notNull(), // e.g., "8 weeks"
  participantCount: integer("participant_count").notNull().default(0),
  status: text("status").notNull().default("active"), // active, completed, upcoming
});

export const insertProgrammeSchema = createInsertSchema(programmes).omit({
  id: true,
});

export type InsertProgramme = z.infer<typeof insertProgrammeSchema>;
export type Programme = typeof programmes.$inferSelect;

// Resources - learning materials and tools
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // guide, tool, tutorial, template
  category: text("category").notNull(), // matches programme categories
  url: text("url"),
  isFeatured: boolean("is_featured").notNull().default(false),
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
});

export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;

// Progress tracking for impact measurement
export const progressEntries = pgTable("progress_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: varchar("participant_id").notNull(),
  milestone: text("milestone").notNull(),
  notes: text("notes"),
  achievedAt: text("achieved_at").notNull(),
});

export const insertProgressEntrySchema = createInsertSchema(progressEntries).omit({
  id: true,
});

export type InsertProgressEntry = z.infer<typeof insertProgressEntrySchema>;
export type ProgressEntry = typeof progressEntries.$inferSelect;
