import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  AlertTriangle,
  Package,
  Shield,
  ClipboardCheck,
  BarChart3,
  ShieldCheck,
  PackageCheck,
  Users,
} from "lucide-react";
import { Navbar } from "./Navbar";

// Grouped navigation items
const NAV_GROUPS = [
  {
    title: "Dashboard",
    items: [
      { path: "/", label: "Fleet", icon: LayoutDashboard },
      { path: "/map", label: "Map", icon: Map },
    ],
  },
  {
    title: "Monitoring",
    items: [
      { path: "/consumables", label: "Consumables", icon: Package },
      { path: "/usage-analytics", label: "Usage Analytics", icon: BarChart3 },
      { path: "/sla-compliance", label: "SLA Compliance", icon: ClipboardCheck },
    ],
  },
  {
    title: "Maintenance",
    items: [
      { path: "/maintenance", label: "Predictive Maintenance", icon: AlertTriangle },
      { path: "/inventory-parts", label: "Inventory & Parts", icon: PackageCheck },
    ],
  },
  {
    title: "Security & Controls",
    items: [
      { path: "/firmware-security", label: "Firmware & Security", icon: ShieldCheck },
      { path: "/controls", label: "Enterprise Controls", icon: Shield },
    ],
  },
  {
    title: "Management",
    items: [
      { path: "/user-management", label: "User Management", icon: Users },
    ],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-[#101012]">
      {/* Sidebar */}
      <aside className="w-56 border-r border-zinc-700 bg-[#101012] flex flex-col">
        {/* Logo/Brand */}
        <div className="h-12 px-4 flex items-center border-b border-zinc-700">
          <img
            src="/Perspectiv_Logo_full.svg"
            alt="Perspectiv"
            className="h-6 w-auto"
          />
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto">
          {NAV_GROUPS.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-6">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-2.5 pb-2">
                {group.title}
              </h3>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={`
                          flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium transition-all
                          ${
                            isActive
                              ? "bg-purple-500/10 text-purple-400"
                              : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                          }
                        `}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 text-center">
          <p className="text-[10px] text-zinc-500">
            Perspectiv Labs<sup>®</sup> - {new Date().getFullYear()}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-auto bg-[#101012]">
          {children}
        </main>
      </div>
    </div>
  );
}
