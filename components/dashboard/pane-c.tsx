import { PaneCDetail } from "@/components/dashboard/pane-c-detail";
import { getProjectDetail } from "@/lib/queries/pane-c";

type PaneCProps = {
  projectId?: string;
};

export async function PaneC({ projectId }: PaneCProps) {
  if (!projectId) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">案件を選択してください</p>
      </div>
    );
  }

  const project = await getProjectDetail(projectId);

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">
          案件が見つかりませんでした
        </p>
      </div>
    );
  }

  return <PaneCDetail project={project} />;
}
