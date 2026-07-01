"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProjectFormModal } from "@/components/dashboard/project-form-modal";
import { Button } from "@/components/ui/button";
import type { ClientOption } from "@/lib/project-form";

type NewProjectModalProps = {
  clients: ClientOption[];
  categoryFilter: string;
};

export function NewProjectModal({
  clients,
  categoryFilter,
}: NewProjectModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => setOpen(true)}
        className="text-[10px]"
      >
        + 新規案件
      </Button>
      <ProjectFormModal
        mode="create"
        open={open}
        onClose={() => setOpen(false)}
        clients={clients}
        categoryFilter={categoryFilter}
      />
    </>
  );
}
