import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../lib/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const TIMEZONE = "Asia/Tokyo";

function getTodayParts() {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [year, month, day] = formatted.split("-").map(Number);
  return { year, month, day };
}

function dateFromToday(dayOffset: number) {
  const { year, month, day } = getTodayParts();
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + dayOffset);
  return date;
}

function fixedDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

async function main() {
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.recurringContract.deleteMany();
  await prisma.client.deleteMany();

  const today = dateFromToday(0);
  const in2Weeks = dateFromToday(14);
  const in3Weeks = dateFromToday(21);
  const in5Weeks = dateFromToday(35);
  const completedDue = dateFromToday(-20);
  const logoDeliveredAt = fixedDate(2026, 6, 15);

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
      dueDate: in3Weeks,
      memo: "院長との打ち合わせでCTA文言とメインビジュアル差し替えを相談中。",
    },
  });

  const taxProject = await prisma.project.create({
    data: {
      clientId: taxOffice.id,
      title: "税理士事務所サイト",
      category: "WEB",
      phase: "IN_PRODUCTION",
      step: "PRODUCTION",
      amount: 280_000,
      dueDate: in2Weeks,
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
      dueDate: in5Weeks,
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
      dueDate: completedDue,
      archived: true,
    },
  });

  await prisma.project.create({
    data: {
      clientId: clinic.id,
      title: "ロゴデザイン",
      category: "PRINT_GRAPHIC",
      phase: "COMPLETED",
      step: "COMPLETED",
      amount: 80_000,
      dueDate: logoDeliveredAt,
      archived: true,
      updatedAt: logoDeliveredAt,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        projectId: clinicLp.id,
        title: "ワイヤーフレーム",
        isDone: true,
        dueDate: dateFromToday(-28),
        sortOrder: 1,
      },
      {
        projectId: clinicLp.id,
        title: "デザインカンプ",
        isDone: true,
        dueDate: dateFromToday(-21),
        sortOrder: 2,
      },
      {
        projectId: clinicLp.id,
        title: "コーディング",
        isDone: true,
        dueDate: dateFromToday(-10),
        sortOrder: 3,
      },
      {
        projectId: clinicLp.id,
        title: "クライアント確認待ち",
        isDone: false,
        dueDate: today,
        sortOrder: 4,
      },
      {
        projectId: clinicLp.id,
        title: "修正対応",
        isDone: false,
        dueDate: dateFromToday(2),
        sortOrder: 5,
      },
      {
        projectId: clinicLp.id,
        title: "本番公開・請求",
        isDone: false,
        dueDate: in3Weeks,
        sortOrder: 6,
      },
      {
        projectId: taxProject.id,
        title: "トップページ実装",
        isDone: false,
        dueDate: today,
        sortOrder: 1,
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
        startDate: dateFromToday(-450),
      },
      {
        clientId: taxOffice.id,
        name: "サーバー管理",
        monthlyAmount: 10_000,
        category: "WEB",
        startDate: dateFromToday(-380),
      },
      {
        clientId: mode.id,
        name: "SNS運用サポート",
        monthlyAmount: 20_000,
        category: "SNS_VIDEO",
        startDate: dateFromToday(-270),
      },
      {
        clientId: taxOffice.id,
        name: "サイト保守",
        monthlyAmount: 10_000,
        category: "WEB",
        startDate: dateFromToday(-180),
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
