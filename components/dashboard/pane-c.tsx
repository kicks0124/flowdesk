import { PaneCDetail } from "@/components/dashboard/pane-c-detail";
import { getCategoryFilterValue } from "@/lib/constants/project";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { getClients } from "@/lib/queries/clients";
import { getProjectDetail } from "@/lib/queries/pane-c";

type PaneCProps = {
  projectId?: string;
  category?: ProjectCategory;
};

export async function PaneC({ projectId, category }: PaneCProps) {
  if (!projectId) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">案件を選択してください</p>
      </div>
    );
  }

  const [project, clients] = await Promise.all([
    getProjectDetail(projectId),
    getClients(),
  ]);

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">
          案件が見つかりませんでした
        </p>
      </div>
    );
  }

  return (
    <PaneCDetail
      project={project}
      clients={clients}
      categoryFilter={getCategoryFilterValue(category)}
    />
  );
}
