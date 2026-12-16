-- Convert demographics from enum to enum[] in series and serie_suggestions
-- Use ARRAY[] constructor to properly convert single enum value to array
-- Add reading_layout_override and updated_at to chapters

ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DATA TYPE "public"."demographics"[] USING CASE WHEN "demographics" IS NULL THEN '{}'::"public"."demographics"[] ELSE ARRAY["demographics"]::"public"."demographics"[] END;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DATA TYPE "public"."demographics"[] USING CASE WHEN "demographics" IS NULL THEN '{}'::"public"."demographics"[] ELSE ARRAY["demographics"]::"public"."demographics"[] END;--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "chapters" ADD COLUMN "reading_layout_override" "reading_layout";--> statement-breakpoint
ALTER TABLE "chapters" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;