import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";

export type ProjectFormTaskInput = {
  id?: string;
  title: string;
};

export type ProjectFormInput = {
  title: string;
  clientMode: "existing" | "new";
  clientId?: string;
  clientName?: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  dueDate?: string;
  amount?: number;
  memo?: string;
  tasks: ProjectFormTaskInput[];
};

export type ProjectFormInitialValues = {
  title: string;
  clientId: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  dueDate: string;
  amount: string;
  memo: string;
  tasks: ProjectFormTaskInput[];
};

export type ClientOption = {
  id: string;
  name: string;
};
