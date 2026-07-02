import { ProjectPhase } from "@/lib/generated/prisma/enums";

export const TIMELINE_SELECTED_BORDER_CLASS = "ring-2 ring-[#7F77DD]";

export function getTimelineStatusLabel(project: {
  phase: ProjectPhase;
  archived: boolean;
  remainingDays: number;
}) {
  if (project.remainingDays <= 0) {
    return "要対応";
  }

  if (project.archived) {
    return "納品";
  }

  switch (project.phase) {
    case ProjectPhase.WAITING_CONFIRMATION:
      return "確認待ち";
    case ProjectPhase.CONSULTATION_ESTIMATE:
      return "提出";
    case ProjectPhase.COMPLETED:
      return "納品";
    case ProjectPhase.IN_PRODUCTION:
    default:
      return "納品";
  }
}
