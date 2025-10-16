
"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // This page is just a temporary loading/redirect page.
    // The AppLayout will handle the actual redirection based on localStorage.
    const role = localStorage.getItem('user_role');
    if (role === 'Admin') {
      router.replace('/admin');
    } else if (role === 'Cashier') {
      router.replace('/cashier');
    } else {
      router.replace('/login');
    }
  }, [router]);
  
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
