ALTER TABLE "items" ADD COLUMN "found_lat" double precision;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "found_lon" double precision;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "custody_lat" double precision;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "custody_lon" double precision;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "is_demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "lang" text DEFAULT 'ca' NOT NULL;--> statement-breakpoint
CREATE INDEX "items_demo_idx" ON "items" USING btree ("is_demo");