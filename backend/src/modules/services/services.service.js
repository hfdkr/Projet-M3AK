import { Prisma } from "@prisma/client";
import prisma from "../../config/database.js";
import { notFound } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { normalizeSearch, searchWords } from "../../utils/search.js";
import { requireProof } from "../../utils/trust.js";
import { PUBLIC_CATEGORY } from "../categories/categories.service.js";

const ORDER = [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { slug: "asc" }];
export const VISIBLE = { isActive: true, category: { isActive: true } };
export const SUMMARY = { id: true, slug: true, name: true, summary: true, isRequestable: true, trust: true, category: { select: PUBLIC_CATEGORY } };
const DETAIL = {
  ...SUMMARY, requirements: true, steps: true, officialUrl: true, categoryId: true,
  audience: true, eligibility: true, fees: true, contact: true, sources: true, verifiedAt: true,
};
const RELATED_COUNT = 4;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function listServices({ category, q, online, verified, ...paging }) {
  const words = searchWords(q ?? "");
  const where = {
    ...VISIBLE,
    ...(online && { isRequestable: true }),
    ...(verified && { trust: "VERIFIED" }),
    ...(category && { category: { isActive: true, slug: category } }),
    ...(words.length > 0 && { AND: words.map((word) => ({ searchText: { contains: word } })) }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.service.findMany({ where, orderBy: ORDER, select: SUMMARY, ...toSkipTake(paging) }),
    prisma.service.count({ where }),
  ]);
  return { items, meta: toMeta(paging, total) };
}

/** Accepts the id or the slug, so page addresses can stay readable. */
export async function getService(idOrSlug) {
  const key = UUID.test(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug };
  const service = await prisma.service.findFirst({ where: { ...key, ...VISIBLE }, select: DETAIL });
  if (!service) throw notFound("Service not found");
  const { categoryId, ...detail } = service;
  const [related, guides] = await Promise.all([
    prisma.service.findMany({ where: { categoryId, id: { not: service.id }, isActive: true }, orderBy: ORDER, select: SUMMARY, take: RELATED_COUNT }),
    prisma.article.findMany({
      where: { isPublished: true, serviceSlugs: { has: service.slug } },
      orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
      select: { slug: true, kind: true, title: true, summary: true },
    }),
  ]);
  return { ...detail, related, guides };
}

/** For the assistant: names and search text, normalised the same way as the question. */
export async function listForMatching() {
  const services = await prisma.service.findMany({ where: VISIBLE, orderBy: ORDER, select: { slug: true, name: true, searchText: true } });
  return services.map((service) => ({ ...service, nameText: normalizeSearch(Object.values(service.name).join(" ")) }));
}

export async function listAllServices(paging) {
  const [items, total] = await prisma.$transaction([
    prisma.service.findMany({
      orderBy: ORDER,
      include: { category: { select: PUBLIC_CATEGORY }, _count: { select: { requests: true } } },
      omit: { searchText: true },
      ...toSkipTake(paging),
    }),
    prisma.service.count(),
  ]);
  return { items, meta: toMeta(paging, total) };
}

export const buildSearchText = ({ name, summary }) =>
  normalizeSearch([...Object.values(name), ...Object.values(summary)].join(" "));

/** Prisma needs an explicit marker to store NULL, rather than the JSON value null, in a JSON column. */
const JSON_COLUMNS = ["audience", "fees", "contact"];
const withDatabaseNulls = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value === null && JSON_COLUMNS.includes(key) ? Prisma.DbNull : value]));

export function createService(data) {
  requireProof(data);
  return prisma.service.create({ data: { ...withDatabaseNulls(data), searchText: buildSearchText(data) }, omit: { searchText: true } });
}

export async function updateService(id, patch) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.service.findUniqueOrThrow({ where: { id } });
    const next = { ...current, ...patch };
    requireProof(next);
    const data = { ...withDatabaseNulls(patch), searchText: buildSearchText(next) };
    return tx.service.update({ where: { id }, data, omit: { searchText: true } });
  });
}
