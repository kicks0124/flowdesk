"use server";

import { revalidatePath } from "next/cache";

import { ProjectCategory } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import {
  getActiveRecurringContracts,
  getRecurringRevenueTotal,
} from "@/lib/queries/pane-d";

export type RecurringContractItem = {
  id: string;
  name: string;
  monthlyAmount: number;
  client: { name: string };
};

export type RecurringContractActionResult =
  | {
      success: true;
      contracts: RecurringContractItem[];
      total: number;
    }
  | { success: false; error: string };

async function buildSuccessResult(): Promise<RecurringContractActionResult> {
  const [contracts, total] = await Promise.all([
    getActiveRecurringContracts(),
    getRecurringRevenueTotal(),
  ]);

  return {
    success: true,
    contracts,
    total,
  };
}

export async function createRecurringContract(input: {
  clientId: string;
  name: string;
  monthlyAmount: number;
}): Promise<RecurringContractActionResult> {
  const name = input.name.trim();
  if (!name) {
    return { success: false, error: "内容を入力してください" };
  }

  if (!input.clientId) {
    return { success: false, error: "クライアントを選択してください" };
  }

  const monthlyAmount = input.monthlyAmount;
  if (Number.isNaN(monthlyAmount) || monthlyAmount <= 0) {
    return { success: false, error: "月額は1円以上で入力してください" };
  }

  const client = await prisma.client.findUnique({
    where: { id: input.clientId },
  });

  if (!client) {
    return { success: false, error: "クライアントが見つかりません" };
  }

  const today = new Date();
  const startDate = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );

  await prisma.recurringContract.create({
    data: {
      clientId: input.clientId,
      name,
      monthlyAmount,
      category: ProjectCategory.WEB,
      startDate,
      isActive: true,
    },
  });

  revalidatePath("/");

  return buildSuccessResult();
}

export async function deleteRecurringContract(
  id: string,
): Promise<RecurringContractActionResult> {
  const contract = await prisma.recurringContract.findUnique({
    where: { id },
  });

  if (!contract) {
    return { success: false, error: "契約が見つかりません" };
  }

  await prisma.recurringContract.update({
    where: { id },
    data: { isActive: false },
  });

  revalidatePath("/");

  return buildSuccessResult();
}
