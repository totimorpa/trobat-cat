CREATE TABLE "claims" (
	"id" serial PRIMARY KEY NOT NULL,
	"item_id" integer NOT NULL,
	"name" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"proof" text NOT NULL,
	"lost_on" date,
	"status" text DEFAULT 'pendent' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" serial PRIMARY KEY NOT NULL,
	"ref" text NOT NULL,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"private_details" text DEFAULT '' NOT NULL,
	"photo_url" text,
	"municipality_code" text NOT NULL,
	"province_code" text NOT NULL,
	"place_found" text DEFAULT '' NOT NULL,
	"found_on" date NOT NULL,
	"custody_type" text NOT NULL,
	"custody_name" text DEFAULT '' NOT NULL,
	"custody_address" text DEFAULT '' NOT NULL,
	"custody_hours" text DEFAULT '' NOT NULL,
	"custody_phone" text DEFAULT '' NOT NULL,
	"reporter_name" text DEFAULT '' NOT NULL,
	"reporter_email" text DEFAULT '' NOT NULL,
	"reporter_phone" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'custodiat' NOT NULL,
	"manage_token" text NOT NULL,
	"search_text" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"returned_at" timestamp with time zone,
	CONSTRAINT "items_ref_unique" UNIQUE("ref"),
	CONSTRAINT "items_manage_token_unique" UNIQUE("manage_token")
);
--> statement-breakpoint
CREATE TABLE "support_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"topic" text NOT NULL,
	"item_ref" text DEFAULT '' NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'obert' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "claims_item_idx" ON "claims" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "items_status_idx" ON "items" USING btree ("status");--> statement-breakpoint
CREATE INDEX "items_muni_idx" ON "items" USING btree ("municipality_code");--> statement-breakpoint
CREATE INDEX "items_found_idx" ON "items" USING btree ("found_on");