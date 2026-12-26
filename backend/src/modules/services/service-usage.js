/** Which services people open: a number per service and day, with nothing about who opened it. */
import prisma from "../../config/database.js";
import { notFound } from "../../utils/errors.js";
import { SUMMARY, VISIBLE } from "./services.service.js";

const PERIOD_DAYS = 30;
const POPULAR_COUNT = 8;
const DAY_MS = 86_400_000;

export async function countView(slug) {
  const count = await prisma.$executeRaw`
    INSERT INTO service_views (service_id, day, count)
    SELECT id, (now() AT TIME ZONE 'UTC')::date, 1 FROM services WHERE slug = ${slug} AND is_active
    ON CONFLICT (service_id, day) DO UPDATE SET count = service_views.count + 1`;
  if (count === 0) throw notFound("Service not found");
}

export async function mostViewed(take = POPULAR_COUNT) {
  const since = new Date(Date.now() - PERIOD_DAYS * DAY_MS);
  const totals = await prisma.serviceView.groupBy({
    by: ["serviceId"], where: { day: { gte: since }, service: VISIBLE }, _sum: { count: true }, orderBy: { _sum: { count: "desc" } }, take,
  });
  const services = await prisma.service.findMany({ where: { id: { in: totals.map((row) => row.serviceId) } }, select: SUMMARY });
  const byId = new Map(services.map((service) => [service.id, service]));
  return totals.flatMap(({ serviceId, _sum }) => (byId.has(serviceId) ? [{ ...byId.get(serviceId), views: _sum.count }] : []));
}
