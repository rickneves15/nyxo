CREATE TYPE "public"."invitation_status" AS ENUM('pending', 'accepted', 'expired', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."partnership_status" AS ENUM('pending', 'active', 'declined', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."project_leader_status" AS ENUM('active', 'removed');--> statement-breakpoint
CREATE TYPE "public"."serie_role" AS ENUM('translator', 'cleaner', 'typesetter', 'qa', 'redrawer');--> statement-breakpoint
CREATE TYPE "public"."team_creation_request_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."team_membership_status" AS ENUM('active', 'removed');--> statement-breakpoint
CREATE TYPE "public"."team_role" AS ENUM('team_admin', 'member');--> statement-breakpoint
CREATE TYPE "public"."team_status" AS ENUM('pending', 'active', 'suspended', 'disbanded');--> statement-breakpoint
CREATE TYPE "public"."asset_type" AS ENUM('raw', 'cleaned', 'redraw', 'translated_text', 'typeset', 'final');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('low', 'normal', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "public"."qa_decision" AS ENUM('approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."release_status" AS ENUM('draft', 'in_progress', 'in_review', 'approved', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."task_status" AS ENUM('todo', 'in_progress', 'done', 'reopened', 'cancelled');--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"email" varchar(320) NOT NULL,
	"invited_by" uuid NOT NULL,
	"status" "invitation_status" DEFAULT 'pending' NOT NULL,
	"token" varchar(64) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"accepted_at" timestamp,
	CONSTRAINT "invitations_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "partnerships" (
	"id" uuid PRIMARY KEY NOT NULL,
	"initiating_team_id" uuid NOT NULL,
	"receiving_team_id" uuid NOT NULL,
	"serie_id" uuid NOT NULL,
	"status" "partnership_status" DEFAULT 'pending' NOT NULL,
	"permissions" text DEFAULT '{"canViewInProgress": true}',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"accepted_at" timestamp,
	"revoked_at" timestamp,
	"can_reinvite_at" timestamp,
	CONSTRAINT "partnerships_initiating_team_id_receiving_team_id_serie_id_unique" UNIQUE("initiating_team_id","receiving_team_id","serie_id")
);
--> statement-breakpoint
CREATE TABLE "project_leader_assignments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"serie_id" uuid NOT NULL,
	"assigned_by" uuid NOT NULL,
	"assigned_at" timestamp DEFAULT now() NOT NULL,
	"status" "project_leader_status" DEFAULT 'active' NOT NULL,
	"removed_at" timestamp,
	CONSTRAINT "project_leader_assignments_team_id_user_id_serie_id_unique" UNIQUE("team_id","user_id","serie_id")
);
--> statement-breakpoint
CREATE TABLE "serie_scoped_roles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"serie_id" uuid NOT NULL,
	"role" "serie_role" NOT NULL,
	"assigned_by" uuid NOT NULL,
	"assigned_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "serie_scoped_roles_team_id_user_id_serie_id_role_unique" UNIQUE("team_id","user_id","serie_id","role")
);
--> statement-breakpoint
CREATE TABLE "team_creation_requests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"requested_by" uuid NOT NULL,
	"team_name" varchar(60) NOT NULL,
	"description" text,
	"motivation" text NOT NULL,
	"status" "team_creation_request_status" DEFAULT 'pending' NOT NULL,
	"reviewed_by" uuid,
	"review_reason" text,
	"can_resubmit_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "team_memberships" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"team_role" "team_role" DEFAULT 'member' NOT NULL,
	"status" "team_membership_status" DEFAULT 'active' NOT NULL,
	"invited_by" uuid,
	"joined_at" timestamp DEFAULT now() NOT NULL,
	"removed_at" timestamp,
	CONSTRAINT "team_memberships_team_id_user_id_unique" UNIQUE("team_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(60) NOT NULL,
	"slug" varchar(80) NOT NULL,
	"description" text,
	"avatar_url" varchar(500),
	"status" "team_status" DEFAULT 'active' NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "teams_slug_unique" UNIQUE("slug"),
	CONSTRAINT "teams_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "assets" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_release_id" uuid NOT NULL,
	"type" "asset_type" NOT NULL,
	"page_number" integer NOT NULL,
	"file_url" varchar(1000) NOT NULL,
	"file_key" varchar(500) NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"width" integer,
	"height" integer,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "assets_chapter_release_id_page_number_type_unique" UNIQUE("chapter_release_id","page_number","type")
);
--> statement-breakpoint
CREATE TABLE "chapter_releases" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_id" uuid NOT NULL,
	"team_id" uuid NOT NULL,
	"language" varchar(10) NOT NULL,
	"reading_layout_override" varchar(20),
	"status" "release_status" DEFAULT 'draft' NOT NULL,
	"current_workflow_stage_id" uuid,
	"workflow_definition_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "chapter_releases_chapter_id_team_id_language_unique" UNIQUE("chapter_id","team_id","language")
);
--> statement-breakpoint
CREATE TABLE "qa_reviews" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_release_id" uuid NOT NULL,
	"reviewed_by" uuid NOT NULL,
	"decision" "qa_decision" NOT NULL,
	"comments" text,
	"page_annotations" text DEFAULT '[]',
	"reviewed_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_release_id" uuid NOT NULL,
	"workflow_stage_id" uuid NOT NULL,
	"type" varchar(100) NOT NULL,
	"assignees" uuid[] DEFAULT '{}' NOT NULL,
	"start_page" integer,
	"end_page" integer,
	"status" "task_status" DEFAULT 'todo' NOT NULL,
	"priority" "priority" DEFAULT 'normal' NOT NULL,
	"due_date" timestamp,
	"rejection_reason" text,
	"created_by" uuid NOT NULL,
	"started_at" timestamp,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_definitions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_stages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"workflow_definition_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"order" integer NOT NULL,
	"required_role" "serie_role",
	"is_skippable" boolean DEFAULT false NOT NULL,
	"is_qa_stage" boolean DEFAULT false NOT NULL,
	CONSTRAINT "workflow_stages_workflow_definition_id_order_unique" UNIQUE("workflow_definition_id","order")
);
--> statement-breakpoint
CREATE TABLE "workflow_state_history" (
	"id" uuid PRIMARY KEY NOT NULL,
	"chapter_release_id" uuid NOT NULL,
	"from_stage_id" uuid,
	"to_stage_id" uuid NOT NULL,
	"transitioned_by" uuid NOT NULL,
	"reason" text,
	"transitioned_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partnerships" ADD CONSTRAINT "partnerships_initiating_team_id_teams_id_fk" FOREIGN KEY ("initiating_team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partnerships" ADD CONSTRAINT "partnerships_receiving_team_id_teams_id_fk" FOREIGN KEY ("receiving_team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_leader_assignments" ADD CONSTRAINT "project_leader_assignments_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_leader_assignments" ADD CONSTRAINT "project_leader_assignments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_leader_assignments" ADD CONSTRAINT "project_leader_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_scoped_roles" ADD CONSTRAINT "serie_scoped_roles_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_scoped_roles" ADD CONSTRAINT "serie_scoped_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serie_scoped_roles" ADD CONSTRAINT "serie_scoped_roles_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_creation_requests" ADD CONSTRAINT "team_creation_requests_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_creation_requests" ADD CONSTRAINT "team_creation_requests_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_memberships" ADD CONSTRAINT "team_memberships_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_memberships" ADD CONSTRAINT "team_memberships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_memberships" ADD CONSTRAINT "team_memberships_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_current_workflow_stage_id_workflow_stages_id_fk" FOREIGN KEY ("current_workflow_stage_id") REFERENCES "public"."workflow_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_releases" ADD CONSTRAINT "chapter_releases_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qa_reviews" ADD CONSTRAINT "qa_reviews_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qa_reviews" ADD CONSTRAINT "qa_reviews_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_workflow_stage_id_workflow_stages_id_fk" FOREIGN KEY ("workflow_stage_id") REFERENCES "public"."workflow_stages"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_definitions" ADD CONSTRAINT "workflow_definitions_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_stages" ADD CONSTRAINT "workflow_stages_workflow_definition_id_workflow_definitions_id_fk" FOREIGN KEY ("workflow_definition_id") REFERENCES "public"."workflow_definitions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_state_history" ADD CONSTRAINT "workflow_state_history_chapter_release_id_chapter_releases_id_fk" FOREIGN KEY ("chapter_release_id") REFERENCES "public"."chapter_releases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_state_history" ADD CONSTRAINT "workflow_state_history_from_stage_id_workflow_stages_id_fk" FOREIGN KEY ("from_stage_id") REFERENCES "public"."workflow_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_state_history" ADD CONSTRAINT "workflow_state_history_to_stage_id_workflow_stages_id_fk" FOREIGN KEY ("to_stage_id") REFERENCES "public"."workflow_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_state_history" ADD CONSTRAINT "workflow_state_history_transitioned_by_users_id_fk" FOREIGN KEY ("transitioned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;