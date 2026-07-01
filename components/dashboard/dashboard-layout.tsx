import { cn } from "@/lib/utils";

type DashboardLayoutProps = {
  paneA: React.ReactNode;
  paneB?: React.ReactNode;
  paneC?: React.ReactNode;
  paneD?: React.ReactNode;
};

function Pane({
  children,
  className,
  withBorder,
}: {
  children: React.ReactNode;
  className?: string;
  withBorder?: boolean;
}) {
  return (
    <div
      className={cn(
        "h-screen overflow-y-auto",
        withBorder && "border-r-[0.5px] border-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function DashboardLayout({
  paneA,
  paneB,
  paneC,
  paneD,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Pane className="w-[190px] shrink-0" withBorder>
        {paneA}
      </Pane>
      <Pane className="min-w-0 flex-1" withBorder>
        {paneB}
      </Pane>
      <Pane className="min-w-0 flex-1" withBorder>
        {paneC}
      </Pane>
      <Pane className="w-[210px] shrink-0">{paneD}</Pane>
    </div>
  );
}
