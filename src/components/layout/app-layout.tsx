
"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  ShoppingCart,
  LayoutDashboard,
  LogOut,
  Flame,
  Loader2,
  Shield,
  User,
  Settings,
} from "lucide-react";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth, useUser, useMemoFirebase } from "@/firebase";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { Avatar, AvatarFallback } from "../ui/avatar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    // 1. Wait for Firebase Auth to initialize and determine user
    if (isUserLoading) {
      return;
    }

    // 2. If no user is logged in, redirect to login page (unless already there)
    if (!user) {
      if (pathname !== '/login') {
        router.replace('/login');
      } else {
        // If we're already on the login page, there's nothing else to load.
        setIsRoleLoading(false);
      }
      return;
    }

    // 3. If a user is logged in, fetch their role from Firestore
    const fetchUserRole = async () => {
      try {
        const userDocRef = doc(firestore, "users", user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const role = docSnap.data()?.role;
          setUserRole(role);
        } else {
          // If the user document doesn't exist, they have no role.
          setUserRole(null);
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        setUserRole(null);
      } finally {
        setIsRoleLoading(false);
      }
    };

    fetchUserRole();

  }, [user, isUserLoading, pathname, router, firestore]);

  useEffect(() => {
    // This separate effect handles redirection AFTER the role has been determined.
    if (isUserLoading || isRoleLoading) {
      return; // Don't redirect until we know the role
    }

    if (user && userRole) {
      // If user is on a generic page, redirect to their dashboard
      if (pathname === '/' || pathname === '/login') {
        if (userRole === 'Admin') {
          router.replace('/admin');
        } else if (userRole === 'Cashier') {
          router.replace('/cashier');
        }
      }
    } else if (user && !userRole && pathname !== '/login') {
        // Logged in but no role (e.g. still being created), stay on login page
        // Or handle as an error state, for now we redirect to login to be safe
        router.replace('/login');
    }

  }, [userRole, isRoleLoading, isUserLoading, user, pathname, router]);

  const handleLogout = async () => {
    await auth.signOut();
    setUserRole(null);
    router.push('/login');
  };

  const getPageTitle = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Home';
    const lastSegment = segments[segments.length - 1];
    // A simple way to avoid showing UUIDs or IDs in the title
    if (lastSegment.length > 20 && /[a-z]/.test(lastSegment) && /[0-9]/.test(lastSegment)) {
        const parentSegment = segments[segments.length - 2];
        return parentSegment.charAt(0).toUpperCase() + parentSegment.slice(1);
    }
    return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
  }

  const menuItems = userRole === "Admin" ? [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/settings", label: "Settings", icon: Settings },
  ] : [
    { href: "/cashier", label: "Sales", icon: ShoppingCart },
  ];

  // Show login page without layout
  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  // Show a global loading screen while we determine user status and role.
  if (isUserLoading || isRoleLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="ml-4">Authenticating...</p>
      </div>
    );
  }
  
  // If we finished loading but there's no user or role, something is wrong.
  // The useEffect hooks should have already redirected, but this is a fallback.
  if (!user || !userRole) {
      return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="ml-4">Redirecting...</p>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Button variant="ghost" className="h-auto p-0" asChild>
            <Link href="/" className="flex items-center gap-2">
              <Flame className="h-8 w-8 text-primary" />
              <span className="text-xl font-semibold font-headline">Proof POS</span>
            </Link>
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                  tooltip={{ children: item.label }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            {user && (
                 <div className="flex items-center gap-3 p-2 rounded-md border border-sidebar-border bg-sidebar-accent">
                    <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                            {user.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate text-sidebar-foreground">{user.email}</p>
                        <p className="text-xs text-sidebar-foreground/70 flex items-center gap-1">
                            {userRole === 'Admin' ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
                            {userRole}
                        </p>
                    </div>
                 </div>
            )}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout} tooltip={{ children: "Logout" }}>
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/95 px-6 backdrop-blur-sm">
          <SidebarTrigger />
          <h1 className="text-xl font-semibold capitalize font-headline">
            {getPageTitle()}
          </h1>
        </header>
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
