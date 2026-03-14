import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  UserCircle,
  ChevronDown,
  FileText,
} from "lucide-react";

export default function AppSidebar() {

  const location = useLocation();

  const [ledgerOpen, setLedgerOpen] = useState(
    location.pathname.startsWith("/ledger")
  );

  useEffect(() => {
    if (location.pathname.startsWith("/ledger")) {
      setLedgerOpen(true);
    }
  }, [location.pathname]);

  // ⭐ FIXED ACTIVE ROUTE LOGIC
  const isActive = (path) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  return (
    <Sidebar>

      {/* HEADER */}
      <SidebarHeader className="px-4 py-4">
        <h1 className="text-xl font-bold text-white">
          LedgerBook
        </h1>
      </SidebarHeader>

      {/* SIDEBAR CONTENT */}
      <SidebarContent>
        <SidebarMenu>

          {/* DASHBOARD */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/")}>
              <Link to="/">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* CUSTOMERS */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/customers")}>
              <Link to="/customers">
                <Users className="w-4 h-4" />
                Customers
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* SUPPLIERS */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/suppliers")}>
              <Link to="/suppliers">
                <Users className="w-4 h-4" />
                Suppliers
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* LEDGER DROPDOWN */}
          <SidebarMenuItem>

            <SidebarMenuButton
              onClick={() => setLedgerOpen(!ledgerOpen)}
            >
              <BookOpen className="w-4 h-4" />
              Ledger

              <ChevronDown
                className={`ml-auto h-4 w-4 transition-transform ${
                  ledgerOpen ? "rotate-180" : ""
                }`}
              />
            </SidebarMenuButton>

            {ledgerOpen && (
              <SidebarMenuSub>

                <SidebarMenuSubItem>
                  <SidebarMenuSubButton
                    asChild
                    isActive={isActive("/ledger/customers")}
                  >
                    <Link to="/ledger/customers">
                      Customer Ledger
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>

                <SidebarMenuSubItem>
                  <SidebarMenuSubButton
                    asChild
                    isActive={isActive("/ledger/suppliers")}
                  >
                    <Link to="/ledger/suppliers">
                      Supplier Ledger
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>

              </SidebarMenuSub>
            )}

          </SidebarMenuItem>
{/* CREATE INVOICE */}
<SidebarMenuItem>
  <SidebarMenuButton asChild isActive={isActive("/invoices")}>
    <Link to="/invoices">
      <FileText className="w-4 h-4" />
      Create Invoice
    </Link>
  </SidebarMenuButton>
</SidebarMenuItem>

{/* INVOICE HISTORY */}
<SidebarMenuItem>
  <SidebarMenuButton asChild isActive={isActive("/invoice-list")}>
    <Link to="/invoice-list">
      <FileText className="w-4 h-4" />
      Invoice History
    </Link>
  </SidebarMenuButton>
</SidebarMenuItem>
          {/* REPORTS */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/reports")}>
              <Link to="/reports">
                <BarChart3 className="w-4 h-4" />
                Reports
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* SETTINGS */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/settings")}>
              <Link to="/settings">
                <UserCircle className="h-4 w-4" />
                Settings
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

        </SidebarMenu>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-4 text-xs text-muted-foreground">
        © 2026 LedgerBook
      </SidebarFooter>

    </Sidebar>
  );
}