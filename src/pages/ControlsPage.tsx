import { Shield, Users, FileText, Activity } from "lucide-react";

export function ControlsPage() {
  return (
    <div className="h-full flex flex-col overflow-auto">
      <div className="p-6 space-y-6">
        {/* Controls Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">User Management</h3>
                <p className="text-[12px] text-zinc-500">Role-based access control</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                <span className="text-[13px] text-zinc-400">Administrators</span>
                <span className="text-[13px] text-zinc-300 font-medium">3</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                <span className="text-[13px] text-zinc-400">Fleet Managers</span>
                <span className="text-[13px] text-zinc-300 font-medium">8</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[13px] text-zinc-400">Technicians</span>
                <span className="text-[13px] text-zinc-300 font-medium">15</span>
              </div>
            </div>
          </div>

          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Security Policies</h3>
                <p className="text-[12px] text-zinc-500">Active security rules</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                <span className="text-[13px] text-zinc-400">MFA Enforced</span>
                <span className="px-2 py-0.5 text-[11px] bg-emerald-500/10 text-emerald-400 rounded">Active</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                <span className="text-[13px] text-zinc-400">Session Timeout</span>
                <span className="text-[13px] text-zinc-300 font-medium">30 min</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[13px] text-zinc-400">Password Policy</span>
                <span className="px-2 py-0.5 text-[11px] bg-emerald-500/10 text-emerald-400 rounded">Enforced</span>
              </div>
            </div>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">Recent Audit Logs</h3>
              <p className="text-[12px] text-zinc-500">System activity monitoring</p>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { action: "Printer status updated", user: "system", time: "2 minutes ago", type: "info" },
              { action: "User role modified", user: "admin@perspectiv.com", time: "1 hour ago", type: "warning" },
              { action: "Maintenance scheduled", user: "manager@perspectiv.com", time: "3 hours ago", type: "info" },
              { action: "Failed login attempt", user: "unknown", time: "5 hours ago", type: "error" },
              { action: "Configuration changed", user: "admin@perspectiv.com", time: "1 day ago", type: "warning" },
            ].map((log, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    log.type === "error" ? "bg-red-400" : log.type === "warning" ? "bg-amber-400" : "bg-blue-400"
                  }`} />
                  <span className="text-[13px] text-zinc-300">{log.action}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[12px] text-zinc-500">{log.user}</span>
                  <span className="text-[12px] text-zinc-600">{log.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">Compliance Status</h3>
              <p className="text-[12px] text-zinc-500">Regulatory compliance tracking</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-zinc-800/30 rounded-lg">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Data Retention</p>
              <p className="text-[13px] text-emerald-400 font-medium">Compliant</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-lg">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Access Logs</p>
              <p className="text-[13px] text-emerald-400 font-medium">90 Days</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-lg">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Audit Trail</p>
              <p className="text-[13px] text-emerald-400 font-medium">Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
