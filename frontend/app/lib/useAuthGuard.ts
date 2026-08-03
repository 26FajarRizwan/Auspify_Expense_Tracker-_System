"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, User } from "./api";

/** Redirects to /login if there's no stored session; otherwise returns the user. */
export function useAuthGuard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = auth.getToken();
    const stored = auth.getStoredUser();
    if (!token || !stored) {
      router.push("/login");
      return;
    }
    setUser(stored);
    setReady(true);
  }, [router]);

  return { user, ready };
}
