CREATE TABLE `course_catalog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title` varchar(220) NOT NULL,
	`description` text NOT NULL,
	`domain` varchar(100) NOT NULL,
	`difficulty` varchar(40) NOT NULL,
	`modules` json NOT NULL,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `course_catalog_id` PRIMARY KEY(`id`),
	CONSTRAINT `course_catalog_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `course_enrollments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`courseId` int NOT NULL,
	`status` enum('in_progress','completed') NOT NULL DEFAULT 'in_progress',
	`enrolledAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `course_enrollments_id` PRIMARY KEY(`id`),
	CONSTRAINT `course_enrollments_user_course_unique` UNIQUE(`userId`,`courseId`)
);
--> statement-breakpoint
CREATE TABLE `course_lesson_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enrollmentId` int NOT NULL,
	`lessonKey` varchar(20) NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `course_lesson_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `course_lesson_progress_enrollment_lesson_unique` UNIQUE(`enrollmentId`,`lessonKey`)
);
--> statement-breakpoint
ALTER TABLE `practice_questions` ADD `company` varchar(80);--> statement-breakpoint
ALTER TABLE `course_enrollments` ADD CONSTRAINT `course_enrollments_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `course_enrollments` ADD CONSTRAINT `course_enrollments_courseId_course_catalog_id_fk` FOREIGN KEY (`courseId`) REFERENCES `course_catalog`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `course_lesson_progress` ADD CONSTRAINT `course_lesson_progress_enrollmentId_course_enrollments_id_fk` FOREIGN KEY (`enrollmentId`) REFERENCES `course_enrollments`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `course_catalog_domain_idx` ON `course_catalog` (`domain`);--> statement-breakpoint
CREATE INDEX `course_enrollments_user_status_idx` ON `course_enrollments` (`userId`,`status`);--> statement-breakpoint
CREATE INDEX `course_lesson_progress_enrollment_idx` ON `course_lesson_progress` (`enrollmentId`);--> statement-breakpoint
CREATE INDEX `practice_questions_company_idx` ON `practice_questions` (`company`);

