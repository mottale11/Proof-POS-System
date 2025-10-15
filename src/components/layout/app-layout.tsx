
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
    // Don't do anything until Firebase Auth has initialized
    if (isUserLoading) {
      return;
    }

    // If there's no user, and we're not on the login page, redirect to login
    if (!user) {
      if (pathname !== '/login') {
        router.replace('/login');
      } else {
        setIsRoleLoading(false); // On login page, we can stop loading role
      }
      return;
    }

    // If we have a user but haven't determined their role yet
    let isMounted = true;
    if (user && !userRole) {
      const userDocRef = doc(firestore, "users", user.uid);
      const fetchRole = async () => {
        setIsRoleLoading(true);
        try {
          const docSnap = await getDoc(userDocRef);
          if (isMounted) {
            if (docSnap.exists()) {
              const role = docSnap.data()?.role;
              setUserRole(role);
              // Redirect if on a base or login page
              if (pathname === '/' || pathname === '/login') {
                if (role === 'Admin') {
                  router.replace('/admin');
                } else if (role === 'Cashier') {
                  router.replace('/cashier');
                } else {
                  // Fallback for unrecognized role
                  router.replace('/login'); 
                }
              }
            } else {
                 // If the doc doesn't exist yet (e.g., first login), we're not technically "loading" the role anymore.
                 // The app will remain on the current page (likely the loading page), and this effect will re-run
                 // once the login page's `setDoc` completes and triggers a state change.
                setIsRoleLoading(false);
            }
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
          if (isMounted) {
            router.replace('/login');
          }
        } finally {
             if (isMounted) {
                setIsRoleLoading(false);
             }
        }
      };
      
      fetchRole();
    } else if(user && userRole) {
        // We have a user and a role, so we're not loading the role.
        setIsRoleLoading(false);
        // Added check to redirect if user is on the wrong page
        if (pathname === '/' || pathname === '/login') {
            if (userRole === 'Admin') {
                router.replace('/admin');
            } else if (userRole === 'Cashier') {
                router.replace('/cashier');
            }
        }
    }
    
    return () => {
        isMounted = false;
    }

  }, [user, isUserLoading, pathname, router, firestore, userRole]);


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
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="ml-4">Authenticating...</p>
      </div>
    );
  }

  // If after all loading, we still have no user, redirect to login.
  if (!user) {
      // This should be rare due to the checks above, but as a fallback.
      router.replace('/login');
      return (
        <div className="flex h-screen w-full items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin" />
          <p className="ml-4">Redirecting to login...</p>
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
