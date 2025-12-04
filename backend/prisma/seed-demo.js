import prisma from "../src/config/prisma.js";

async function main() {
  console.log('🌱 Populando banco com dados de demonstração...');

  // Criar motoristas
  const driver1 = await prisma.driver.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Carlos Silva',
      cnh: '12345678901',
      monthsWorked: 24,
      totalKm: 15000
    }
  });

  const driver2 = await prisma.driver.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Ana Santos',
      cnh: '98765432109',
      monthsWorked: 18,
      totalKm: 12000
    }
  });

  const driver3 = await prisma.driver.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: 'Pedro Oliveira',
      cnh: '45678912345',
      monthsWorked: 36,
      totalKm: 25000
    }
  });

  console.log('✅ Motoristas criados');

  // Criar caminhões
  const truck1 = await prisma.truck.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Volvo FH 540',
      plate: 'ABC-1234',
      totalKm: 50000
    }
  });

  const truck2 = await prisma.truck.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Scania R450',
      plate: 'DEF-5678',
      totalKm: 45000
    }
  });

  const truck3 = await prisma.truck.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: 'Mercedes-Benz Actros',
      plate: 'GHI-9012',
      totalKm: 38000
    }
  });

  console.log('✅ Caminhões criados');

  // Criar veículos (para rastreamento)
  await prisma.vehicle.upsert({
    where: { id: 1 },
    update: {},
    create: {
      truckId: 1,
      status: 'em_movimento',
      latitude: -18.6497,
      longitude: -48.2016
    }
  });

  await prisma.vehicle.upsert({
    where: { id: 2 },
    update: {},
    create: {
      truckId: 2,
      status: 'parado',
      latitude: -18.6550,
      longitude: -48.2100
    }
  });

  await prisma.vehicle.upsert({
    where: { id: 3 },
    update: {},
    create: {
      truckId: 3,
      status: 'em_movimento',
      latitude: -18.6400,
      longitude: -48.1950
    }
  });

  console.log('✅ Veículos criados');

  // Criar rotas
  await prisma.route.upsert({
    where: { id: 1 },
    update: {},
    create: {
      origin: 'Araguari - MG',
      destination: 'São Paulo - SP',
      km: 580,
      status: 'em_andamento',
      driverId: 1,
      truckId: 1
    }
  });

  await prisma.route.upsert({
    where: { id: 2 },
    update: {},
    create: {
      origin: 'Araguari - MG',
      destination: 'Rio de Janeiro - RJ',
      km: 720,
      status: 'planejada',
      driverId: 2,
      truckId: 2
    }
  });

  await prisma.route.upsert({
    where: { id: 3 },
    update: {},
    create: {
      origin: 'Araguari - MG',
      destination: 'Belo Horizonte - MG',
      km: 350,
      status: 'concluida',
      driverId: 3,
      truckId: 3
    }
  });

  await prisma.route.upsert({
    where: { id: 4 },
    update: {},
    create: {
      origin: 'Uberlândia - MG',
      destination: 'Brasília - DF',
      km: 450,
      status: 'concluida',
      driverId: 1,
      truckId: 1
    }
  });

  await prisma.route.upsert({
    where: { id: 5 },
    update: {},
    create: {
      origin: 'Araguari - MG',
      destination: 'Goiânia - GO',
      km: 320,
      status: 'em_andamento',
      driverId: 2,
      truckId: 2
    }
  });

  console.log('✅ Rotas criadas');

  // Criar logs de status
  await prisma.statusLog.create({
    data: {
      vehicleId: 1,
      message: 'Veículo iniciou rota para São Paulo'
    }
  });

  await prisma.statusLog.create({
    data: {
      vehicleId: 2,
      message: 'Veículo parado para manutenção'
    }
  });

  await prisma.statusLog.create({
    data: {
      vehicleId: 3,
      message: 'Veículo em trânsito'
    }
  });

  console.log('✅ Logs de status criados');
  console.log('🎉 Dados de demonstração criados com sucesso!');
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
