/** Every dashboard URL lives here; never hand-write these strings elsewhere. */
export const ROUTES = {
  overview: "/dashboard",
  repositories: "/dashboard/repository",
  reviews: "/dashboard/reviews",
  review: (id: string) => `/dashboard/reviews/${id}`,
  reviewsForRepository: (repositoryId: string) =>
    `/dashboard/reviews?repo=${encodeURIComponent(repositoryId)}`,
  settings: "/dashboard/settings",
  settingsTab: (tab: SettingsTab) => `/dashboard/settings?tab=${tab}`,
  login: "/login",
} as const;

export const SETTINGS_TABS = ["profile", "ai", "repositories", "usage"] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];
