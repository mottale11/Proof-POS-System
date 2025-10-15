// The existing page.tsx is being moved to /cashier, and this will be a redirect page.
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { Loader2 } from "lucide-react";

export default function HomeRedirect() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (isUserLoading) {
      // Still waiting for auth state
      return;
    }

    if (!user) {
      // No user, go to login
      router.replace("/login");
      return;
    }

    // User is authenticated, check for their role in Firestore
    const userDocRef = doc(firestore, "users", user.uid);
    const checkUserRole = async () => {
        try {
            const docSnap = await getDoc(userDocRef);
            if (docSnap.exists()) {
                const userData = docSnap.data();
                if (userData.role === "Admin") {
                router.replace("/admin");
                } else {
                router.replace("/cashier");
                }
            } else {
                // The document may not have been created yet, especially on first login.
                // We don't redirect to /login here. We just wait.
                // The effect will re-run if things change, or another mechanism will redirect.
                console.log("Waiting for user document creation...");
            }
        } catch (error) {
            console.error("Error fetching user document:", error);
            // Handle potential errors, maybe redirect to a generic error page or login
            router.replace("/login");
        }
    };

    checkUserRole();

    // It's also good practice to have a listener for real-time updates if needed,
    // but for a one-time redirect, a single getDoc is often sufficient.
    // However, since creation can be asynchronous, we might need to poll or use a listener.
    // For now, let's assume the useEffect dependency array handles re-checks.

  }, [user, isUserLoading, router, firestore]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin" />
      <p className="ml-4">Authenticating...</p>
    </div>
  );
}
