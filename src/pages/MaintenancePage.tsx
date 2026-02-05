import { getHighRiskPrinters, getRiskDistribution } from "@/data/api";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "@/components/StatusBadge";
import { AlertTriangle } from "lucide-react";

export function MaintenancePage() {
  const navigate = useNavigate();
  const highRiskPrinters = getHighRiskPrinters(0.4);
  const riskDistribution = getRiskDistribution();

  return (
    <div className="h-full flex flex-col overflow-auto">
      <div className="p-6 space-y-6">
        {/* Risk Distribution */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <h2 className="text-sm font-semibold text-zinc-200 mb-4">Risk Distribution</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
              <span className="text-[11px] text-zinc-400 font-medium">Number of Printers</span>
            </div>
            <div className="flex-1 space-y-2">
              {riskDistribution.map((item) => (
                <div key={item.range} className="flex items-center gap-3">
                  <span className="text-[12px] text-zinc-300 w-16 font-medium">{item.range}</span>
                  <div className="flex-1 h-5 bg-zinc-800/50 rounded overflow-hidden">
                    <div
                      className={`h-full ${
                        item.range.startsWith("0.8") || item.range.startsWith("0.6")
                          ? "bg-red-500/30"
                          : item.range.startsWith("0.4")
                            ? "bg-amber-500/30"
                            : "bg-emerald-500/30"
                      }`}
                      style={{ width: `${(item.count / Math.max(...riskDistribution.map((r) => r.count))) * 100}%` }}
                    />
                  </div>
                  <span className="text-[12px] text-zinc-300 w-10 text-right font-medium">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 text-center">
            <span className="text-[11px] text-zinc-400 font-medium">Risk Score Range</span>
          </div>
        </div>

        {/* High Risk Printers */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-200">High Risk Printers</h2>
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-[13px] font-medium">{highRiskPrinters.length} printers need attention</span>
            </div>
          </div>
          <div className="space-y-2">
            {highRiskPrinters.slice(0, 10).map((printer) => (
              <div
                key={printer.id}
                className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-lg hover:bg-zinc-800/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/printer/${printer.id}`)}
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[13px] text-zinc-300 font-medium">{printer.id}</span>
                  <span className="text-[13px] text-zinc-500">{printer.office}</span>
                  {printer.ipAddress && (
                    <span className="font-mono text-[12px] text-zinc-500">{printer.ipAddress}</span>
                  )}
                  <StatusBadge status={printer.currentStatus} />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-zinc-500">Risk:</span>
                    <span className={`text-[13px] font-medium ${
                      printer.riskScore > 0.7 ? "text-red-400" : "text-amber-400"
                    }`}>
                      {(printer.riskScore * 100).toFixed(0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-zinc-500">Toner:</span>
                    <span className="text-[13px] text-zinc-300">{Math.round(printer.tonerLevel)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
