import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { AuthContext } from "./context";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      // A broken stored session shouldn't leave the app on a blank screen.
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      // Don't let one account's cached data show up for the next one.
      if (event === "SIGNED_OUT") queryClient.clear();
    });

    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const isDemo = Boolean(session?.user.is_anonymous);

  return (
    <AuthContext.Provider value={{ session, loading, isDemo }}>{children}</AuthContext.Provider>
  );
}
