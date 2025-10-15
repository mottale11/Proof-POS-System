"use client";

import { Loader2 } from "lucide-react";

export default function HomePage() {
  // The redirection logic is now handled in the AppLayout.
  // This page will only be visible for a brief moment while the user's role is being determined.
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin" />
      <p className="ml-4">Authenticating...</p>
    </div>
  );
}
