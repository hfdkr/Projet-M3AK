import prisma from "../../config/database.js";

export const PUBLIC_CATEGORY = { id: true, slug: true, name: true, description: true, icon: true };

export async function listActiveCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    select: { ...PUBLIC_CATEGORY, _count: { select: { services: { where: { isActive: true } } } } },
  });
  return categories.map(({ _count, ...category }) => ({ ...category, serviceCount: _count.services }));
}

export const listAllCategories = () =>
  prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    include: { _count: { select: { services: true } } },
  });

export const createCategory = (data) => prisma.category.create({ data });
export const updateCategory = (id, data) => prisma.category.update({ where: { id }, data });
