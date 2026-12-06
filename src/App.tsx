import { Route, Routes } from "react-router-dom";
import NotFound from "./pages/NotFound";

// Pages are added here as they're ported from legacy/.
export default function App() {
  return (
    <Routes>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
