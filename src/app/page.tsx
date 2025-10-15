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
    if (!isUserLoading) {
      if (!user) {
        router.replace("/login");
      } else {
        const userDocRef = doc(firestore, "users", user.uid);
        getDoc(userDocRef).then((docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data();
            if (userData.role === "Admin") {
              router.replace("/admin");
            } else {
              router.replace("/cashier");
            }
          } else {
            // Fallback or error handling
            console.log("No such user document!");
            router.replace("/login");
          }
        });
      }
    }
  }, [user, isUserLoading, router, firestore]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin" />
    </div>
  );
}