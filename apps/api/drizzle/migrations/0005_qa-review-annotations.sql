ALTER TABLE "qa_reviews" ALTER COLUMN "page_annotations" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "qa_reviews" ALTER COLUMN "page_annotations" TYPE jsonb USING (
  CASE WHEN "page_annotations" IS JSON ARRAY THEN "page_annotations"::jsonb
       ELSE to_jsonb("page_annotations")
  END
);--> statement-breakpoint
ALTER TABLE "qa_reviews" ALTER COLUMN "page_annotations" SET DEFAULT '[]'::jsonb;
