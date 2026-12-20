/** Central TanStack Query keys so invalidation stays consistent across pages. */
export const queryKeys = {
  usage: ["usage"] as const,
  dashboardStats: ["dashboard-stats"] as const,
  githubTotals: ["dashboard-stats", "github"] as const,
  contributions: ["contribution-graph"] as const,
  monthlyActivity: ["monthly-activity"] as const,
  githubRepositories: ["repositories"] as const,
  connectedRepositories: ["connected-repositories"] as const,
  reviews: ["reviews"] as const,
  review: (id: string) => ["reviews", "detail", id] as const,
  aiSettings: ["ai-settings"] as const,
  profile: ["user-profile"] as const,
};
