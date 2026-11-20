CREATE TABLE IF NOT EXISTS `activity_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`kind` varchar(80) NOT NULL,
	`title` varchar(220) NOT NULL,
	`minutes` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `career_paths` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title` varchar(160) NOT NULL,
	`description` text NOT NULL,
	`difficulty` varchar(40) NOT NULL,
	`estimatedDuration` varchar(80) NOT NULL,
	`demand` varchar(80) NOT NULL,
	`skills` json NOT NULL,
	`icon` varchar(40) NOT NULL DEFAULT 'route',
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `career_paths_id` PRIMARY KEY(`id`),
	CONSTRAINT `career_paths_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `daily_goals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`label` varchar(180) NOT NULL,
	`target` int NOT NULL DEFAULT 1,
	`completedAt` timestamp,
	`goalDate` varchar(10) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `daily_goals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `feedback_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`category` varchar(60) NOT NULL,
	`subject` varchar(180) NOT NULL,
	`message` text NOT NULL,
	`rating` int NOT NULL,
	`status` enum('Submitted','Under Review','In Progress','Resolved') NOT NULL DEFAULT 'Submitted',
	`adminReply` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feedback_entries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `learning_resources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(220) NOT NULL,
	`description` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`careerSlug` varchar(100) NOT NULL DEFAULT 'general',
	`skill` varchar(120) NOT NULL,
	`difficulty` varchar(40) NOT NULL,
	`resourceType` varchar(50) NOT NULL,
	`url` varchar(1200) NOT NULL,
	`estimatedMinutes` int NOT NULL DEFAULT 20,
	`isFree` boolean NOT NULL DEFAULT true,
	`recommended` boolean NOT NULL DEFAULT false,
	`tags` json NOT NULL,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `learning_resources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`body` text NOT NULL,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `practice_attempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`questionId` int NOT NULL,
	`selectedIndex` int NOT NULL,
	`isCorrect` boolean NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `practice_attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `practice_questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`category` varchar(100) NOT NULL,
	`topic` varchar(120) NOT NULL,
	`difficulty` enum('Easy','Medium','Hard') NOT NULL,
	`prompt` text NOT NULL,
	`choices` json NOT NULL,
	`correctIndex` int NOT NULL,
	`explanation` text NOT NULL,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `practice_questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `resource_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`resourceId` int NOT NULL,
	`bookmarked` boolean NOT NULL DEFAULT false,
	`completedAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `resource_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `resource_progress_user_resource_unique` UNIQUE(`userId`,`resourceId`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `roadmap_phases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`careerPathId` int NOT NULL,
	`sortOrder` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`summary` text NOT NULL,
	`topics` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roadmap_phases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `roadmap_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phaseId` int NOT NULL,
	`completed` boolean NOT NULL DEFAULT false,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `roadmap_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `roadmap_progress_user_phase_unique` UNIQUE(`userId`,`phaseId`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `user_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`content` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `user_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`university` varchar(200),
	`college` varchar(200),
	`department` varchar(160),
	`graduationYear` int,
	`studentId` varchar(100),
	`careerGoal` varchar(160),
	`skillLevel` enum('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_profiles_user_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `activity_events` ADD CONSTRAINT `activity_events_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `daily_goals` ADD CONSTRAINT `daily_goals_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `feedback_entries` ADD CONSTRAINT `feedback_entries_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `practice_attempts` ADD CONSTRAINT `practice_attempts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `practice_attempts` ADD CONSTRAINT `practice_attempts_questionId_practice_questions_id_fk` FOREIGN KEY (`questionId`) REFERENCES `practice_questions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `resource_progress` ADD CONSTRAINT `resource_progress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `resource_progress` ADD CONSTRAINT `resource_progress_resourceId_learning_resources_id_fk` FOREIGN KEY (`resourceId`) REFERENCES `learning_resources`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `roadmap_phases` ADD CONSTRAINT `roadmap_phases_careerPathId_career_paths_id_fk` FOREIGN KEY (`careerPathId`) REFERENCES `career_paths`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `roadmap_progress` ADD CONSTRAINT `roadmap_progress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `roadmap_progress` ADD CONSTRAINT `roadmap_progress_phaseId_roadmap_phases_id_fk` FOREIGN KEY (`phaseId`) REFERENCES `roadmap_phases`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_notes` ADD CONSTRAINT `user_notes_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_profiles` ADD CONSTRAINT `user_profiles_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `activity_events_user_created_idx` ON `activity_events` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `daily_goals_user_date_idx` ON `daily_goals` (`userId`,`goalDate`);--> statement-breakpoint
CREATE INDEX `feedback_entries_user_created_idx` ON `feedback_entries` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `feedback_entries_status_idx` ON `feedback_entries` (`status`);--> statement-breakpoint
CREATE INDEX `learning_resources_career_idx` ON `learning_resources` (`careerSlug`);--> statement-breakpoint
CREATE INDEX `learning_resources_skill_idx` ON `learning_resources` (`skill`);--> statement-breakpoint
CREATE INDEX `notifications_user_created_idx` ON `notifications` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `practice_attempts_user_created_idx` ON `practice_attempts` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `practice_questions_category_idx` ON `practice_questions` (`category`,`topic`);--> statement-breakpoint
CREATE INDEX `resource_progress_user_idx` ON `resource_progress` (`userId`);--> statement-breakpoint
CREATE INDEX `roadmap_phases_path_order_idx` ON `roadmap_phases` (`careerPathId`,`sortOrder`);--> statement-breakpoint
CREATE INDEX `roadmap_progress_user_idx` ON `roadmap_progress` (`userId`);--> statement-breakpoint
CREATE INDEX `user_notes_user_updated_idx` ON `user_notes` (`userId`,`updatedAt`);