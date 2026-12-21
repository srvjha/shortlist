CREATE TYPE "public"."activity_kind" AS ENUM('downloaded', 'save_blocked', 'download_blocked', 'request_failed', 'limit_hit');--> statement-breakpoint
ALTER TYPE "public"."ai_step" ADD VALUE 'journey_summary';--> statement-breakpoint
CREATE TABLE "activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "activity_kind" NOT NULL,
	"detail" text NOT NULL,
	"route" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_user_id_created_at_index" ON "activity" USING btree ("user_id","created_at");--> statement-breakpoint
-- The downloads known so far, so nobody who already has their PDF reads as stuck.
INSERT INTO "activity" ("user_id", "kind", "detail", "created_at") SELECT "user_id", 'downloaded', 'a resume PDF', "created_at" FROM "pdf_downloads";
