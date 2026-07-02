"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchClients, fetchProjectDetail } from "@/app/actions/project-data";
import { PaneCDetail } from "@/components/dashboard/pane-c-detail";
import { useSelectedProject } from "@/contexts/selected-project-context";
import { getCategoryFilterValue, type CategoryFilterValue } from "@/lib/constants/project";
import {
  deserializeProjectDetail,
  type ProjectDetailClient,
} from "@/lib/project-serialize";
import type { ClientOption } from "@/lib/project-form";

type PaneCContainerProps = {
  filter?: CategoryFilterValue;
};

export function PaneCContainer({ filter = "ALL" }: PaneCContainerProps) {
  const { selectedProjectId, setSelectedProjectId } = useSelectedProject();
  const categoryFilter = getCategoryFilterValue(filter);

  const [project, setProject] = useState<ProjectDetailClient | null>(null);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const loadProject = useCallback(async (projectId: string) => {
    setLoading(true);
    setNotFound(false);

    const data = await fetchProjectDetail(projectId);

    if (!data) {
      setProject(null);
      setNotFound(true);
      setLoading(false);
      return;
    }

    setProject(deserializeProjectDetail(data));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchClients().then(setClients);
  }, []);

  useEffect(() => {
    if (!selectedProjectId) {
      setProject(null);
      setNotFound(false);
      setLoading(false);
      return;
    }

    void loadProject(selectedProjectId);
  }, [selectedProjectId, loadProject]);

  if (!selectedProjectId) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-[13px] text-muted-foreground">案件を選択してください</p>
      </div>
    );
  }

  if (loading && !project) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-[13px] text-muted-foreground">読み込み中...</p>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-[13px] text-muted-foreground">
          案件が見つかりませんでした
        </p>
      </div>
    );
  }

  return (
    <PaneCDetail
      project={project}
      clients={clients}
      categoryFilter={categoryFilter}
      onProjectUpdated={() => loadProject(selectedProjectId)}
      onDeleted={() => {
        setProject(null);
        setSelectedProjectId(null);
      }}
    />
  );
}
