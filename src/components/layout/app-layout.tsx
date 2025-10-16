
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
import { useAuth, useUser } from "@/firebase";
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
    // 1. Wait for Firebase Auth to initialize
    if (isUserLoading) {
      return;
    }

    // 2. If no user is logged in, redirect to login page
    if (!user) {
      if (pathname !== '/login') {
        router.replace('/login');
      } else {
        // Already on login page, no further action needed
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

          // 4. Once role is fetched, perform redirection
          const onLoginPage = pathname === '/login';
          const onRootPage = pathname === '/';
          
          if (role === 'Admin' && (onLoginPage || onRootPage)) {
            router.replace('/admin');
          } else if (role === 'Cashier' && (onLoginPage || onRootPage)) {
            router.replace('/cashier');
          } else if (!role && !onLoginPage) {
             // User exists in auth but not in firestore (e.g., during creation)
             // or has no role. Send to login.
             router.replace('/login');
          }

        } else {
          // No user document found in Firestore, treat as no role
          setUserRole(null);
          if (pathname !== '/login') {
             router.replace('/login');
          }
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        setUserRole(null);
        if (pathname !== '/login') {
            router.replace('/login');
        }
      } finally {
        setIsRoleLoading(false);
      }
    };

    fetchUserRole();

  }, [user, isUserLoading, pathname, router, firestore]);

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

  // While auth or role is loading, show a full-screen loader
  // UNLESS we are already on the login page (to avoid flicker)
  const showLoadingScreen = (isUserLoading || isRoleLoading) && pathname !== '/login';

  if (pathname === '/login') {
    return <>{children}</>;
  }

  if (showLoadingScreen) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="ml-4">Authenticating...</p>
      </div>
    );
  }

  // After loading, if there's no user or role, they should have been redirected.
  // This avoids rendering the layout for a split second before redirecting.
  if (!user || !userRole) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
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
