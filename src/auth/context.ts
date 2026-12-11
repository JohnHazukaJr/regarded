import { createContext } from "react";
import type { Session } from "@supabase/supabase-js";

export interface AuthState {
  session: Session | null;
  loading: boolean;
  // Signed in through "Try the demo": an anonymous sandbox account.
  isDemo: boolean;
}

export const AuthContext = createContext<AuthState>({
  session: null,
  loading: true,
  isDemo: false,
});
