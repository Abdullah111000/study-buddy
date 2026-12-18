"use client";

import { useEffect } from "react";
import { useAuthContext } from "@/context/Auth";
import { useRouter, usePathname } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";

export default function ProtectedRoute({
  children,
  adminOnly = false,
  studentOnly = false,
}) {
  const { isAppLoading, isAuth, isAdmin, isLoggingOut } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAppLoading && !isLoggingOut) {
      if (!isAuth && pathname.startsWith("/dashboard")) {
        router.replace("/auth/login");
      } else if (isAuth && pathname.startsWith("/auth")) {
        router.replace("/dashboard");
      } else if (adminOnly && isAuth && !isAdmin) {
        router.replace("/dashboard");
      } else if (studentOnly && isAuth && isAdmin) {
        router.replace("/dashboard");
      }
    }
  }, [isAuth, isAppLoading, isLoggingOut, pathname, adminOnly, studentOnly, isAdmin, router]);

  if (isAppLoading || isLoggingOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="size-8 text-primary animate-spin" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            {isLoggingOut ? "Signing out of Study Buddy..." : "Loading Study Buddy..."}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuth && pathname.startsWith("/dashboard")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="size-8 text-primary animate-spin" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Redirecting...
          </p>
        </div>
      </div>
    );
  }

  if (isAuth && pathname.startsWith("/auth")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="size-8 text-primary animate-spin" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (adminOnly && !isAdmin) {
    return null;
  }

  if (studentOnly && isAdmin) {
    return null;
  }

  return children;
}
