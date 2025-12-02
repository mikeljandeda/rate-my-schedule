"use client";
import Navbar from "../../components/Navbar";
import { usePathname } from "next/navigation";
import ProtectedRoute from '../../components/ProtectedRoute';

export default function DashboardLayout({ children }) {
  const pathname = usePathname();

  // Hide navbar specifically on dashboard admin page
  const shouldHideNavbar = pathname === "/dashboard/admin";

  return (
    <ProtectedRoute>
      {!shouldHideNavbar && <Navbar />}
      <main className="main-content">{children}</main>
    </ProtectedRoute>
  );
}
