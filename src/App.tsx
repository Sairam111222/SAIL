import { DashboardView } from "./views/DashboardView";
import { LiveMapView } from "./views/LiveMapView";
import { AnalyticsView } from "./views/AnalyticsView";
import { OptimizationView } from "./views/OptimizationView";
import { VesselsView } from "./views/VesselsView";
import { AlertsView } from "./views/AlertsView";
import { LandingView } from "./views/LandingView";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { LoadingScreen } from "./components/LoadingScreen";
import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

import { PlantStatusView } from "./views/PlantStatusView";
import { LoginView } from "./views/LoginView";
import { UnauthorizedView } from "./views/UnauthorizedView";
import { RailOperationsView } from "./views/RailOperationsView";
import { PlantDetailView } from "./views/PlantDetailView";
import { PortRoleBasedView } from "./views/PortRoleBasedView";
import { PortDetailsView } from "./views/PortDetailsView";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ProcurementView } from "./views/ProcurementView";

function App() {
  const [isLoading, setIsLoading] = useState(true);

  // Simulate initial system boot
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingView />} />
        <Route path="/login" element={<LoginView />} />
        <Route path="/unauthorized" element={<UnauthorizedView />} />

        {/* Main App Routes */}
        <Route path="/app" element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardView />
              </ProtectedRoute>
            } />
            <Route path="procurement" element={<ProcurementView />} />

            {/* Role Restricted Routes */}
            <Route element={<ProtectedRoute allowedRoles={['plant']} />}>
              <Route path="plant-status" element={<PlantStatusView />} />
              <Route path="plant/:plantId" element={<PlantDetailView />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['port', 'admin']} />}>
              {/* Wrapper View handles 'port' vs 'admin' content */}
              <Route path="port-operations" element={<PortRoleBasedView />} />
              <Route path="port-operations/:portId" element={<PortDetailsView />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['railway']} />}>
              <Route path="rail-operations" element={<RailOperationsView />} />
            </Route>

            {/* Shared or Admin/Open Routes */}
            <Route path="map" element={
              <ProtectedRoute allowedRoles={['admin', 'plant', 'port', 'railway']}>
                <LiveMapView />
              </ProtectedRoute>
            } />
            <Route path="analytics" element={
              <ProtectedRoute allowedRoles={['admin', 'plant']}>
                <AnalyticsView />
              </ProtectedRoute>
            } />
            <Route path="vessels" element={
              <ProtectedRoute allowedRoles={['admin', 'port']}>
                <VesselsView />
              </ProtectedRoute>
            } />
            <Route path="alerts" element={
              <ProtectedRoute allowedRoles={['admin', 'plant']}>
                <AlertsView />
              </ProtectedRoute>
            } />
            <Route path="optimization" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <OptimizationView />
              </ProtectedRoute>
            } />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
