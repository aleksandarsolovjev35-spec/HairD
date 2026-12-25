ALTER TABLE "appointments" ADD COLUMN "manage_token" text;--> statement-breakpoint
CREATE UNIQUE INDEX "appointments_manage_token_idx" ON "appointments" USING btree ("manage_token");