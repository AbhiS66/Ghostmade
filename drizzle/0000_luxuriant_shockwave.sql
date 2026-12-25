CREATE TABLE `project_briefs` (
	`id` text PRIMARY KEY NOT NULL,
	`received_at` integer NOT NULL,
	`email` text NOT NULL,
	`plan` text NOT NULL,
	`project` text NOT NULL,
	`example` text,
	`extras` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `brief_email_time_idx` ON `project_briefs` (`email`,`received_at`);