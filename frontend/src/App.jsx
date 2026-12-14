import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import AppShell from "./components/AppShell";
import DashboardPage from "./pages/DashboardPage";
import RecommendPage from "./pages/RecommendPage";
import CropAdvisoryPage from "./pages/CropAdvisoryPage";
import SchemesPage from "./pages/SchemesPage";
import LoansPage from "./pages/LoansPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/recommend" element={<RecommendPage />} />
            <Route path="/advisory/:cropKey" element={<CropAdvisoryPage />} />
            <Route path="/schemes" element={<SchemesPage />} />
            <Route path="/loans" element={<LoansPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AppProvider>
  );
}
