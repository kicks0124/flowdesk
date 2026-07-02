import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { PaneA } from "@/components/dashboard/pane-a";
import { PaneB } from "@/components/dashboard/pane-b";
import { PaneCContainer } from "@/components/dashboard/pane-c-container";
import { PaneD } from "@/components/dashboard/pane-d";
import { SelectedProjectProvider } from "@/contexts/selected-project-context";
import { parsePaneBFilter } from "@/lib/constants/project";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { category: categoryParam } = await searchParams;
  const filter = parsePaneBFilter(categoryParam);

  return (
    <SelectedProjectProvider>
      <DashboardLayout
        paneA={<PaneA />}
        paneB={<PaneB filter={filter} />}
        paneC={<PaneCContainer filter={filter} />}
        paneD={<PaneD />}
      />
    </SelectedProjectProvider>
  );
}
