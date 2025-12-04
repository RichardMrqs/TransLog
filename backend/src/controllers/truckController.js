import prisma from "../config/prisma.js";

export const getTrucks = async (req, res) => {
  const trucks = await prisma.truck.findMany();
  res.json(trucks);
};

export const createTruck = async (req, res) => {
  const { name, plate } = req.body;

  const truck = await prisma.truck.create({
    data: { name, plate }
  });

  res.json(truck);
};
