import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import {
  FleetPage,
  FleetMapPage,
  PrinterDetailPage,
  MaintenancePage,
  ConsumablesPage,
  ControlsPage,
  SLACompliancePage,
  UsageAnalyticsPage,
  FirmwareSecurityPage,
  InventoryPartsPage,
  UserManagementPage,
} from "./pages";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<FleetPage />} />
          <Route path="/map" element={<FleetMapPage />} />
          <Route path="/printer/:printerId" element={<PrinterDetailPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/consumables" element={<ConsumablesPage />} />
          <Route path="/sla-compliance" element={<SLACompliancePage />} />
          <Route path="/usage-analytics" element={<UsageAnalyticsPage />} />
          <Route path="/firmware-security" element={<FirmwareSecurityPage />} />
          <Route path="/inventory-parts" element={<InventoryPartsPage />} />
          <Route path="/user-management" element={<UserManagementPage />} />
          <Route path="/controls" element={<ControlsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
