ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DATA TYPE "public"."demographics"[] USING "demographics"::text::"public"."demographics"[];--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DATA TYPE "public"."demographics"[] USING "demographics"::text::"public"."demographics"[];--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "chapters" ADD COLUMN "reading_layout_override" "reading_layout";--> statement-breakpoint
ALTER TABLE "chapters" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;