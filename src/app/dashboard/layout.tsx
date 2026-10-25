import Navbar from "@/src/components/Layout/Dashboard/Header/Header";
import Sidebar from "@/src/components/Layout/Dashboard/Sidebar/Sidebar";
import SidebarNav from "@/src/components/Layout/Dashboard/Sidebar/SidebarNav";
import  SidebarProvider  from "@/src/components/Layout/Dashboard/SidebarProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarNav />
      </Sidebar>

      <div className="dashboard-layout d-flex flex-column min-vh-100">
        <Navbar />
        <main className="dashboard-content flex-grow-1 p-3 p-md-4">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}