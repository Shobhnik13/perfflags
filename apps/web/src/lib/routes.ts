export const dashboardRoutes = {
  home: '/dashboard',
  scan: (scanId: string) => `/dashboard/scans/${scanId}`,
  plan: (planId: string) => `/dashboard/plans/${planId}`,
};
