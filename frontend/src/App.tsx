import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "./components/shell/AppShell";
import Signals from "./pages/Signals";
import BucketStatus from "./pages/BucketStatus";
import SystemHealth from "./pages/SystemHealth";
import Settings from "./pages/Settings";
import ModelPreview from "./pages/ModelPreview";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/signals" replace />} />
        <Route path="/signals" element={<Signals />} />
        <Route path="/bucket" element={<BucketStatus />} />
        <Route path="/health" element={<SystemHealth />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/model-preview" element={<ModelPreview />} />
        <Route path="*" element={<Navigate to="/signals" replace />} />
      </Route>
    </Routes>
  );
}
