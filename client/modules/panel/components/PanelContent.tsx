"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { panelLinks } from "@/modules/panel/data";
import { usePanelLogic } from "../hooks/usePanelLogic";
import SidebarDesktop from "./sidebar/SidebarDesktop";
import SidebarOpen from "./sidebar/SidebarOpen";
import Topbar from "./Topbar";
import LogoutBox from "./LogoutBox";

const PROTECTED_ROUTES: { pattern: string; roles: string[] }[] = [
  { pattern: "/dashboard/listings", roles: ["seller", "admin"] },
  { pattern: "/dashboard/create-listing", roles: ["seller", "admin"] },
  { pattern: "/dashboard/edit-listing", roles: ["seller", "admin"] },
  { pattern: "/dashboard/admin", roles: ["admin"] },
];

const PanelContent = ({ children }: { children: React.ReactNode }) => {
  const {
    user,
    loading,
    logout,
    resolvedTheme,
    setTheme,
    sidebarOpen,
    setSidebarOpen,
    isMenuOpen,
    setIsMenuOpen,
    mounted,
    isLogoutOpen,
    setIsLogoutOpen,
    menuRef,
    unreadCount,
  } = usePanelLogic();

  const pathname = usePathname();
  const router = useRouter();

  const filteredLinks = panelLinks.filter((link) => link.roles.includes(user?.role || ""));

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "customer" && pathname === "/dashboard") {
        const firstAccessible = panelLinks.find(
          (link) => link.roles.includes("customer") && link.href !== "/dashboard",
        );
        if (firstAccessible) {
          router.replace(firstAccessible.href);
          return;
        }
      }

      for (const route of PROTECTED_ROUTES) {
        if (pathname.startsWith(route.pattern) && !route.roles.includes(user.role)) {
          router.replace("/dashboard");
          return;
        }
      }
    }
  }, [loading, user, pathname, router]);

  if (loading || (!loading && !user)) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isForbidden = PROTECTED_ROUTES.some(
    (route) => pathname.startsWith(route.pattern) && !route.roles.includes(user!.role),
  );

  if (isForbidden) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <SidebarDesktop
        pathname={pathname}
        filteredLinks={filteredLinks}
        unreadCount={unreadCount!}
      />

      <SidebarOpen
        pathname={pathname}
        filteredLinks={filteredLinks}
        unreadCount={unreadCount!}
        setSidebarOpen={setSidebarOpen}
        isOpen={sidebarOpen}
      />

      <div className="flex-1 lg:mr-72 flex flex-col">
        <Topbar
          isMenuOpen={isMenuOpen}
          menuRef={menuRef}
          mounted={mounted}
          user={user!}
          resolvedTheme={resolvedTheme!}
          setIsLogoutOpen={setIsLogoutOpen}
          setIsMenuOpen={setIsMenuOpen}
          setSidebarOpen={setSidebarOpen}
          setTheme={setTheme}
        />

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
      </div>

      {isLogoutOpen && <LogoutBox logout={logout} setIsLogoutOpen={setIsLogoutOpen} />}
    </div>
  );
};

export default PanelContent;
