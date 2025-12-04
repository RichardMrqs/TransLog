import prisma from "../config/prisma.js";

export const getDrivers = async (req, res) => {
  const drivers = await prisma.driver.findMany();
  res.json(drivers);
};

export const getDriver = async (req, res) => {
  const driver = await prisma.driver.findUnique({
    where: { id: Number(req.params.id) }
  });
  res.json(driver);
};

export const createDriver = async (req, res) => {
  const { name, cnh, monthsWorked } = req.body;

  const driver = await prisma.driver.create({
    data: { name, cnh, monthsWorked }
  });

  res.json(driver);
};

export const updateDriver = async (req, res) => {
  const driver = await prisma.driver.update({
    where: { id: Number(req.params.id) },
    data: req.body
  });

  res.json(driver);
};

export const deleteDriver = async (req, res) => {
  await prisma.driver.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Motorista deletado" });
};
