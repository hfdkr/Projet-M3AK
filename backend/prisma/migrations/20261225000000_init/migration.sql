-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "role" AS ENUM ('CITIZEN', 'ADMIN');

-- CreateEnum
CREATE TYPE "request_status" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'ACTION_REQUIRED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "block_status" AS ENUM ('ACTIVE', 'EXPIRED', 'RELEASED');

-- CreateEnum
CREATE TYPE "security_event_type" AS ENUM ('LOGIN_FAILED', 'ACCESS_DENIED', 'SUSPICIOUS_REQUEST', 'RATE_LIMITED', 'IP_BLOCKED', 'IP_UNBLOCKED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(254) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(20),
    "city" VARCHAR(80),
    "role" "role" NOT NULL DEFAULT 'CITIZEN',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "onboarded_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "token_hash" CHAR(64) NOT NULL,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" VARCHAR(60) NOT NULL,
    "name" JSONB NOT NULL,
    "description" JSONB NOT NULL,
    "icon" VARCHAR(40) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" VARCHAR(80) NOT NULL,
    "category_id" UUID NOT NULL,
    "name" JSONB NOT NULL,
    "summary" JSONB NOT NULL,
    "requirements" JSONB NOT NULL,
    "steps" JSONB NOT NULL,
    "official_url" VARCHAR(300),
    "search_text" TEXT NOT NULL,
    "is_requestable" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_requests" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference" VARCHAR(20) NOT NULL,
    "user_id" UUID NOT NULL,
    "submission_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "status" "request_status" NOT NULL DEFAULT 'SUBMITTED',
    "details" VARCHAR(2000) NOT NULL,
    "contact_phone" VARCHAR(20) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "service_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "request_status_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "request_id" UUID NOT NULL,
    "from_status" "request_status",
    "to_status" "request_status" NOT NULL,
    "note" VARCHAR(1000),
    "changed_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "request_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocked_ips" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ip_address" VARCHAR(49) NOT NULL,
    "reason" VARCHAR(60) NOT NULL,
    "status" "block_status" NOT NULL DEFAULT 'ACTIVE',
    "request_count" INTEGER NOT NULL,
    "block_count" INTEGER NOT NULL DEFAULT 1,
    "first_seen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "blocked_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "blocked_ips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "security_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" "security_event_type" NOT NULL,
    "ip_address" VARCHAR(49) NOT NULL,
    "method" VARCHAR(8),
    "path" VARCHAR(200),
    "detail" VARCHAR(100),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "security_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_counters" (
    "key" VARCHAR(120) NOT NULL,
    "count" INTEGER NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "rate_counters_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_created_at_idx" ON "users"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "services_slug_key" ON "services"("slug");

-- CreateIndex
CREATE INDEX "services_category_id_is_active_sort_order_idx" ON "services"("category_id", "is_active", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "service_requests_reference_key" ON "service_requests"("reference");

-- CreateIndex
CREATE INDEX "service_requests_user_id_created_at_idx" ON "service_requests"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "service_requests_status_created_at_idx" ON "service_requests"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "service_requests_service_id_idx" ON "service_requests"("service_id");

-- CreateIndex
CREATE UNIQUE INDEX "service_requests_user_id_submission_id_key" ON "service_requests"("user_id", "submission_id");

-- CreateIndex
CREATE INDEX "request_status_history_request_id_created_at_idx" ON "request_status_history"("request_id", "created_at");

-- CreateIndex
CREATE INDEX "request_status_history_changed_by_id_idx" ON "request_status_history"("changed_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "blocked_ips_ip_address_key" ON "blocked_ips"("ip_address");

-- CreateIndex
CREATE INDEX "blocked_ips_status_expires_at_idx" ON "blocked_ips"("status", "expires_at");

-- CreateIndex
CREATE INDEX "security_events_created_at_idx" ON "security_events"("created_at" DESC);

-- CreateIndex
CREATE INDEX "security_events_ip_address_created_at_idx" ON "security_events"("ip_address", "created_at" DESC);

-- CreateIndex
CREATE INDEX "rate_counters_expires_at_idx" ON "rate_counters"("expires_at");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "service_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ---------------------------------------------------------------------------
-- Written by hand: rules that Prisma's schema language cannot express.
-- ---------------------------------------------------------------------------

-- Counters are temporary: skipping the write-ahead log makes them cheap, and a crash only resets them.
ALTER TABLE "rate_counters" SET UNLOGGED;

-- A localized text has a non-empty string in the three languages.
CREATE FUNCTION is_localized_text(value jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT bool_and((jsonb_typeof(value -> lang) = 'string' AND btrim(value ->> lang) <> '') IS TRUE)
  FROM unnest(ARRAY['en', 'fr', 'ar']) AS lang
$$;

-- A localized list has an array in the three languages.
CREATE FUNCTION is_localized_list(value jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT bool_and((jsonb_typeof(value -> lang) = 'array') IS TRUE)
  FROM unnest(ARRAY['en', 'fr', 'ar']) AS lang
$$;

ALTER TABLE "users"
  ADD CONSTRAINT "users_email_lowercase" CHECK (email = lower(email) AND position('@' IN email) > 1),
  ADD CONSTRAINT "users_full_name_not_blank" CHECK (btrim(full_name) <> '');

ALTER TABLE "sessions"
  ADD CONSTRAINT "sessions_expiry_after_creation" CHECK (expires_at > created_at);

ALTER TABLE "categories"
  ADD CONSTRAINT "categories_slug_format" CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT "categories_name_localized" CHECK (is_localized_text(name)),
  ADD CONSTRAINT "categories_description_localized" CHECK (is_localized_text(description)),
  ADD CONSTRAINT "categories_sort_order_positive" CHECK (sort_order >= 0);

ALTER TABLE "services"
  ADD CONSTRAINT "services_slug_format" CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT "services_name_localized" CHECK (is_localized_text(name)),
  ADD CONSTRAINT "services_summary_localized" CHECK (is_localized_text(summary)),
  ADD CONSTRAINT "services_requirements_localized" CHECK (is_localized_list(requirements)),
  ADD CONSTRAINT "services_steps_localized" CHECK (is_localized_list(steps)),
  ADD CONSTRAINT "services_official_url_http" CHECK (official_url ~ '^https?://'),
  ADD CONSTRAINT "services_sort_order_positive" CHECK (sort_order >= 0);

ALTER TABLE "service_requests"
  ADD CONSTRAINT "service_requests_reference_format" CHECK (reference ~ '^M3-[2-9A-Z]{8}$'),
  ADD CONSTRAINT "service_requests_details_not_blank" CHECK (btrim(details) <> '');

ALTER TABLE "request_status_history"
  ADD CONSTRAINT "request_status_history_real_change" CHECK (from_status IS DISTINCT FROM to_status);

ALTER TABLE "blocked_ips"
  ADD CONSTRAINT "blocked_ips_expiry_after_block" CHECK (expires_at >= blocked_at),
  ADD CONSTRAINT "blocked_ips_counts_positive" CHECK (request_count > 0 AND block_count > 0);

ALTER TABLE "rate_counters"
  ADD CONSTRAINT "rate_counters_count_positive" CHECK (count > 0);

-- The history of a request is an audit trail. Only the database itself may touch a row, through
-- its foreign keys (depth > 1): forgetting who made a change, or removing a whole request.
CREATE FUNCTION keep_request_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF pg_trigger_depth() > 1 THEN
    RETURN CASE TG_OP WHEN 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'request_status_history is append-only';
END
$$;

CREATE TRIGGER "request_status_history_append_only"
  BEFORE UPDATE OR DELETE ON "request_status_history"
  FOR EACH ROW EXECUTE FUNCTION keep_request_history();
