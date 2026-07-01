type PanePlaceholderProps = {
  title: string;
};

export function PanePlaceholder({ title }: PanePlaceholderProps) {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  );
}
