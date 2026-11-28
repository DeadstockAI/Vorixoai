export const recommendationStatuses = ["To do", "Applied", "Dismissed"];

export function recommendationKey(item) {
  return JSON.stringify([String(item.id), item.action.trim().toLowerCase()]);
}

export function nextRecommendation(items, statuses) {
  const priorities = { High: 0, Medium: 1, Low: 2 };
  return [...items].sort((a, b) => (priorities[a.priority] ?? 3) - (priorities[b.priority] ?? 3))
    .find((item) => (statuses[recommendationKey(item)] ?? "To do") === "To do");
}
