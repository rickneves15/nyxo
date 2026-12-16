ALTER TABLE "serie_relationship_suggestions" DROP CONSTRAINT "serie_relationship_suggestions_from_serie_id_to_serie_id_type_u";--> statement-breakpoint
ALTER TABLE "partnerships" DROP CONSTRAINT "partnerships_initiating_team_id_receiving_team_id_serie_id_uniq";--> statement-breakpoint
ALTER TABLE "correction_requests" DROP CONSTRAINT "correction_requests_one_entity_required";--> statement-breakpoint
ALTER TABLE "assets" DROP CONSTRAINT "assets_valid_pending_correction";--> statement-breakpoint
ALTER TABLE "correction_requests" DROP CONSTRAINT "correction_requests_submitted_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "correction_requests" DROP CONSTRAINT "correction_requests_reviewed_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" DROP CONSTRAINT "serie_relationship_suggestions_submitted_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" DROP CONSTRAINT "serie_relationship_suggestions_reviewed_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "serie_relationships" DROP CONSTRAINT "serie_relationships_created_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "serie_suggestions" DROP CONSTRAINT "serie_suggestions_submitted_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "serie_suggestions" DROP CONSTRAINT "serie_suggestions_reviewed_by_users_id_fk";
--> statement-breakpoint
ALTER TABLE "chapter_releases" DROP CONSTRAINT "chapter_releases_current_workflow_stage_id_workflow_stages_id_f";
--> statement-breakpoint
ALTER TABLE "chapter_releases" DROP CONSTRAINT "chapter_releases_workflow_definition_id_workflow_definitions_id";
--> statement-breakpoint
ALTER TABLE "workflow_stages" DROP CONSTRAINT "workflow_stages_workflow_definition_id_workflow_definitions_id_";
--> statement-breakpoint
ALTER TABLE "workflow_state_history" DROP CONSTRAINT "workflow_state_history_chapter_release_id_chapter_releases_id_f";
--> statement-breakpoint
DROP INDEX "users_email_idx";--> statement-breakpoint
DROP INDEX "sessions_refresh_token_hash_idx";--> statement-breakpoint
DROP INDEX "sessions_user_id_idx";--> statement-breakpoint
DROP INDEX "sessions_valid_idx";--> statement-breakpoint
DROP INDEX "assets_active_slot_unique";--> statement-breakpoint
DROP INDEX "assets_pending_correction_unique";--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "alternative_titles" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "genres" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "assignees" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "alternative_titles" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "genres" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "chapters" ALTER COLUMN "chapter_number" SET DATA TYPE integer USING "chapter_number"::integer;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_current_workflow_stage_id_workflow_stages_id_fk" FOREIGN KEY ("current_workflow_stage_id") REFERENCES "public"."workflow_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_stages" ADD CONSTRAINT "workflow_stages_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_state_history" ADD CONSTRAINT "workflow_state_history_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "sessions_refresh_token_hash_idx" ON "sessions" USING btree ("refresh_token_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_valid_idx" ON "sessions" USING btree ("user_id","revoked_at","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "assets_active_slot_unique" ON "assets" USING btree ("chapter_release_id","page_number","type") WHERE "assets"."deleted_at" is null and "assets"."pending_correction_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "assets_pending_correction_unique" ON "assets" USING btree ("chapter_release_id") WHERE "assets"."pending_correction_at" is not null;--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" ADD CONSTRAINT "serie_relationship_suggestions_from_serie_id_to_serie_id_type_unique" UNIQUE("from_serie_id","to_serie_id","type");--> statement-breakpoint
ALTER TABLE "partnerships" ADD CONSTRAINT "partnerships_initiating_team_id_receiving_team_id_serie_id_unique" UNIQUE("initiating_team_id","receiving_team_id","serie_id");--> statement-breakpoint
ALTER TABLE "series" ADD CONSTRAINT "series_title_unique" UNIQUE("title");--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_valid_pending_correction" CHECK ("assets"."pending_correction_at" is null or ("assets"."correction_of" is not null and "assets"."deleted_at" is null));