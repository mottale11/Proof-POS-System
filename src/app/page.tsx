
"use client";

import { Loader2 } from "lucide-react";

export default function HomePage() {
  // This page is a temporary loading screen.
  // The actual redirection is handled by the AppLayout component,
  // which will direct the user based on their authentication status and role.
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
