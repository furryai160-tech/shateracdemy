const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@academy.local';
    const phone = '01550613063';
    const password = await bcrypt.hash('admin123', 10);

    let user = await prisma.user.findFirst({ where: { email } });
    if (!user) {
        user = await prisma.user.create({
            data: {
                name: 'Super Admin',
                email: email,
                phone: phone,
                password: password,
                role: 'SUPER_ADMIN'
            }
        });
        console.log('Created new super admin (admin@academy.local : admin123)');
    } else {
        user = await prisma.user.update({
            where: { id: user.id },
            data: { role: 'SUPER_ADMIN', password: password }
        });
        console.log('Updated existing admin@academy.local to password: admin123');
    }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
