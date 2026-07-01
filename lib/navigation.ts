export function buildProjectHref(
  projectId: string,
  categoryFilter: string,
) {
  const params = new URLSearchParams();
  if (categoryFilter !== "ALL") {
    params.set("category", categoryFilter);
  }
  params.set("project", projectId);
  return `?${params.toString()}`;
}
