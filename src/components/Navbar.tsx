import { Bell, Settings, User, LogOut, Mail, FileText, AlertTriangle } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

const PAGE_INFO: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Fleet Management", subtitle: "Monitor and manage all printers" },
  "/map": { title: "Fleet Map", subtitle: "Office locations and printer status by region" },
  "/maintenance": { title: "Predictive Maintenance", subtitle: "Identify and prevent failures before they occur" },
  "/consumables": { title: "Consumables Management", subtitle: "Monitor toner and drum life across all printers" },
  "/sla-compliance": { title: "SLA Compliance & Performance", subtitle: "Track service level agreements and uptime metrics" },
  "/usage-analytics": { title: "Usage Analytics & Optimization", subtitle: "Analyze usage patterns and identify optimization opportunities" },
  "/firmware-security": { title: "Firmware & Security Management", subtitle: "Monitor firmware versions and security vulnerabilities" },
  "/inventory-parts": { title: "Inventory & Parts Management", subtitle: "Track replacement parts and inventory levels" },
  "/user-management": { title: "User Management", subtitle: "Manage user accounts and permissions" },
  "/controls": { title: "Enterprise Controls", subtitle: "Access management and audit controls" },
};

// Dummy notifications data
const DUMMY_NOTIFICATIONS = [
  { id: 1, type: "alert", title: "High toner usage detected", message: "Printer PRN-001 showing 90% toner usage", time: "2 min ago", read: false },
  { id: 2, type: "info", title: "Scheduled maintenance", message: "Maintenance scheduled for PRN-005 tomorrow", time: "1 hour ago", read: false },
  { id: 3, type: "warning", title: "Low drum life", message: "Drum life at 15% for PRN-003", time: "3 hours ago", read: true },
  { id: 4, type: "success", title: "Firmware update complete", message: "Successfully updated PRN-007 to v3.2.1", time: "5 hours ago", read: true },
];

export function Navbar() {
  const location = useLocation();
  const pageInfo = PAGE_INFO[location.pathname] || { title: "Printer Detail", subtitle: "View printer information and metrics" };
  
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsDropdownOpen, setNotificationsDropdownOpen] = useState(false);
  const [settingsDropdownOpen, setSettingsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);
  
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationsDropdownRef = useRef<HTMLDivElement>(null);
  const settingsDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notificationsDropdownRef.current && !notificationsDropdownRef.current.contains(event.target as Node)) {
        setNotificationsDropdownOpen(false);
      }
      if (settingsDropdownRef.current && !settingsDropdownRef.current.contains(event.target as Node)) {
        setSettingsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    console.log("Logging out...");
    setUserDropdownOpen(false);
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
  };

  return (
    <nav className="h-12 border-b border-zinc-700 bg-[#18181b] flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1">
        <div>
          <h1 className="text-sm font-semibold text-zinc-100">{pageInfo.title}</h1>
          <p className="text-[11px] text-zinc-400 mt-0.5">{pageInfo.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsDropdownRef}>
          <button 
            onClick={() => setNotificationsDropdownOpen(!notificationsDropdownOpen)}
            className="p-1.5 hover:bg-zinc-700/50 rounded-md transition-colors relative"
          >
            <Bell className="h-4 w-4 text-zinc-300" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
          </button>
          
          {notificationsDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-80 bg-[#18181b] border border-zinc-700 rounded-md shadow-lg z-50">
              <div className="p-3 border-b border-zinc-700 flex justify-between items-center">
                <h3 className="text-sm font-medium text-zinc-200">Notifications</h3>
                <button 
                  onClick={handleMarkAllRead}
                  className="text-[12px] text-zinc-400 hover:text-zinc-200"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-3 border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/30 ${
                      !notification.read ? "bg-zinc-800/20" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {notification.type === "alert" && <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />}
                      {notification.type === "info" && <Mail className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />}
                      {notification.type === "warning" && <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />}
                      {notification.type === "success" && <FileText className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />}
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-zinc-200">{notification.title}</p>
                        <p className="text-[12px] text-zinc-400 mt-1">{notification.message}</p>
                        <p className="text-[11px] text-zinc-500 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-zinc-700 text-center">
                <button className="text-[12px] text-zinc-400 hover:text-zinc-200">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Settings Dropdown */}
        <div className="relative" ref={settingsDropdownRef}>
          <button 
            onClick={() => setSettingsDropdownOpen(!settingsDropdownOpen)}
            className="p-1.5 hover:bg-zinc-700/50 rounded-md transition-colors"
          >
            <Settings className="h-4 w-4 text-zinc-300" />
          </button>
          
          {settingsDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-48 bg-[#18181b] border border-zinc-700 rounded-md shadow-lg z-50">
              <div className="py-1">
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  Profile Settings
                </button>
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  Account Preferences
                </button>
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  Notification Settings
                </button>
                <div className="border-t border-zinc-700 my-1"></div>
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  System Settings
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-zinc-700 mx-1"></div>

        {/* User Dropdown */}
        <div className="relative" ref={userDropdownRef}>
          <button 
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 hover:bg-zinc-700/50 rounded-md px-2 py-1 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <User className="h-3 w-3 text-white" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-[13px] font-medium text-zinc-200">Nagaraj Bhat</span>
              <span className="text-[11px] text-zinc-400">Admin</span>
            </div>
          </button>
          
          {userDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-48 bg-[#18181b] border border-zinc-700 rounded-md shadow-lg z-50">
              <div className="py-1">
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  My Profile
                </button>
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  Account Settings
                </button>
                <button className="w-full text-left px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 hover:text-zinc-100">
                  Billing
                </button>
                <div className="border-t border-zinc-700 my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-[13px] text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
