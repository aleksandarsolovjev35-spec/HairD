ALTER TABLE "appointments" DROP CONSTRAINT "appointments_source_valid";--> statement-breakpoint
DROP INDEX "appointments_manage_token_idx";--> statement-breakpoint
ALTER TABLE "appointments" DROP COLUMN "source";--> statement-breakpoint
ALTER TABLE "appointments" DROP COLUMN "manage_token";