CREATE TYPE "public"."demographics" AS ENUM('shounen', 'shoujo', 'seinen', 'josei', 'kodomomuke');--> statement-breakpoint
CREATE TYPE "public"."reading_layout" AS ENUM('pages', 'long_strip', 'western');--> statement-breakpoint
CREATE TYPE "public"."serie_status" AS ENUM('ongoing', 'completed', 'hiatus', 'cancelled');--> statement-breakpoint
CREATE TABLE "chapters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"serie_id" uuid NOT NULL,
	"chapter_number" varchar(20) NOT NULL,
	"title" varchar(200),
	"volume_number" integer,
	"language" varchar(10) NOT NULL,
	"page_count" integer,
	"published_date" date,
	"is_special" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "chapters_serie_id_chapter_number_language_unique" UNIQUE("serie_id","chapter_number","language")
);
--> statement-breakpoint
CREATE TABLE "series" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(300) NOT NULL,
	"alternative_titles" varchar(300)[] DEFAULT '{}',
	"author" varchar(200) NOT NULL,
	"artist" varchar(200),
	"publisher" varchar(200),
	"status" "serie_status" DEFAULT 'ongoing' NOT NULL,
	"demographics" "demographics",
	"genres" varchar(50)[] DEFAULT '{}',
	"synopsis" text,
	"cover_image_url" varchar(500),
	"reading_layout" "reading_layout" NOT NULL,
	"is_full_color" boolean DEFAULT false NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"is_official" boolean DEFAULT false NOT NULL,
	"search_vector" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_serie_id_series_id_fk" FOREIGN KEY ("serie_id") REFERENCES "public"."series"("id") ON DELETE restrict ON UPDATE no action;