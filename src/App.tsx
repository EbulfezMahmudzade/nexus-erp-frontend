import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";

const Login = lazy(() => import("./pages/auth/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

const Categories = lazy(() => import("./pages/catalog/Categories"));
const Products = lazy(() => import("./pages/catalog/Products"));

const Receiving = lazy(() => import("./pages/warehouse/Receiving"));
const Transfer = lazy(() => import("./pages/warehouse/Transfer"));
const Count = lazy(() => import("./pages/warehouse/Count"));
const WriteOff = lazy(() => import("./pages/warehouse/WriteOff"));

const Retail = lazy(() => import("./pages/sales/Retail"));
const Pos = lazy(() => import("./pages/sales/Pos"));
const Returns = lazy(() => import("./pages/sales/Returns"));

const FifoReport = lazy(() => import("./pages/reports/FifoReport"));
const SalesReport = lazy(() => import("./pages/reports/SalesReport"));

function RouteFallback() {
  return (
    <div className="p-6">
      <div className="skeleton h-8 w-48 rounded-md mb-4" />
      <div className="skeleton h-64 w-full rounded-[var(--radius-card)]" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />

            <Route path="/catalog/categories" element={<Categories />} />
            <Route path="/catalog/products" element={<Products />} />

            <Route path="/warehouse/receiving" element={<Receiving />} />
            <Route path="/warehouse/transfer" element={<Transfer />} />
            <Route path="/warehouse/count" element={<Count />} />
            <Route path="/warehouse/writeoff" element={<WriteOff />} />

            <Route path="/sales/retail" element={<Retail />} />
            <Route path="/sales/pos" element={<Pos />} />
            <Route path="/sales/returns" element={<Returns />} />

            <Route path="/reports/fifo" element={<FifoReport />} />
            <Route path="/reports/sales" element={<SalesReport />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
