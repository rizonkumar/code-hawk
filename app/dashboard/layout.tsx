import { Suspense } from "react";
import { cookies } from "next/headers";
import { AppSidebar } from "@/components/app-sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { SIDEBAR_COOKIE_NAME, SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppTopbar } from "@/module/dashboard/components/app-topbar";
import { requireAuth } from "@/module/auth/utils/auth-utils";

/** Placeholder shown while the session is checked; mirrors the shell layout. */
function ShellSkeleton() {
  return (
    <div className="flex min-h-svh" aria-busy>
      <div className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:block" />
      <div className="flex-1 space-y-6 px-4 py-6 md:px-6 md:py-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[108px] w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  await requireAuth();
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <AppTopbar />
        <main id="main" className="flex-1">
          <div className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-6 md:py-8">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
