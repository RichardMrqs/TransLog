import prisma from "../config/prisma.js";

export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: {
        truck: true
      }
    });
    return res.json(vehicles);
  } catch (error) {
    console.error("Erro ao buscar veículos:", error);
    return res.status(500).json({ error: "Erro ao buscar veículos" });
  }
};

export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: Number(id) },
      include: {
        truck: true
      }
    });
    
    if (!vehicle) {
      return res.status(404).json({ error: "Veículo não encontrado" });
    }
    
    return res.json(vehicle);
  } catch (error) {
    console.error("Erro ao buscar veículo:", error);
    return res.status(500).json({ error: "Erro ao buscar veículo" });
  }
};

export const createVehicle = async (req, res) => {
  try {
    const { truckId, latitude, longitude, status } = req.body;

    // Validação
    if (!truckId) {
      return res.status(400).json({ error: "Caminhão é obrigatório" });
    }

    // Verificar se o caminhão existe
    const truck = await prisma.truck.findUnique({
      where: { id: Number(truckId) }
    });

    if (!truck) {
      return res.status(404).json({ error: "Caminhão não encontrado" });
    }

    // Verificar se já existe um veículo para este caminhão
    const existing = await prisma.vehicle.findFirst({
      where: { truckId: Number(truckId) }
    });

    if (existing) {
      return res.status(400).json({ error: "Já existe um veículo para este caminhão" });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        truckId: Number(truckId),
        latitude: latitude ? parseFloat(latitude) : -18.6497,
        longitude: longitude ? parseFloat(longitude) : -48.2016,
        status: status || 'parado'
      },
      include: {
        truck: true
      }
    });

    // Emitir evento via Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('positions:changed', {
        vehicleId: vehicle.id,
        id: vehicle.id,
        lat: vehicle.latitude,
        latitude: vehicle.latitude,
        lng: vehicle.longitude,
        longitude: vehicle.longitude,
        status: vehicle.status,
        truck: vehicle.truck
      });
    }

    return res.status(201).json(vehicle);
  } catch (error) {
    console.error("Erro ao criar veículo:", error);
    return res.status(500).json({ error: "Erro ao criar veículo" });
  }
};

export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude, status } = req.body;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: Number(id) }
    });

    if (!vehicle) {
      return res.status(404).json({ error: "Veículo não encontrado" });
    }

    const updated = await prisma.vehicle.update({
      where: { id: Number(id) },
      data: {
        ...(latitude !== undefined && { latitude: parseFloat(latitude) }),
        ...(longitude !== undefined && { longitude: parseFloat(longitude) }),
        ...(status && { status })
      },
      include: {
        truck: true
      }
    });

    // Emitir evento via Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('positions:changed', {
        vehicleId: updated.id,
        id: updated.id,
        lat: updated.latitude,
        latitude: updated.latitude,
        lng: updated.longitude,
        longitude: updated.longitude,
        status: updated.status,
        truck: updated.truck
      });
    }

    return res.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar veículo:", error);
    return res.status(500).json({ error: "Erro ao atualizar veículo" });
  }
};

export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: Number(id) }
    });

    if (!vehicle) {
      return res.status(404).json({ error: "Veículo não encontrado" });
    }

    await prisma.vehicle.delete({
      where: { id: Number(id) }
    });

    return res.json({ message: "Veículo removido com sucesso" });
  } catch (error) {
    console.error("Erro ao remover veículo:", error);
    return res.status(500).json({ error: "Erro ao remover veículo" });
  }
};
