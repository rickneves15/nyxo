CREATE TYPE "public"."publication_status" AS ENUM('live');--> statement-breakpoint
CREATE TYPE "public"."publication_visibility" AS ENUM('private');--> statement-breakpoint
CREATE TABLE "publications" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_release_id" uuid NOT NULL,
	"visibility" "publication_visibility" DEFAULT 'private' NOT NULL,
	"status" "publication_status" DEFAULT 'live' NOT NULL,
	"published_by" uuid NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "publications_chapter_release_id_unique" UNIQUE("chapter_release_id")
);
--> statement-breakpoint
ALTER TABLE "publications" ADD CONSTRAINT "publications_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "publications" ADD CONSTRAINT "publications_published_by_users_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;