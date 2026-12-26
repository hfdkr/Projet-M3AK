-- CreateEnum
CREATE TYPE "trust_level" AS ENUM ('VERIFIED', 'GENERAL', 'PENDING');

-- CreateEnum
CREATE TYPE "article_kind" AS ENUM ('GUIDE', 'OPPORTUNITY', 'INFORMATION');

-- CreateEnum
CREATE TYPE "message_status" AS ENUM ('NEW', 'IN_PROGRESS', 'CLOSED');

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "audience" JSONB,
ADD COLUMN     "contact" JSONB,
ADD COLUMN     "eligibility" JSONB NOT NULL DEFAULT '{"en":[],"fr":[],"ar":[]}',
ADD COLUMN     "fees" JSONB,
ADD COLUMN     "sources" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "trust" "trust_level" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "verified_at" DATE;

-- CreateTable
CREATE TABLE "saved_services" (
    "user_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_services_pkey" PRIMARY KEY ("user_id","service_id")
);

-- CreateTable
CREATE TABLE "service_views" (
    "service_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "service_views_pkey" PRIMARY KEY ("service_id","day")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "status" "request_status" NOT NULL,
    "read_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" VARCHAR(80) NOT NULL,
    "kind" "article_kind" NOT NULL,
    "title" JSONB NOT NULL,
    "summary" JSONB NOT NULL,
    "body" JSONB NOT NULL,
    "service_slugs" VARCHAR(80)[],
    "sources" JSONB NOT NULL DEFAULT '[]',
    "trust" "trust_level" NOT NULL DEFAULT 'PENDING',
    "verified_at" DATE,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "support_messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference" VARCHAR(20) NOT NULL,
    "user_id" UUID,
    "full_name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "topic" VARCHAR(20) NOT NULL,
    "message" VARCHAR(2000) NOT NULL,
    "status" "message_status" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "support_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_services_service_id_idx" ON "saved_services"("service_id");

-- CreateIndex
CREATE INDEX "service_views_day_idx" ON "service_views"("day");

-- CreateIndex
CREATE INDEX "notifications_user_id_created_at_idx" ON "notifications"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "notifications_request_id_idx" ON "notifications"("request_id");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE INDEX "articles_is_published_kind_sort_order_idx" ON "articles"("is_published", "kind", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "support_messages_reference_key" ON "support_messages"("reference");

-- CreateIndex
CREATE INDEX "support_messages_status_created_at_idx" ON "support_messages"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "support_messages_user_id_idx" ON "support_messages"("user_id");

-- AddForeignKey
ALTER TABLE "saved_services" ADD CONSTRAINT "saved_services_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_services" ADD CONSTRAINT "saved_services_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_views" ADD CONSTRAINT "service_views_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "service_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- "Verified" is a promise to the reader: it needs a date and at least one source.
ALTER TABLE "services"
  ADD CONSTRAINT "services_verified_has_proof" CHECK (trust <> 'VERIFIED' OR (verified_at IS NOT NULL AND jsonb_array_length(sources) > 0));

ALTER TABLE "articles"
  ADD CONSTRAINT "articles_verified_has_proof" CHECK (trust <> 'VERIFIED' OR (verified_at IS NOT NULL AND jsonb_array_length(sources) > 0));

ALTER TABLE "service_views"
  ADD CONSTRAINT "service_views_count_positive" CHECK (count > 0);

ALTER TABLE "support_messages"
  ADD CONSTRAINT "support_messages_not_blank" CHECK (btrim(message) <> '');
