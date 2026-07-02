import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";

export const CATEGORY_FILTERS = [
  { value: "ALL", label: "すべて" },
  { value: "DELIVERED", label: "納品済み" },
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

export const PHASE_FORM_OPTIONS = [
  {
    value: ProjectPhase.CONSULTATION_ESTIMATE,
    label: PHASE_LABELS[ProjectPhase.CONSULTATION_ESTIMATE],
  },
  {
    value: ProjectPhase.IN_PRODUCTION,
    label: PHASE_LABELS[ProjectPhase.IN_PRODUCTION],
  },
  {
    value: ProjectPhase.WAITING_CONFIRMATION,
    label: PHASE_LABELS[ProjectPhase.WAITING_CONFIRMATION],
  },
  {
    value: ProjectPhase.COMPLETED,
    label: PHASE_LABELS[ProjectPhase.COMPLETED],
  },
] as const;

export const CATEGORY_FORM_OPTIONS = CATEGORY_FILTERS.filter(
  (item) => item.value !== "ALL",
);

export const TASK_TEMPLATES: Record<ProjectCategory, string[]> = {
  [ProjectCategory.WEB]: [
    "ヒアリング",
    "ワイヤーフレーム",
    "デザインカンプ",
    "コーディング",
    "クライアント確認",
    "公開",
  ],
  [ProjectCategory.PRINT_GRAPHIC]: [
    "ヒアリング",
    "デザイン案",
    "クライアント確認",
    "修正",
    "入稿",
  ],
  [ProjectCategory.SNS_VIDEO]: [
    "企画",
    "素材収集",
    "制作",
    "クライアント確認",
    "納品",
    "投稿",
  ],
  [ProjectCategory.AD_MANAGEMENT]: [
    "ヒアリング",
    "アカウント設定",
    "広告入稿",
    "運用開始",
    "レポート提出",
  ],
};

export function getStepForPhase(phase: ProjectPhase) {
  switch (phase) {
    case ProjectPhase.CONSULTATION_ESTIMATE:
      return "CONSULTATION";
    case ProjectPhase.IN_PRODUCTION:
      return "PRODUCTION";
    case ProjectPhase.WAITING_CONFIRMATION:
      return "CONFIRMATION";
    case ProjectPhase.COMPLETED:
      return "COMPLETED";
  }
}

export const PHASE_STEPPER = [
  {
    label: "相談",
    phase: ProjectPhase.CONSULTATION_ESTIMATE,
    step: "CONSULTATION" as const,
  },
  {
    label: "見積",
    phase: ProjectPhase.CONSULTATION_ESTIMATE,
    step: "ESTIMATE" as const,
  },
  {
    label: "制作",
    phase: ProjectPhase.IN_PRODUCTION,
    step: "PRODUCTION" as const,
  },
  {
    label: "確認待ち",
    phase: ProjectPhase.WAITING_CONFIRMATION,
    step: "CONFIRMATION" as const,
  },
  {
    label: "納品",
    phase: ProjectPhase.COMPLETED,
    step: "COMPLETED" as const,
  },
] as const;

export function getPhaseStepperIndex(project: {
  phase: ProjectPhase;
  step: string;
}) {
  const index = PHASE_STEPPER.findIndex(
    (item) => item.phase === project.phase && item.step === project.step,
  );

  if (index >= 0) {
    return index;
  }

  return PHASE_STEPPER.findIndex((item) => item.phase === project.phase);
}

export function createTaskDraftsFromTemplate(category: ProjectCategory) {
  return TASK_TEMPLATES[category].map((title) => ({
    id: crypto.randomUUID(),
    title,
  }));
}

export function parsePaneBFilter(value?: string): CategoryFilterValue {
  if (!value || value === "ALL") {
    return "ALL";
  }

  if (value === "DELIVERED") {
    return "DELIVERED";
  }

  if (Object.values(ProjectCategory).includes(value as ProjectCategory)) {
    return value as ProjectCategory;
  }

  return "ALL";
}

export function parseCategoryFilter(
  value?: string,
): ProjectCategory | undefined {
  const filter = parsePaneBFilter(value);

  if (filter === "ALL" || filter === "DELIVERED") {
    return undefined;
  }

  return filter;
}

export function getCategoryFilterValue(
  filter?: CategoryFilterValue,
): CategoryFilterValue {
  return filter ?? "ALL";
}
