import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";

export const CATEGORY_FILTERS = [
  { value: "ALL", label: "すべて" },
  { value: ProjectCategory.WEB, label: "Web" },
  { value: ProjectCategory.PRINT_GRAPHIC, label: "印刷・グラフィック" },
  { value: ProjectCategory.SNS_VIDEO, label: "SNS・動画" },
  { value: ProjectCategory.AD_MANAGEMENT, label: "広告運用" },
] as const;

export type CategoryFilterValue = (typeof CATEGORY_FILTERS)[number]["value"];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  [ProjectCategory.WEB]: "Web",
  [ProjectCategory.PRINT_GRAPHIC]: "印刷",
  [ProjectCategory.SNS_VIDEO]: "SNS",
  [ProjectCategory.AD_MANAGEMENT]: "広告運用",
};

export const PHASE_COLUMNS = [
  {
    key: "consultation",
    label: "相談・見積",
    match: (project: { archived: boolean; phase: ProjectPhase }) =>
      !project.archived && project.phase === ProjectPhase.CONSULTATION_ESTIMATE,
  },
  {
    key: "production",
    label: "制作中",
    match: (project: { archived: boolean; phase: ProjectPhase }) =>
      !project.archived && project.phase === ProjectPhase.IN_PRODUCTION,
  },
  {
    key: "waiting",
    label: "確認・修正待ち",
    match: (project: { archived: boolean; phase: ProjectPhase }) =>
      !project.archived && project.phase === ProjectPhase.WAITING_CONFIRMATION,
  },
  {
    key: "completed",
    label: "納品済み",
    match: (project: { archived: boolean }) => project.archived,
  },
] as const;

export const PHASE_LABELS: Record<ProjectPhase, string> = {
  [ProjectPhase.CONSULTATION_ESTIMATE]: "相談・見積",
  [ProjectPhase.IN_PRODUCTION]: "制作中",
  [ProjectPhase.WAITING_CONFIRMATION]: "確認・修正待ち",
  [ProjectPhase.COMPLETED]: "納品済み",
};

export const STEP_LABELS = {
  CONSULTATION: "相談",
  ESTIMATE: "見積",
  PRODUCTION: "制作",
  CONFIRMATION: "確認",
  COMPLETED: "納品",
} as const;

export function parseCategoryFilter(
  value?: string,
): ProjectCategory | undefined {
  if (!value || value === "ALL") {
    return undefined;
  }

  if (
    Object.values(ProjectCategory).includes(value as ProjectCategory)
  ) {
    return value as ProjectCategory;
  }

  return undefined;
}

export function getCategoryFilterValue(
  category?: ProjectCategory,
): CategoryFilterValue {
  return category ?? "ALL";
}
