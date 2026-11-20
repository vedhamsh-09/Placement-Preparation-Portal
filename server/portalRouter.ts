import { and, count, desc, eq, gte, isNotNull, like, or, sql, sum } from "drizzle-orm";
import { z } from "zod";
import {
  activityEvents,
  careerPaths,
  courseCatalog,
  courseEnrollments,
  courseLessonProgress,
  dailyGoals,
  feedbackEntries,
  learningResources,
  notifications,
  practiceAttempts,
  practiceQuestions,
  roadmapPhases,
  roadmapProgress,
  resourceProgress,
  userNotes,
  userProfiles,
  users,
} from "../drizzle/schema";
import { adminProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";

const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);
const profileInput = z.object({
  university: z.string().trim().max(200).optional(),
  college: z.string().trim().max(200).optional(),
  department: z.string().trim().max(160).optional(),
  graduationYear: z.number().int().min(2020).max(2100).nullable().optional(),
  studentId: z.string().trim().max(100).optional(),
  careerGoal: z.string().trim().max(160).optional(),
  skillLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

export const portalRouter = router({
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, ctx.user.id)).limit(1);
      return {
        id: ctx.user.id,
        name: ctx.user.name ?? "Student",
        email: ctx.user.email ?? "",
        role: ctx.user.role,
        university: profile?.university ?? "",
        college: profile?.college ?? "",
        department: profile?.department ?? "",
        graduationYear: profile?.graduationYear ?? null,
        studentId: profile?.studentId ?? "",
        careerGoal: profile?.careerGoal ?? "",
        skillLevel: profile?.skillLevel ?? "beginner",
      };
    }),
    save: protectedProcedure.input(profileInput).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.insert(userProfiles).values({ userId: ctx.user.id, ...input }).onDuplicateKeyUpdate({ set: input });
      return { ok: true };
    }),
  }),

  overview: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Portal database is unavailable");
    const today = dayKey();
    const since = new Date(Date.now() - 30 * 86400000);
    // Keep the exact same fully qualified SQL expression in SELECT/GROUP BY/ORDER BY.
    // TiDB's ONLY_FULL_GROUP_BY rejects Drizzle's unqualified SELECT rewrite here.
    const dateExpr = sql<string>`DATE_FORMAT(activity_events.createdAt, '%Y-%m-%d')`;
    const [lifetimeStudy, studyDateRows, dailyRows, attemptSummary, phaseSummary, resourceSummary, courseSummary, lessonSummary, goals, careerCount, recent] = await Promise.all([
      db.select({ total: sum(activityEvents.minutes) }).from(activityEvents).where(eq(activityEvents.userId, ctx.user.id)),
      db.select({ date: dateExpr }).from(activityEvents).where(and(eq(activityEvents.userId, ctx.user.id), sql`${activityEvents.minutes} > 0`)).groupBy(dateExpr).orderBy(dateExpr),
      db.select({ date: dateExpr, minutes: sum(activityEvents.minutes) }).from(activityEvents).where(and(eq(activityEvents.userId, ctx.user.id), gte(activityEvents.createdAt, since))).groupBy(dateExpr).orderBy(dateExpr),
      db.select({ total: count(), correct: sql<number>`COALESCE(SUM(CASE WHEN ${practiceAttempts.isCorrect} = 1 THEN 1 ELSE 0 END), 0)` }).from(practiceAttempts).where(eq(practiceAttempts.userId, ctx.user.id)),
      db.select({ total: count() }).from(roadmapProgress).innerJoin(roadmapPhases, eq(roadmapProgress.phaseId, roadmapPhases.id)).innerJoin(careerPaths, eq(roadmapPhases.careerPathId, careerPaths.id))
        .where(and(eq(roadmapProgress.userId, ctx.user.id), eq(roadmapProgress.completed, true), eq(careerPaths.published, true))),
      db.select({ total: count() }).from(resourceProgress).where(and(eq(resourceProgress.userId, ctx.user.id), sql`${resourceProgress.completedAt} IS NOT NULL`)),
      db.select({ total: count(), completed: sql<number>`COALESCE(SUM(CASE WHEN ${courseEnrollments.status} = 'completed' THEN 1 ELSE 0 END), 0)` }).from(courseEnrollments).where(eq(courseEnrollments.userId, ctx.user.id)),
      db.select({ total: count() }).from(courseLessonProgress).innerJoin(courseEnrollments, eq(courseLessonProgress.enrollmentId, courseEnrollments.id)).where(eq(courseEnrollments.userId, ctx.user.id)),
      db.select({ id: dailyGoals.id, completedAt: dailyGoals.completedAt }).from(dailyGoals).where(and(eq(dailyGoals.userId, ctx.user.id), eq(dailyGoals.goalDate, today))),
      db.select({ total: count() }).from(careerPaths).where(eq(careerPaths.published, true)),
      db.select({ id: activityEvents.id, title: activityEvents.title, kind: activityEvents.kind, minutes: activityEvents.minutes, createdAt: activityEvents.createdAt })
        .from(activityEvents).where(eq(activityEvents.userId, ctx.user.id)).orderBy(desc(activityEvents.createdAt)).limit(6),
    ]);
    const studyDates = studyDateRows.map((item) => item.date).sort();
    const studyDateSet = new Set(studyDates);
    let currentStreak = 0;
    if (studyDates.length) {
      const latest = studyDates[studyDates.length - 1];
      const start = latest === today ? today : dayKey(new Date(Date.now() - 86400000));
      if (latest === start) {
        let cursor = new Date(`${start}T00:00:00.000Z`);
        while (studyDateSet.has(dayKey(cursor))) {
          currentStreak += 1;
          cursor = new Date(cursor.getTime() - 86400000);
        }
      }
    }
    let longestStreak = 0;
    let runningStreak = 0;
    let previousDate: string | null = null;
    for (const date of studyDates) {
      const priorDay = previousDate ? dayKey(new Date(new Date(`${previousDate}T00:00:00.000Z`).getTime() + 86400000)) : null;
      runningStreak = priorDay === date ? runningStreak + 1 : 1;
      longestStreak = Math.max(longestStreak, runningStreak);
      previousDate = date;
    }
    const practiceTotal = Number(attemptSummary[0]?.total ?? 0);
    const accuracy = practiceTotal ? Math.round(Number(attemptSummary[0]?.correct ?? 0) / practiceTotal * 100) : null;
    const totalMinutes = Number(lifetimeStudy[0]?.total ?? 0);
    const dailyMap = new Map(dailyRows.map((item) => [item.date, Number(item.minutes ?? 0)]));
    const monthlyStudyMinutes = dailyRows.reduce((total, item) => total + Number(item.minutes ?? 0), 0);
    const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
      const date = dayKey(new Date(Date.now() - (6 - index) * 86400000));
      const minutes = dailyMap.get(date) ?? 0;
      return { date, minutes, studied: minutes > 0 };
    });
    const weeklyStudyMinutes = weeklyActivity.reduce((sum, item) => sum + item.minutes, 0);
    return {
      totalStudyMinutes: totalMinutes,
      totalStudyHours: Math.round(totalMinutes / 60 * 10) / 10,
      weeklyStudyHours: Math.round(weeklyStudyMinutes / 60 * 10) / 10,
      monthlyStudyHours: Math.round(monthlyStudyMinutes / 60 * 10) / 10,
      currentStreak,
      longestStreak,
      weeklyActivity,
      problemsSolved: practiceTotal,
      practiceAccuracy: accuracy,
      completedPhases: Number(phaseSummary[0]?.total ?? 0),
      completedResources: Number(resourceSummary[0]?.total ?? 0),
      coursesEnrolled: Number(courseSummary[0]?.total ?? 0),
      coursesCompleted: Number(courseSummary[0]?.completed ?? 0),
      lessonsCompleted: Number(lessonSummary[0]?.total ?? 0),
      dailyGoals: goals.length,
      dailyGoalsComplete: goals.filter((goal) => Boolean(goal.completedAt)).length,
      availableCareerPaths: Number(careerCount[0]?.total ?? 0),
      recent,
    };
  }),

  analytics: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Portal database is unavailable");
    const since = new Date(Date.now() - 30 * 86400000);
    const rows = await db.select().from(activityEvents)
      .where(and(eq(activityEvents.userId, ctx.user.id), gte(activityEvents.createdAt, since)))
      .orderBy(desc(activityEvents.createdAt));
    const byDay = new Map<string, { minutes: number; actions: number }>();
    for (const row of rows) {
      const day = dayKey(row.createdAt);
      const current = byDay.get(day) ?? { minutes: 0, actions: 0 };
      current.minutes += row.minutes;
      current.actions += 1;
      byDay.set(day, current);
    }
    const practice = await db.select({ correct: practiceAttempts.isCorrect, createdAt: practiceAttempts.createdAt }).from(practiceAttempts)
      .where(and(eq(practiceAttempts.userId, ctx.user.id), gte(practiceAttempts.createdAt, since)));
    return {
      activity: [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, values]) => ({ date, ...values })),
      practice: { total: practice.length, correct: practice.filter((item) => item.correct).length },
      hasActivity: rows.length > 0 || practice.length > 0,
    };
  }),

  logStudySession: protectedProcedure.input(z.object({ title: z.string().trim().min(2).max(180), minutes: z.number().int().min(1).max(240) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new Error("Portal database is unavailable");
    await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "study-session", title: input.title, minutes: input.minutes });
    return { ok: true };
  }),

  goals: router({
    today: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select().from(dailyGoals).where(and(eq(dailyGoals.userId, ctx.user.id), eq(dailyGoals.goalDate, dayKey()))).orderBy(desc(dailyGoals.createdAt));
    }),
    add: protectedProcedure.input(z.object({ label: z.string().trim().min(2).max(180), target: z.number().int().min(1).max(20).default(1) })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.insert(dailyGoals).values({ userId: ctx.user.id, goalDate: dayKey(), label: input.label, target: input.target });
      return { ok: true };
    }),
    toggle: protectedProcedure.input(z.object({ id: z.number().int().positive(), completed: z.boolean() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [goal] = await db.select().from(dailyGoals).where(and(eq(dailyGoals.id, input.id), eq(dailyGoals.userId, ctx.user.id))).limit(1);
      if (!goal) throw new Error("Goal not found");
      const completedAt = input.completed ? new Date() : null;
      await db.update(dailyGoals).set({ completedAt }).where(and(eq(dailyGoals.id, input.id), eq(dailyGoals.userId, ctx.user.id)));
      if (input.completed && !goal.completedAt) await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "goal-completed", title: goal.label, minutes: 0 });
      return { ok: true };
    }),
  }),

  careers: router({
    list: protectedProcedure.input(z.object({ search: z.string().trim().max(100).optional() }).optional()).query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const base = db.select().from(careerPaths).where(eq(careerPaths.published, true)).orderBy(careerPaths.title);
      const rows = await base;
      const term = input?.search?.toLowerCase();
      return term ? rows.filter((row) => `${row.title} ${row.description} ${row.skills.join(" ")}`.toLowerCase().includes(term)) : rows;
    }),
    detail: protectedProcedure.input(z.object({ slug: z.string().min(1).max(100) })).query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [career] = await db.select().from(careerPaths).where(and(eq(careerPaths.slug, input.slug), eq(careerPaths.published, true))).limit(1);
      if (!career) return null;
      const phases = await db.select({ phase: roadmapPhases, completed: roadmapProgress.completed }).from(roadmapPhases)
        .leftJoin(roadmapProgress, and(eq(roadmapProgress.phaseId, roadmapPhases.id), eq(roadmapProgress.userId, ctx.user.id)))
        .where(eq(roadmapPhases.careerPathId, career.id)).orderBy(roadmapPhases.sortOrder);
      return { career, phases: phases.map(({ phase, completed }) => ({ ...phase, completed: completed ?? false })) };
    }),
    setPhase: protectedProcedure.input(z.object({ phaseId: z.number().int().positive(), completed: z.boolean() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [phase] = await db.select({ id: roadmapPhases.id, title: roadmapPhases.title }).from(roadmapPhases)
        .innerJoin(careerPaths, eq(roadmapPhases.careerPathId, careerPaths.id))
        .where(and(eq(roadmapPhases.id, input.phaseId), eq(careerPaths.published, true))).limit(1);
      if (!phase) throw new Error("Roadmap phase not found");
      const [prior] = await db.select().from(roadmapProgress).where(and(eq(roadmapProgress.userId, ctx.user.id), eq(roadmapProgress.phaseId, input.phaseId))).limit(1);
      await db.insert(roadmapProgress).values({ userId: ctx.user.id, phaseId: input.phaseId, completed: input.completed })
        .onDuplicateKeyUpdate({ set: { completed: input.completed, updatedAt: new Date() } });
      if (input.completed && !prior?.completed) await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "roadmap-phase", title: phase.title, minutes: 0 });
      return { ok: true };
    }),
  }),

  resources: router({
    list: protectedProcedure.input(z.object({ search: z.string().trim().max(100).optional(), career: z.string().max(100).optional(), difficulty: z.string().max(40).optional(), type: z.string().max(50).optional(), bookmarkedOnly: z.boolean().optional() }).optional()).query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const resources = await db.select().from(learningResources).where(eq(learningResources.published, true)).orderBy(desc(learningResources.recommended), learningResources.title);
      const states = await db.select().from(resourceProgress).where(eq(resourceProgress.userId, ctx.user.id));
      const stateMap = new Map(states.map((state) => [state.resourceId, state]));
      const term = input?.search?.toLowerCase();
      return resources.map((resource) => {
        const state = stateMap.get(resource.id);
        return { ...resource, bookmarked: state?.bookmarked ?? false, completed: Boolean(state?.completedAt) };
      }).filter((resource) => (!term || `${resource.title} ${resource.description} ${resource.skill} ${resource.tags.join(" ")}`.toLowerCase().includes(term))
        && (!input?.career || resource.careerSlug === input.career)
        && (!input?.difficulty || resource.difficulty === input.difficulty)
        && (!input?.type || resource.resourceType === input.type)
        && (!input?.bookmarkedOnly || resource.bookmarked));
    }),
    toggleBookmark: protectedProcedure.input(z.object({ resourceId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [resource] = await db.select().from(learningResources).where(and(eq(learningResources.id, input.resourceId), eq(learningResources.published, true))).limit(1);
      if (!resource) throw new Error("Resource not found");
      const [state] = await db.select().from(resourceProgress).where(and(eq(resourceProgress.userId, ctx.user.id), eq(resourceProgress.resourceId, input.resourceId))).limit(1);
      const bookmarked = !state?.bookmarked;
      await db.insert(resourceProgress).values({ userId: ctx.user.id, resourceId: input.resourceId, bookmarked, completedAt: state?.completedAt ?? null })
        .onDuplicateKeyUpdate({ set: { bookmarked, updatedAt: new Date() } });
      return { bookmarked };
    }),
    toggleCompleted: protectedProcedure.input(z.object({ resourceId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [resource] = await db.select().from(learningResources).where(and(eq(learningResources.id, input.resourceId), eq(learningResources.published, true))).limit(1);
      if (!resource) throw new Error("Resource not found");
      const [state] = await db.select().from(resourceProgress).where(and(eq(resourceProgress.userId, ctx.user.id), eq(resourceProgress.resourceId, input.resourceId))).limit(1);
      const completed = !state?.completedAt;
      await db.insert(resourceProgress).values({ userId: ctx.user.id, resourceId: input.resourceId, bookmarked: state?.bookmarked ?? false, completedAt: completed ? new Date() : null })
        .onDuplicateKeyUpdate({ set: { completedAt: completed ? new Date() : null, updatedAt: new Date() } });
      if (completed) await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "resource-completed", title: resource.title, minutes: 0 });
      return { completed };
    }),
  }),

  courses: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [rows, progressRows] = await Promise.all([
        db.select({ course: courseCatalog, enrollment: courseEnrollments }).from(courseCatalog)
          .leftJoin(courseEnrollments, and(eq(courseEnrollments.courseId, courseCatalog.id), eq(courseEnrollments.userId, ctx.user.id)))
          .where(eq(courseCatalog.published, true)).orderBy(courseCatalog.title),
        db.select({ enrollmentId: courseLessonProgress.enrollmentId, lessonKey: courseLessonProgress.lessonKey }).from(courseLessonProgress)
          .innerJoin(courseEnrollments, eq(courseLessonProgress.enrollmentId, courseEnrollments.id))
          .where(eq(courseEnrollments.userId, ctx.user.id)),
      ]);
      const progressByEnrollment = new Map<number, string[]>();
      for (const item of progressRows) progressByEnrollment.set(item.enrollmentId, [...(progressByEnrollment.get(item.enrollmentId) ?? []), item.lessonKey]);
      return rows.map(({ course, enrollment }) => {
        const totalLessons = course.modules.reduce((total, module) => total + module.lessons.length, 0);
        const completedLessonKeys = enrollment ? (progressByEnrollment.get(enrollment.id) ?? []) : [];
        const completedLessons = completedLessonKeys.length;
        return {
          ...course,
          enrollmentId: enrollment?.id ?? null,
          status: enrollment?.status ?? "not_enrolled",
          enrolledAt: enrollment?.enrolledAt ?? null,
          completedLessons,
          totalLessons,
          progressPercent: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
          completedLessonKeys,
        };
      });
    }),
    enroll: protectedProcedure.input(z.object({ courseId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [course] = await db.select({ id: courseCatalog.id, title: courseCatalog.title }).from(courseCatalog)
        .where(and(eq(courseCatalog.id, input.courseId), eq(courseCatalog.published, true))).limit(1);
      if (!course) throw new Error("Course not found");
      const [existing] = await db.select({ id: courseEnrollments.id }).from(courseEnrollments)
        .where(and(eq(courseEnrollments.userId, ctx.user.id), eq(courseEnrollments.courseId, course.id))).limit(1);
      if (existing) return { ok: true, enrollmentId: existing.id };
      await db.insert(courseEnrollments).values({ userId: ctx.user.id, courseId: course.id });
      await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "course-enrolled", title: `Enrolled: ${course.title}`, minutes: 0 });
      const [enrollment] = await db.select({ id: courseEnrollments.id }).from(courseEnrollments)
        .where(and(eq(courseEnrollments.userId, ctx.user.id), eq(courseEnrollments.courseId, course.id))).limit(1);
      if (!enrollment) throw new Error("Course enrollment could not be confirmed");
      return { ok: true, enrollmentId: enrollment.id };
    }),
    toggleLesson: protectedProcedure.input(z.object({ courseId: z.number().int().positive(), lessonKey: z.string().regex(/^\d{1,2}:\d{1,2}$/), completed: z.boolean() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [course] = await db.select().from(courseCatalog).where(and(eq(courseCatalog.id, input.courseId), eq(courseCatalog.published, true))).limit(1);
      if (!course) throw new Error("Course not found");
      const [enrollment] = await db.select().from(courseEnrollments).where(and(eq(courseEnrollments.userId, ctx.user.id), eq(courseEnrollments.courseId, course.id))).limit(1);
      if (!enrollment) throw new Error("Enroll in this course before marking lessons complete");
      const [moduleIndex, lessonIndex] = input.lessonKey.split(":").map(Number);
      const lesson = course.modules[moduleIndex]?.lessons[lessonIndex];
      if (!lesson) throw new Error("Course lesson not found");
      const [prior] = await db.select({ id: courseLessonProgress.id }).from(courseLessonProgress)
        .where(and(eq(courseLessonProgress.enrollmentId, enrollment.id), eq(courseLessonProgress.lessonKey, input.lessonKey))).limit(1);
      if (input.completed && !prior) {
        await db.insert(courseLessonProgress).values({ enrollmentId: enrollment.id, lessonKey: input.lessonKey });
        await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "course-lesson", title: `Completed: ${lesson} · ${course.title}`, minutes: 0 });
      } else if (!input.completed && prior) {
        await db.delete(courseLessonProgress).where(eq(courseLessonProgress.id, prior.id));
      }
      const [summary] = await db.select({ completed: count() }).from(courseLessonProgress).where(eq(courseLessonProgress.enrollmentId, enrollment.id));
      const totalLessons = course.modules.reduce((total, module) => total + module.lessons.length, 0);
      const completed = Number(summary?.completed ?? 0) >= totalLessons;
      await db.update(courseEnrollments).set({ status: completed ? "completed" : "in_progress", completedAt: completed ? enrollment.completedAt ?? new Date() : null, updatedAt: new Date() })
        .where(and(eq(courseEnrollments.id, enrollment.id), eq(courseEnrollments.userId, ctx.user.id)));
      return { ok: true, completedLessons: Number(summary?.completed ?? 0), totalLessons, status: completed ? "completed" : "in_progress" };
    }),
  }),

  practice: router({
    list: protectedProcedure.input(z.object({ category: z.string().max(100).optional(), company: z.string().max(80).optional() }).optional()).query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const filters = [eq(practiceQuestions.published, true)];
      if (input?.category) filters.push(eq(practiceQuestions.category, input.category));
      if (input?.company) filters.push(eq(practiceQuestions.company, input.company));
      const rows = await db.select().from(practiceQuestions).where(and(...filters)).orderBy(practiceQuestions.id);
      return rows.map(({ correctIndex: _correctIndex, explanation: _explanation, ...question }) => question);
    }),
    companies: protectedProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const rows = await db.selectDistinct({ company: practiceQuestions.company }).from(practiceQuestions)
        .where(and(eq(practiceQuestions.published, true), isNotNull(practiceQuestions.company))).orderBy(practiceQuestions.company);
      return rows.map((row) => row.company).filter((company): company is string => Boolean(company));
    }),
    submit: protectedProcedure.input(z.object({ questionId: z.number().int().positive(), selectedIndex: z.number().int().min(0).max(20) })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [question] = await db.select().from(practiceQuestions).where(and(eq(practiceQuestions.id, input.questionId), eq(practiceQuestions.published, true))).limit(1);
      if (!question) throw new Error("Question not found");
      if (input.selectedIndex >= question.choices.length) throw new Error("Select one of the available answers");
      const isCorrect = input.selectedIndex === question.correctIndex;
      await db.insert(practiceAttempts).values({ userId: ctx.user.id, questionId: question.id, selectedIndex: input.selectedIndex, isCorrect });
      await db.insert(activityEvents).values({ userId: ctx.user.id, kind: "practice-attempt", title: `${question.topic} practice`, minutes: 0 });
      return { isCorrect, correctIndex: question.correctIndex, explanation: question.explanation };
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select({ attempt: practiceAttempts, question: practiceQuestions }).from(practiceAttempts)
        .innerJoin(practiceQuestions, eq(practiceAttempts.questionId, practiceQuestions.id))
        .where(eq(practiceAttempts.userId, ctx.user.id)).orderBy(desc(practiceAttempts.createdAt)).limit(25);
    }),
  }),

  notes: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select().from(userNotes).where(eq(userNotes.userId, ctx.user.id)).orderBy(desc(userNotes.updatedAt));
    }),
    save: protectedProcedure.input(z.object({ id: z.number().int().positive().optional(), title: z.string().trim().min(1).max(180), content: z.string().max(20000) })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      if (input.id) {
        const [existing] = await db.select({ id: userNotes.id }).from(userNotes).where(and(eq(userNotes.id, input.id), eq(userNotes.userId, ctx.user.id))).limit(1);
        if (!existing) throw new Error("Note not found");
        await db.update(userNotes).set({ title: input.title, content: input.content, updatedAt: new Date() }).where(and(eq(userNotes.id, input.id), eq(userNotes.userId, ctx.user.id)));
      } else {
        await db.insert(userNotes).values({ userId: ctx.user.id, title: input.title, content: input.content });
      }
      return { ok: true };
    }),
    remove: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.delete(userNotes).where(and(eq(userNotes.id, input.id), eq(userNotes.userId, ctx.user.id)));
      return { ok: true };
    }),
  }),

  feedback: router({
    mine: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select().from(feedbackEntries).where(eq(feedbackEntries.userId, ctx.user.id)).orderBy(desc(feedbackEntries.createdAt));
    }),
    submit: protectedProcedure.input(z.object({ category: z.enum(["Website feedback", "Bug report", "Feature request", "Resource suggestion", "Content correction", "General feedback"]), subject: z.string().trim().min(3).max(180), message: z.string().trim().min(10).max(10000), rating: z.number().int().min(1).max(5) })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.insert(feedbackEntries).values({ userId: ctx.user.id, ...input });
      return { ok: true };
    }),
  }),

  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select().from(notifications).where(eq(notifications.userId, ctx.user.id)).orderBy(desc(notifications.createdAt)).limit(30);
    }),
    markRead: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)));
      return { ok: true };
    }),
  }),

  search: protectedProcedure.input(z.object({ term: z.string().trim().min(1).max(100) })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new Error("Portal database is unavailable");
    const pattern = `%${input.term}%`;
    const [careers, resources, courses] = await Promise.all([
      db.select({ slug: careerPaths.slug, title: careerPaths.title, description: careerPaths.description }).from(careerPaths)
        .where(and(eq(careerPaths.published, true), or(like(careerPaths.title, pattern), like(careerPaths.description, pattern)))).limit(8),
      db.select({ id: learningResources.id, title: learningResources.title, description: learningResources.description, skill: learningResources.skill }).from(learningResources)
        .where(and(eq(learningResources.published, true), or(like(learningResources.title, pattern), like(learningResources.description, pattern), like(learningResources.skill, pattern)))).limit(8),
      db.select({ slug: courseCatalog.slug, title: courseCatalog.title, description: courseCatalog.description, domain: courseCatalog.domain }).from(courseCatalog)
        .where(and(eq(courseCatalog.published, true), or(like(courseCatalog.title, pattern), like(courseCatalog.description, pattern), like(courseCatalog.domain, pattern)))).limit(8),
    ]);
    return { careers, resources, courses };
  }),

  exportData: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Portal database is unavailable");
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, ctx.user.id)).limit(1);
    const [activity, goals, notes, feedback, attempts, roadmap, savedResources, enrollments, lessonProgress] = await Promise.all([
      db.select().from(activityEvents).where(eq(activityEvents.userId, ctx.user.id)),
      db.select().from(dailyGoals).where(eq(dailyGoals.userId, ctx.user.id)),
      db.select().from(userNotes).where(eq(userNotes.userId, ctx.user.id)),
      db.select().from(feedbackEntries).where(eq(feedbackEntries.userId, ctx.user.id)),
      db.select().from(practiceAttempts).where(eq(practiceAttempts.userId, ctx.user.id)),
      db.select().from(roadmapProgress).where(eq(roadmapProgress.userId, ctx.user.id)),
      db.select().from(resourceProgress).where(eq(resourceProgress.userId, ctx.user.id)),
      db.select({ enrollment: courseEnrollments, courseTitle: courseCatalog.title }).from(courseEnrollments).innerJoin(courseCatalog, eq(courseEnrollments.courseId, courseCatalog.id)).where(eq(courseEnrollments.userId, ctx.user.id)),
      db.select({ progress: courseLessonProgress, courseTitle: courseCatalog.title }).from(courseLessonProgress).innerJoin(courseEnrollments, eq(courseLessonProgress.enrollmentId, courseEnrollments.id)).innerJoin(courseCatalog, eq(courseEnrollments.courseId, courseCatalog.id)).where(eq(courseEnrollments.userId, ctx.user.id)),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      account: { name: ctx.user.name, email: ctx.user.email, createdAt: ctx.user.createdAt },
      profile, activity, goals, notes, feedback, attempts, roadmapProgress: roadmap, resourceProgress: savedResources,
      courseEnrollments: enrollments, courseLessonProgress: lessonProgress,
    };
  }),

  admin: router({
    overview: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [studentCount] = await db.select({ total: count() }).from(users);
      const [careerCount] = await db.select({ total: count() }).from(careerPaths);
      const [resourceCount] = await db.select({ total: count() }).from(learningResources);
      const [courseCount] = await db.select({ total: count() }).from(courseCatalog);
      const [enrollmentCount] = await db.select({ total: count() }).from(courseEnrollments);
      const [questionCount] = await db.select({ total: count() }).from(practiceQuestions);
      const [feedbackCount] = await db.select({ total: count() }).from(feedbackEntries);
      return { students: studentCount.total, careers: careerCount.total, resources: resourceCount.total, courses: courseCount.total, enrollments: enrollmentCount.total, questions: questionCount.total, feedback: feedbackCount.total };
    }),
    feedback: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select({ feedback: feedbackEntries, studentName: users.name, studentEmail: users.email }).from(feedbackEntries)
        .innerJoin(users, eq(feedbackEntries.userId, users.id)).orderBy(desc(feedbackEntries.createdAt)).limit(100);
    }),
    updateFeedback: adminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["Submitted", "Under Review", "In Progress", "Resolved"]), reply: z.string().max(10000).optional() })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const [existing] = await db.select().from(feedbackEntries).where(eq(feedbackEntries.id, input.id)).limit(1);
      if (!existing) throw new Error("Feedback not found");
      const replyChanged = input.reply !== undefined && input.reply.trim() !== (existing.adminReply ?? "").trim();
      const statusChanged = input.status !== existing.status;
      await db.update(feedbackEntries).set({ status: input.status, ...(input.reply !== undefined ? { adminReply: input.reply } : {}), updatedAt: new Date() }).where(eq(feedbackEntries.id, input.id));
      if (replyChanged || statusChanged) {
        const changes = [statusChanged ? `Status: ${input.status}.` : "", replyChanged && input.reply?.trim() ? `Response: ${input.reply.trim().slice(0, 500)}` : ""].filter(Boolean);
        await db.insert(notifications).values({ userId: existing.userId, title: "Feedback updated", body: changes.join(" ") || "Your feedback was updated." });
      }
      return { ok: true };
    }),
    deleteFeedback: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.delete(feedbackEntries).where(eq(feedbackEntries.id, input.id));
      return { ok: true };
    }),
    resources: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      return db.select().from(learningResources).orderBy(desc(learningResources.updatedAt), learningResources.title);
    }),
    createResource: adminProcedure.input(z.object({ title: z.string().trim().min(2).max(220), description: z.string().trim().min(5).max(10000), category: z.string().trim().min(2).max(100), careerSlug: z.string().max(100).default("general"), skill: z.string().trim().min(1).max(120), difficulty: z.string().max(40), resourceType: z.string().trim().min(2).max(50), url: z.string().url().max(1200).refine((value) => value.startsWith("https://") || value.startsWith("http://")), estimatedMinutes: z.number().int().min(1).max(10000).default(20), isFree: z.boolean().default(true), recommended: z.boolean().default(false), tags: z.array(z.string().trim().min(1).max(100)).max(24).default([]) })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.insert(learningResources).values({ ...input, published: false });
      return { ok: true };
    }),
    updateResource: adminProcedure.input(z.object({ id: z.number().int().positive(), title: z.string().trim().min(2).max(220), description: z.string().trim().min(5).max(10000), category: z.string().trim().min(2).max(100), careerSlug: z.string().max(100), skill: z.string().trim().min(1).max(120), difficulty: z.string().max(40), resourceType: z.string().trim().min(2).max(50), url: z.string().url().max(1200).refine((value) => value.startsWith("https://") || value.startsWith("http://")), estimatedMinutes: z.number().int().min(1).max(10000), isFree: z.boolean(), recommended: z.boolean(), tags: z.array(z.string().trim().min(1).max(100)).max(24) })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      const { id, ...changes } = input;
      await db.update(learningResources).set({ ...changes, updatedAt: new Date() }).where(eq(learningResources.id, id));
      return { ok: true };
    }),
    deleteResource: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.delete(learningResources).where(eq(learningResources.id, input.id));
      return { ok: true };
    }),
    publishResource: adminProcedure.input(z.object({ id: z.number().int().positive(), published: z.boolean() })).mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Portal database is unavailable");
      await db.update(learningResources).set({ published: input.published, updatedAt: new Date() }).where(eq(learningResources.id, input.id));
      return { ok: true };
    }),
  }),
});
