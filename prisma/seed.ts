import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../lib/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function date(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

async function main() {
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.recurringContract.deleteMany();
  await prisma.client.deleteMany();

  const clinic = await prisma.client.create({
    data: { name: "〇〇クリニック" },
  });
  const taxOffice = await prisma.client.create({
    data: { name: "〇〇税理士法人" },
  });
  const mode = await prisma.client.create({
    data: { name: "MODE株式会社" },
  });
  const deltaTech = await prisma.client.create({
    data: { name: "△△テック" },
  });

  const clinicLp = await prisma.project.create({
    data: {
      clientId: clinic.id,
      title: "クリニックLP",
      category: "WEB",
      phase: "WAITING_CONFIRMATION",
      step: "CONFIRMATION",
      amount: 150_000,
      dueDate: date(2025, 5, 22),
      memo: "院長との打ち合わせでCTA文言とメインビジュアル差し替えを相談中。",
    },
  });

  await prisma.project.create({
    data: {
      clientId: taxOffice.id,
      title: "税理士事務所サイト",
      category: "WEB",
      phase: "IN_PRODUCTION",
      step: "PRODUCTION",
      amount: 280_000,
      dueDate: date(2025, 5, 17),
    },
  });

  await prisma.project.create({
    data: {
      clientId: mode.id,
      title: "インスタ投稿制作",
      category: "SNS_VIDEO",
      phase: "IN_PRODUCTION",
      step: "PRODUCTION",
      amount: 80_000,
      dueDate: date(2025, 5, 25),
    },
  });

  await prisma.project.create({
    data: {
      clientId: deltaTech.id,
      title: "コーポレートサイト",
      category: "WEB",
      phase: "COMPLETED",
      step: "COMPLETED",
      amount: 430_000,
      dueDate: date(2025, 4, 30),
    },
  });

  await prisma.task.createMany({
    data: [
      {
        projectId: clinicLp.id,
        title: "ワイヤーフレーム",
        isDone: true,
        dueDate: date(2025, 5, 8),
        sortOrder: 1,
      },
      {
        projectId: clinicLp.id,
        title: "デザインカンプ",
        isDone: true,
        dueDate: date(2025, 5, 12),
        sortOrder: 2,
      },
      {
        projectId: clinicLp.id,
        title: "コーディング",
        isDone: true,
        dueDate: date(2025, 5, 15),
        sortOrder: 3,
      },
      {
        projectId: clinicLp.id,
        title: "クライアント確認待ち",
        isDone: false,
        dueDate: date(2025, 5, 19),
        sortOrder: 4,
      },
      {
        projectId: clinicLp.id,
        title: "修正対応",
        isDone: false,
        dueDate: date(2025, 5, 21),
        sortOrder: 5,
      },
      {
        projectId: clinicLp.id,
        title: "本番公開・請求",
        isDone: false,
        dueDate: date(2025, 5, 22),
        sortOrder: 6,
      },
    ],
  });

  await prisma.recurringContract.createMany({
    data: [
      {
        clientId: clinic.id,
        name: "サイト保守・更新",
        monthlyAmount: 15_000,
        category: "WEB",
        startDate: date(2024, 4, 1),
      },
      {
        clientId: taxOffice.id,
        name: "サーバー管理",
        monthlyAmount: 10_000,
        category: "WEB",
        startDate: date(2024, 6, 1),
      },
      {
        clientId: mode.id,
        name: "SNS運用サポート",
        monthlyAmount: 20_000,
        category: "SNS_VIDEO",
        startDate: date(2024, 10, 1),
      },
      {
        clientId: taxOffice.id,
        name: "サイト保守",
        monthlyAmount: 10_000,
        category: "WEB",
        startDate: date(2025, 1, 1),
      },
    ],
  });

  console.log("Seed completed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
