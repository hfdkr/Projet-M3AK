import prisma from "../../config/database.js";
import { notFound } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { normalizeSearch } from "../../utils/search.js";
import { PUBLIC_CATEGORY } from "../categories/categories.service.js";

const ORDER = [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { slug: "asc" }];
const VISIBLE = { isActive: true, category: { isActive: true } };
const SUMMARY = { id: true, slug: true, name: true, summary: true, isRequestable: true, category: { select: PUBLIC_CATEGORY } };
const DETAIL = { ...SUMMARY, requirements: true, steps: true, officialUrl: true };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function listServices({ category, q, ...paging }) {
  const words = normalizeSearch(q ?? "").split(" ").filter(Boolean);
  const where = {
    ...VISIBLE,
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
  return service;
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

export const createService = (data) =>
  prisma.service.create({ data: { ...data, searchText: buildSearchText(data) }, omit: { searchText: true } });

export async function updateService(id, patch) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.service.findUniqueOrThrow({ where: { id } });
    const searchText = buildSearchText({ ...current, ...patch });
    return tx.service.update({ where: { id }, data: { ...patch, searchText }, omit: { searchText: true } });
  });
}
