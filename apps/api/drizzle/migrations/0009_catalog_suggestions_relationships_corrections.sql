CREATE TYPE "public"."relationship_type" AS ENUM('continuation', 'sequel', 'prequel', 'spin_off', 'related');--> statement-breakpoint
CREATE TYPE "public"."suggestion_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "correction_requests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"serie_id" uuid,
	"chapter_id" uuid,
	"field" varchar(100) NOT NULL,
	"current_value" text NOT NULL,
	"proposed_value" text NOT NULL,
	"evidence" text NOT NULL,
	"suggestion_status" "suggestion_status" DEFAULT 'pending' NOT NULL,
	"submitted_by" uuid NOT NULL,
	"reviewed_by" uuid,
	"review_reason" text,
	"reviewed_at" timestamp,
	"can_resubmit_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "correction_requests_one_entity_required" CHECK ("serie_id" IS NOT NULL OR "chapter_id" IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX "correction_requests_pending_unique_idx" ON "correction_requests" USING gist (
	"serie_id" WITH =,
	"chapter_id" WITH =,
	"field" WITH =,
	"suggestion_status" WITH =
) WHERE ("suggestion_status" = 'pending');--> statement-breakpoint
CREATE TABLE "serie_relationship_suggestions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"from_serie_id" uuid NOT NULL,
	"to_serie_id" uuid NOT NULL,
	"type" "relationship_type" NOT NULL,
	"evidence" text NOT NULL,
	"suggestion_status" "suggestion_status" DEFAULT 'pending' NOT NULL,
	"submitted_by" uuid NOT NULL,
	"reviewed_by" uuid,
	"review_reason" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "serie_relationship_suggestions_from_serie_id_to_serie_id_type_unique" UNIQUE("from_serie_id","to_serie_id","type")
);
--> statement-breakpoint
CREATE TABLE "serie_relationships" (
	"id" uuid PRIMARY KEY NOT NULL,
	"from_serie_id" uuid NOT NULL,
	"to_serie_id" uuid NOT NULL,
	"type" "relationship_type" NOT NULL,
	"note" varchar(300),
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "serie_relationships_from_serie_id_to_serie_id_unique" UNIQUE("from_serie_id","to_serie_id")
);
--> statement-breakpoint
CREATE TABLE "serie_suggestions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"title" varchar(300) NOT NULL,
	"alternative_titles" varchar(300)[] DEFAULT '{}',
	"author" varchar(200) NOT NULL,
	"artist" varchar(200),
	"publisher" varchar(200),
	"serie_status" "serie_status" DEFAULT 'ongoing' NOT NULL,
	"demographics" "demographics",
	"genres" varchar(50)[] DEFAULT '{}',
	"synopsis" text,
	"cover_image_url" varchar(500),
	"reading_layout" "reading_layout" NOT NULL,
	"is_full_color" boolean DEFAULT false NOT NULL,
	"evidence" text NOT NULL,
	"suggestion_status" "suggestion_status" DEFAULT 'pending' NOT NULL,
	"submitted_by" uuid NOT NULL,
	"reviewed_by" uuid,
	"review_reason" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "correction_requests" ADD CONSTRAINT "correction_requests_serie_id_series_id_fk" FOREIGN KEY ("serie_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "correction_requests" ADD CONSTRAINT "correction_requests_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "correction_requests" ADD CONSTRAINT "correction_requests_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "correction_requests" ADD CONSTRAINT "correction_requests_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" ADD CONSTRAINT "serie_relationship_suggestions_from_serie_id_series_id_fk" FOREIGN KEY ("from_serie_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" ADD CONSTRAINT "serie_relationship_suggestions_to_serie_id_series_id_fk" FOREIGN KEY ("to_serie_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" ADD CONSTRAINT "serie_relationship_suggestions_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationship_suggestions" ADD CONSTRAINT "serie_relationship_suggestions_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationships" ADD CONSTRAINT "serie_relationships_from_serie_id_series_id_fk" FOREIGN KEY ("from_serie_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationships" ADD CONSTRAINT "serie_relationships_to_serie_id_series_id_fk" FOREIGN KEY ("to_serie_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_relationships" ADD CONSTRAINT "serie_relationships_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ADD CONSTRAINT "serie_suggestions_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_suggestions" ADD CONSTRAINT "serie_suggestions_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "series" ADD CONSTRAINT "series_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION update_series_search_vector()
RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(array_to_string(NEW.alternative_titles, ' '), '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.author, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER trigger_update_series_search_vector
BEFORE INSERT OR UPDATE ON "series"
FOR EACH ROW EXECUTE FUNCTION update_series_search_vector();