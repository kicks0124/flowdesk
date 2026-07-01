import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { PaneA } from "@/components/dashboard/pane-a";
import { PaneB } from "@/components/dashboard/pane-b";
import { PaneC } from "@/components/dashboard/pane-c";
import { PaneD } from "@/components/dashboard/pane-d";
import { parseCategoryFilter } from "@/lib/constants/project";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{
    category?: string;
    project?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { category: categoryParam, project: projectId } = await searchParams;
  const category = parseCategoryFilter(categoryParam);

  return (
    <DashboardLayout
      paneA={<PaneA />}
      paneB={
        <PaneB category={category} selectedProjectId={projectId} />
      }
      paneC={<PaneC projectId={projectId} category={category} />}
      paneD={
        <PaneD category={category} selectedProjectId={projectId} />
      }
    />
  );
}
