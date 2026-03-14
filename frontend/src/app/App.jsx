import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

import { MockBackendProvider, useMockBackend } from "@/app/context/MockBackendContext";
import ProtectedRoute from "@/app/components/ProtectedRoute";
import Layout from "@/app/components/Layout";
import Dashboard from "@/app/pages/Dashboard";
import Customers from "@/app/pages/Customers";
import Suppliers from "@/app/pages/Suppliers";
import LedgerDetail from "@/app/pages/LedgerDetail";
import SupplierLedgerDetail from "@/app/pages/SupplierLedgerDetail";
import Reports from "@/app/pages/Reports";
import Settings from "@/app/pages/Settings";
import Auth from "@/app/pages/Auth";

import Invoices from "@/app/pages/Invoices";
import InvoiceList from "@/app/pages/InvoiceList";

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useMockBackend();
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <MockBackendProvider>
        <BrowserRouter>

          <Routes>

            <Route
              path="/auth"
              element={
                <PublicRoute>
                  <Auth />
                </PublicRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute roles={["admin","manager","staff"]}>
                  <Layout />
                </ProtectedRoute>
              }
            >

              <Route index element={<Dashboard />} />

              <Route path="customers" element={<Customers />} />
              <Route path="suppliers" element={<Suppliers />} />

              <Route path="ledger/:customerId" element={<LedgerDetail />} />
              <Route path="ledger/supplier/:supplierId" element={<SupplierLedgerDetail />} />

              <Route path="invoices" element={<Invoices />} />
              <Route path="invoice-list" element={<InvoiceList />} />

              <Route
                path="reports"
                element={
                  <ProtectedRoute roles={["admin","manager"]}>
                    <Reports />
                  </ProtectedRoute>
                }
              />

              <Route
                path="settings"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <Settings />
                  </ProtectedRoute>
                }
              />

            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>

        </BrowserRouter>

        <Toaster position="top-right" richColors />

      </MockBackendProvider>
    </ThemeProvider>
  );
}