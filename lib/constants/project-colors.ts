import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";

export const PHASE_COLUMN_DOT_CLASSES = {
  consultation: "bg-amber-500",
  production: "bg-blue-500",
  waiting: "bg-violet-500",
  completed: "bg-emerald-500",
} as const;

export const PHASE_BADGE_CLASSES: Record<ProjectPhase, string> = {
  [ProjectPhase.CONSULTATION_ESTIMATE]: "bg-[#EF9F27] text-[#FFFFFF]",
  [ProjectPhase.IN_PRODUCTION]: "bg-[#185FA5] text-[#FFFFFF]",
  [ProjectPhase.WAITING_CONFIRMATION]: "bg-[#7F77DD] text-[#FFFFFF]",
  [ProjectPhase.COMPLETED]: "bg-[#1D9E75] text-[#FFFFFF]",
};

export const CATEGORY_CHIP_CLASSES: Record<ProjectCategory, string> = {
  [ProjectCategory.WEB]: "bg-[#E6F1FB] text-[#185FA5]",
  [ProjectCategory.PRINT_GRAPHIC]: "bg-[#FAEEDA] text-[#633806]",
  [ProjectCategory.SNS_VIDEO]: "bg-[#EEEDFE] text-[#3C3489]",
  [ProjectCategory.AD_MANAGEMENT]: "bg-[#E1F5EE] text-[#085041]",
};

export const CATEGORY_FILTER_ALL_CLASS = "bg-muted text-muted-foreground";

export const DELIVERED_FILTER_DEFAULT_CLASS = "bg-muted text-muted-foreground";

export const DELIVERED_FILTER_ACTIVE_CLASS = "bg-[#1D9E75] text-[#FFFFFF]";

export const DELIVERED_FILTER_HOVER_CLASS =
  "hover:bg-[#E1F5EE] hover:text-[#085041]";

export const CATEGORY_BADGE_CLASSES = CATEGORY_CHIP_CLASSES;

export const badgeBaseClassName =
  "rounded-full px-1.5 py-0.5 text-[11px] font-medium";

export const categoryFilterChipBaseClassName =
  "rounded-full px-2.5 py-1 text-[12px] transition-colors";
