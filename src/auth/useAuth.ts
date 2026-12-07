import { useContext } from "react";
import { AuthContext } from "./context";

export function useAuth() {
  return useContext(AuthContext);
}

// For components that only render inside RequireAuth.
export function useUserId(): string {
  const { session } = useAuth();
  if (!session) throw new Error("useUserId used outside a signed-in route");
  return session.user.id;
}
