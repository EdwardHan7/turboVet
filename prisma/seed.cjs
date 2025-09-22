/* eslint-disable */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const orgId = 'org_demo';
  const userId = 'user_owner_demo';
  const projectId = 'proj_demo';
  const email = 'owner@demo.dev';
  const password = 'Password123!';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.organization.upsert({
    where: { id: orgId },
    update: {},
    create: { id: orgId, name: 'TurboVets Demo Org' },
  });

  await prisma.user.upsert({
    where: { id: userId },
    update: { email },
    create: { id: userId, email, name: 'Owner User', passwordHash },
  });

  await prisma.membership.upsert({
    where: { userId_orgId: { userId, orgId } },
    update: { role: 'OWNER' },
    create: { userId, orgId, role: 'OWNER' },
  });

  await prisma.project.upsert({
    where: { id: projectId },
    update: { name: 'Demo Project' },
    create: { id: projectId, name: 'Demo Project', orgId },
  });

  // Optional: seed one task
  await prisma.task.upsert({
    where: { id: 'task_demo' },
    update: { title: 'Seeded Task' },
    create: {
      id: 'task_demo',
      orgId,
      projectId,
      title: 'Seeded Task',
      description: 'This is a demo task',
      priority: 'MEDIUM',
      createdBy: userId,
      assigneeId: userId,
    },
  });

  console.log('\nSeed complete.');
  console.log(`Login with email: ${email}, password: ${password}`);
  console.log(`Project ID: ${projectId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });




