import prisma from "../src/config/prisma.js";
import bcrypt from "bcryptjs";

async function main() {
  const hash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: { email: "admin@admin.com" },
    update: {},
    create: {
      email: "admin@admin.com",
      password: hash
    }
  });

  console.log("Usuário admin criado!");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
