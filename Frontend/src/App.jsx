import { Routes, Route, Navigate } from "react-router-dom";
import { MineProvider } from "@/lib/mineContext";
import Header from "./components/layout/Header";
import Sidebar from "./components/layout/Sidebar";
import Overview from "./routes/Overview";
import Monitoring from "./routes/Monitoring";
import RiskAssessment from "./routes/RiskAssessment";
import Alerts from "./routes/Alerts";
import SystemHealth from "./routes/SystemHealth";
import WorkerTracker from "./routes/WorkerTracker";
import Prediction from "./routes/Prediction";
import Image from "./routes/image";
import DeployModel from "./routes/DeployModel";

export default function App() {
  return (
    <MineProvider>
      <div
        className="h-screen w-screen grid overflow-hidden bg-slate-100"
        style={{ gridTemplateColumns: "272px 1fr", gridTemplateRows: "70px 1fr" }}
      >
        <div className="row-span-2 h-full overflow-hidden">
          <Sidebar />
        </div>

        <div className="h-[70px] overflow-hidden">
          <Header />
        </div>

        <main className="overflow-y-auto overflow-x-hidden p-5 lg:p-6 bg-[#f1f5f9]">
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/risk" element={<RiskAssessment />} />
            <Route path="/workers" element={<WorkerTracker />} />
            <Route path="/prediction" element={<Prediction />} />
            <Route path="/cnn" element={<DeployModel />} />
            <Route path="/image" element={<Image />} />
            <Route path="/terrain" element={<Navigate to="/image" replace />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/system" element={<SystemHealth />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </main>
      </div>
    </MineProvider>
  );
}
