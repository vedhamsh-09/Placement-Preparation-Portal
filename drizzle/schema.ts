import {
  boolean,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/** Manus identities are the authentication source; student data is keyed by users.id. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const userProfiles = mysqlTable("user_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  university: varchar("university", { length: 200 }),
  college: varchar("college", { length: 200 }),
  department: varchar("department", { length: 160 }),
  graduationYear: int("graduationYear"),
  studentId: varchar("studentId", { length: 100 }),
  careerGoal: varchar("careerGoal", { length: 160 }),
  skillLevel: mysqlEnum("skillLevel", ["beginner", "intermediate", "advanced"]).default("beginner").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [uniqueIndex("user_profiles_user_unique").on(table.userId)]);

export const careerPaths = mysqlTable("career_paths", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description").notNull(),
  difficulty: varchar("difficulty", { length: 40 }).notNull(),
  estimatedDuration: varchar("estimatedDuration", { length: 80 }).notNull(),
  demand: varchar("demand", { length: 80 }).notNull(),
  skills: json("skills").$type<string[]>().notNull(),
  icon: varchar("icon", { length: 40 }).notNull().default("route"),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [uniqueIndex("career_paths_slug_unique").on(table.slug)]);

export const roadmapPhases = mysqlTable("roadmap_phases", {
  id: int("id").autoincrement().primaryKey(),
  careerPathId: int("careerPathId").notNull().references(() => careerPaths.id, { onDelete: "cascade" }),
  sortOrder: int("sortOrder").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  summary: text("summary").notNull(),
  topics: json("topics").$type<string[]>().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("roadmap_phases_path_order_idx").on(table.careerPathId, table.sortOrder)]);

export const roadmapProgress = mysqlTable("roadmap_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  phaseId: int("phaseId").notNull().references(() => roadmapPhases.id, { onDelete: "cascade" }),
  completed: boolean("completed").notNull().default(false),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("roadmap_progress_user_phase_unique").on(table.userId, table.phaseId),
  index("roadmap_progress_user_idx").on(table.userId),
]);

export const learningResources = mysqlTable("learning_resources", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  careerSlug: varchar("careerSlug", { length: 100 }).notNull().default("general"),
  skill: varchar("skill", { length: 120 }).notNull(),
  difficulty: varchar("difficulty", { length: 40 }).notNull(),
  resourceType: varchar("resourceType", { length: 50 }).notNull(),
  url: varchar("url", { length: 1200 }).notNull(),
  estimatedMinutes: int("estimatedMinutes").notNull().default(20),
  isFree: boolean("isFree").notNull().default(true),
  recommended: boolean("recommended").notNull().default(false),
  tags: json("tags").$type<string[]>().notNull(),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("learning_resources_career_idx").on(table.careerSlug), index("learning_resources_skill_idx").on(table.skill)]);

export const resourceProgress = mysqlTable("resource_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  resourceId: int("resourceId").notNull().references(() => learningResources.id, { onDelete: "cascade" }),
  bookmarked: boolean("bookmarked").notNull().default(false),
  completedAt: timestamp("completedAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("resource_progress_user_resource_unique").on(table.userId, table.resourceId),
  index("resource_progress_user_idx").on(table.userId),
]);

export const practiceQuestions = mysqlTable("practice_questions", {
  id: int("id").autoincrement().primaryKey(),
  category: varchar("category", { length: 100 }).notNull(),
  topic: varchar("topic", { length: 120 }).notNull(),
  company: varchar("company", { length: 80 }),
  difficulty: mysqlEnum("difficulty", ["Easy", "Medium", "Hard"]).notNull(),
  prompt: text("prompt").notNull(),
  choices: json("choices").$type<string[]>().notNull(),
  correctIndex: int("correctIndex").notNull(),
  explanation: text("explanation").notNull(),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("practice_questions_category_idx").on(table.category, table.topic), index("practice_questions_company_idx").on(table.company)]);

export const practiceAttempts = mysqlTable("practice_attempts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  questionId: int("questionId").notNull().references(() => practiceQuestions.id, { onDelete: "cascade" }),
  selectedIndex: int("selectedIndex").notNull(),
  isCorrect: boolean("isCorrect").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("practice_attempts_user_created_idx").on(table.userId, table.createdAt)]);

export type CourseModule = { title: string; lessons: string[] };

/** Editorial catalog rows are shared; enrollment and completed lessons are always user-owned. */
export const courseCatalog = mysqlTable("course_catalog", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  description: text("description").notNull(),
  domain: varchar("domain", { length: 100 }).notNull(),
  difficulty: varchar("difficulty", { length: 40 }).notNull(),
  modules: json("modules").$type<CourseModule[]>().notNull(),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [uniqueIndex("course_catalog_slug_unique").on(table.slug), index("course_catalog_domain_idx").on(table.domain)]);

export const courseEnrollments = mysqlTable("course_enrollments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: int("courseId").notNull().references(() => courseCatalog.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["in_progress", "completed"]).notNull().default("in_progress"),
  enrolledAt: timestamp("enrolledAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("course_enrollments_user_course_unique").on(table.userId, table.courseId),
  index("course_enrollments_user_status_idx").on(table.userId, table.status),
]);

export const courseLessonProgress = mysqlTable("course_lesson_progress", {
  id: int("id").autoincrement().primaryKey(),
  enrollmentId: int("enrollmentId").notNull().references(() => courseEnrollments.id, { onDelete: "cascade" }),
  lessonKey: varchar("lessonKey", { length: 20 }).notNull(),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("course_lesson_progress_enrollment_lesson_unique").on(table.enrollmentId, table.lessonKey),
  index("course_lesson_progress_enrollment_idx").on(table.enrollmentId),
]);

export const activityEvents = mysqlTable("activity_events", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: varchar("kind", { length: 80 }).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  minutes: int("minutes").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("activity_events_user_created_idx").on(table.userId, table.createdAt)]);

export const dailyGoals = mysqlTable("daily_goals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 180 }).notNull(),
  target: int("target").notNull().default(1),
  completedAt: timestamp("completedAt"),
  goalDate: varchar("goalDate", { length: 10 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("daily_goals_user_date_idx").on(table.userId, table.goalDate)]);

export const userNotes = mysqlTable("user_notes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  content: text("content").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("user_notes_user_updated_idx").on(table.userId, table.updatedAt)]);

export const feedbackEntries = mysqlTable("feedback_entries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 60 }).notNull(),
  subject: varchar("subject", { length: 180 }).notNull(),
  message: text("message").notNull(),
  rating: int("rating").notNull(),
  status: mysqlEnum("status", ["Submitted", "Under Review", "In Progress", "Resolved"]).notNull().default("Submitted"),
  adminReply: text("adminReply"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("feedback_entries_user_created_idx").on(table.userId, table.createdAt), index("feedback_entries_status_idx").on(table.status)]);

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  body: text("body").notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("notifications_user_created_idx").on(table.userId, table.createdAt)]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
