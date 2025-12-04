import prisma from "../config/prisma.js";

export const getRoutes = async (req, res) => {
  const { search } = req.query;

  const routes = await prisma.route.findMany({
    where: search
      ? {
          OR: [
            { origin: { contains: search, mode: "insensitive" } },
            { destination: { contains: search, mode: "insensitive" } },
            {
              driver: { name: { contains: search, mode: "insensitive" } }
            },
            {
              truck: { plate: { contains: search, mode: "insensitive" } }
            }
          ]
        }
      : {},
    include: { driver: true, truck: true }
  });

  res.json(routes);
};

export const getRoute = async (req, res) => {
  const route = await prisma.route.findUnique({
    where: { id: Number(req.params.id) },
    include: { driver: true, truck: true }
  });

  res.json(route);
};

export const createRoute = async (req, res) => {
  const { origin, destination, km, status, driverId, truckId } = req.body;

  const route = await prisma.route.create({
    data: { origin, destination, km, status, driverId, truckId }
  });

  // Atualiza KM total do motorista e caminhão
  await prisma.driver.update({
    where: { id: driverId },
    data: { totalKm: { increment: km } }
  });

  await prisma.truck.update({
    where: { id: truckId },
    data: { totalKm: { increment: km } }
  });

  res.json(route);
};

export const updateRoute = async (req, res) => {
  const route = await prisma.route.update({
    where: { id: Number(req.params.id) },
    data: req.body
  });

  res.json(route);
};

export const deleteRoute = async (req, res) => {
  await prisma.route.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Rota removida" });
};
