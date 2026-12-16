-- Fix catalog schema: fix demographics enum->enum[] conversion
-- Migration 0009 had incorrect SQL for enum->enum[] conversion

-- Fix series.demographics if still enum
ALTER TABLE "series" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" 
    SET DATA TYPE "public"."demographics"[] 
    USING CASE WHEN "demographics" IS NULL THEN '{}'::"public"."demographics"[] 
               ELSE ARRAY["demographics"]::"public"."demographics"[] END;--> statement-breakpoint
ALTER TABLE "series" ALTER COLUMN "demographics" SET DEFAULT '{}';--> statement-breakpoint

-- Fix serie_suggestions.demographics if still enum
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" 
    SET DATA TYPE "public"."demographics"[] 
    USING CASE WHEN "demographics" IS NULL THEN '{}'::"public"."demographics"[] 
               ELSE ARRAY["demographics"]::"public"."demographics"[] END;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ALTER COLUMN "demographics" SET DEFAULT '{}';