DROP INDEX "assets_active_slot_unique";--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "correction_of" uuid;--> statement-breakpoint
ALTER TABLE "assets" ADD COLUMN "pending_correction_at" timestamp;--> statement-breakpoint
ALTER TABLE "qa_reviews" ADD COLUMN "correction_asset_id" uuid;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_correction_of_assets_id_fk" FOREIGN KEY ("correction_of") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qa_reviews" ADD CONSTRAINT "qa_reviews_correction_asset_id_assets_id_fk" FOREIGN KEY ("correction_asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assets_pending_correction_unique" ON "assets" USING btree ("chapter_release_id") WHERE "assets"."pending_correction_at" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "assets_active_slot_unique" ON "assets" USING btree ("chapter_release_id","page_number","type") WHERE "assets"."deleted_at" is null and "assets"."pending_correction_at" is null;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_valid_pending_correction" CHECK ("assets"."pending_correction_at" is null or ("assets"."correction_of" is not null and "assets"."deleted_at" is null));