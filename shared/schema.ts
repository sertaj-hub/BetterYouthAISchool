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

// Learning Modules - individual learning units within programmes
export const learningModules = pgTable("learning_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  order: integer("order").notNull().default(1),
  estimatedHours: integer("estimated_hours").notNull().default(2),
  category: text("category").notNull(), // intro, core, advanced, project
});

export const insertLearningModuleSchema = createInsertSchema(learningModules).omit({
  id: true,
});

export type InsertLearningModule = z.infer<typeof insertLearningModuleSchema>;
export type LearningModule = typeof learningModules.$inferSelect;

// Module Progress - track student completion of learning modules
export const moduleProgress = pgTable("module_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: varchar("participant_id").notNull(),
  moduleId: varchar("module_id").notNull(),
  status: text("status").notNull().default("not_started"), // not_started, in_progress, completed
  completedAt: text("completed_at"),
  score: integer("score"), // optional score/rating
});

export const insertModuleProgressSchema = createInsertSchema(moduleProgress).omit({
  id: true,
});

export type InsertModuleProgress = z.infer<typeof insertModuleProgressSchema>;
export type ModuleProgress = typeof moduleProgress.$inferSelect;

// Mock Interviews - AI-powered interview practice sessions
export const mockInterviews = pgTable("mock_interviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: varchar("participant_id").notNull(),
  programmeId: varchar("programme_id").notNull(),
  roleTitle: text("role_title").notNull(), // e.g., "Junior Graphic Designer"
  status: text("status").notNull().default("in_progress"), // in_progress, completed
  overallScore: integer("overall_score"), // 1-100
  overallFeedback: text("overall_feedback"),
  createdAt: text("created_at").notNull(),
  completedAt: text("completed_at"),
});

export const insertMockInterviewSchema = createInsertSchema(mockInterviews).omit({
  id: true,
});

export type InsertMockInterview = z.infer<typeof insertMockInterviewSchema>;
export type MockInterview = typeof mockInterviews.$inferSelect;

// Interview Messages - questions and answers within a mock interview
export const interviewMessages = pgTable("interview_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  interviewId: varchar("interview_id").notNull(),
  role: text("role").notNull(), // interviewer, candidate
  content: text("content").notNull(),
  feedback: text("feedback"), // AI feedback on candidate responses
  score: integer("score"), // 1-10 score for candidate responses
  createdAt: text("created_at").notNull(),
});

export const insertInterviewMessageSchema = createInsertSchema(interviewMessages).omit({
  id: true,
});

export type InsertInterviewMessage = z.infer<typeof insertInterviewMessageSchema>;
export type InterviewMessage = typeof interviewMessages.$inferSelect;
