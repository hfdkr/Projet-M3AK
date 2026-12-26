/**
 * Loads the starting catalogue and guides. Safe to run again: it adds what is missing and never
 * overwrites a category, service or article that an administrator may have edited.
 */
import prisma from "../src/config/database.js";
import { buildSearchText } from "../src/modules/services/services.service.js";
import { ARTICLES } from "./articles.js";
import { CATALOGUE } from "./catalogue/index.js";

export async function seedCatalogue() {
  for (const [categoryIndex, { services, ...category }] of CATALOGUE.entries()) {
    const { id: categoryId } = await prisma.category.upsert({
      where: { slug: category.slug },
      create: { ...category, sortOrder: categoryIndex * 10 },
      update: {},
    });
    await prisma.service.createMany({
      data: services.map((service, index) => ({ ...service, categoryId, sortOrder: index * 10, searchText: buildSearchText(service) })),
      skipDuplicates: true,
    });
  }
  await prisma.article.createMany({ data: ARTICLES.map((article, index) => ({ ...article, sortOrder: index * 10 })), skipDuplicates: true });
}

if (import.meta.main) {
  try {
    await seedCatalogue();
    console.log(`Catalogue ready: ${await prisma.category.count()} categories, ${await prisma.service.count()} services, ${await prisma.article.count()} articles`);
  } finally {
    await prisma.$disconnect();
  }
}
