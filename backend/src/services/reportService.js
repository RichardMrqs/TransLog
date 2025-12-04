import prisma from "../config/prisma.js";

export const generateReport = async (filters) => {
  const {
    driver,
    truck,
    status,
    periodStart,
    periodEnd
  } = filters;

  const where = {
    AND: []
  };

  if (driver) where.AND.push({ driver: { name: { contains: driver, mode: "insensitive" } } });
  if (truck) where.AND.push({ truck: { plate: { contains: truck, mode: "insensitive" } } });
  if (status) where.AND.push({ status });

  if (periodStart && periodEnd) {
    where.AND.push({
      createdAt: {
        gte: new Date(periodStart),
        lte: new Date(periodEnd)
      }
    });
  }

  const routes = await prisma.route.findMany({
    where,
    include: { driver: true, truck: true }
  });

  const vehicles = await prisma.vehicle.findMany();
  const drivers = await prisma.driver.findMany();
  const trucks = await prisma.truck.findMany();

  return {
    totalRoutes: routes.length,
    drivers,
    trucks,
    vehicles,
    routes
  };
};
