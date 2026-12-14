ALTER TABLE "assets" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
UPDATE "assets" SET "deleted_at" = CURRENT_TIMESTAMP AT TIME ZONE 'UTC' WHERE "is_deleted";--> statement-breakpoint
CREATE UNIQUE INDEX "assets_active_slot_unique" ON "assets" USING btree ("chapter_release_id","page_number","type") WHERE "assets"."deleted_at" is null;--> statement-breakpoint
ALTER TABLE "assets" DROP CONSTRAINT "assets_chapter_release_id_page_number_type_unique";--> statement-breakpoint
ALTER TABLE "assets" DROP COLUMN "is_deleted";
