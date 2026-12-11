import { Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import RequireAuth from "./auth/RequireAuth";
import { useAuth } from "./auth/useAuth";
import { PageLoading } from "./components/PageState";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Overview from "./pages/Overview";
import References from "./pages/References";
import Settings from "./pages/Settings";
import PublicProfile from "./pages/PublicProfile";
import Respond from "./pages/Respond";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

// "/" is the dashboard when signed in and the landing page otherwise, so links
// to the home page work for everyone.
function Home() {
  const { session, loading } = useAuth();
  if (loading) return <PageLoading />;
  if (!session) return <Landing />;
  return (
    <AppLayout>
      <Overview />
    </AppLayout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login mode="signin" />} />
      <Route path="/signup" element={<Login mode="signup" />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/p/:username" element={<PublicProfile />} />
      <Route path="/r/:token" element={<Respond />} />
      <Route path="/privacy" element={<Privacy />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/references" element={<References />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
