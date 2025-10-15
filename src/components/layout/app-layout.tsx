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
    // If auth state is still loading, do nothing yet.
    if (isUserLoading) {
        setIsRoleLoading(true);
        return;
    }

    // If there's no user and we are not on the login page, redirect to login.
    if (!user && pathname !== '/login') {
      router.replace('/login');
      return;
    }

    // If there is a user, fetch their role.
    if (user) {
      const userDocRef = doc(firestore, "users", user.uid);
      const fetchRole = async () => {
          try {
              const docSnap = await getDoc(userDocRef);
              if (docSnap.exists()) {
                  const role = docSnap.data()?.role;
                  setUserRole(role);

                  // Redirect based on role
                  if (pathname === '/' || pathname === '/login') {
                      if (role === 'Admin') {
                          router.replace('/admin');
                      } else {
                          router.replace('/cashier');
                      }
                  }
              } else {
                  // User doc might not be created yet on first login.
                  // We'll let it retry on the next render.
                  setUserRole(null);
              }
          } catch (error) {
              console.error("Error fetching user role:", error);
              setUserRole(null);
          } finally {
              setIsRoleLoading(false);
          }
      };
      
      // Fetch role only if we haven't already.
      if (userRole === null) {
          fetchRole();
      } else {
          setIsRoleLoading(false);
      }

    } else {
        // No user, not loading.
        setIsRoleLoading(false);
        setUserRole(null);
    }
  }, [user, isUserLoading, pathname, router, firestore, userRole]);

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const getPageTitle = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Home';
    const lastSegment = segments[segments.length - 1];
    return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
  }

  const menuItems = userRole === "Admin" ? [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  ] : [
    { href: "/cashier", label: "Sales", icon: ShoppingCart },
  ];

  // Show login page without layout
  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  // Show a global loading screen while we determine the user's role and redirect.
  if (isUserLoading || isRoleLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  // If after all loading, we still have no user, something is wrong.
  // This can be a fallback, though the useEffect should have redirected.
  if (!user) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin" />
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
