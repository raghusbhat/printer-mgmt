import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus, Search } from "lucide-react";
import { getAllPrintersWithMetrics } from "@/data/api";

export function UsageAnalyticsPage() {
  const navigate = useNavigate();
  const allPrinters = getAllPrintersWithMetrics();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterUtilization, setFilterUtilization] = useState<"all" | "underutilized" | "normal" | "overutilized">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Calculate usage metrics for each printer
  const printersWithUsage = allPrinters.map((printer) => {
    const monthlyPages = printer.avgMonthlyPrints;
    const dailyAvg = Math.round(monthlyPages / 30);
    const colorRatio = Math.floor(Math.random() * 30) + 10; // 10-40% color
    const duplexRatio = Math.floor(Math.random() * 40) + 40; // 40-80% duplex
    const utilizationPct = Math.round((monthlyPages / printer.dutyCycleMonthly) * 100);
    const peakHour = Math.floor(Math.random() * 5) + 9; // 9 AM - 2 PM
    const trend = utilizationPct > 70 ? "up" : utilizationPct < 30 ? "down" : "stable";

    return {
      ...printer,
      monthlyPages,
      dailyAvg,
      colorRatio,
      duplexRatio,
      utilizationPct,
      peakHour: `${peakHour}:00-${peakHour + 1}:00`,
      trend,
    };
  });

  const filteredPrinters = useMemo(() => {
    return printersWithUsage.filter(printer => {
      const matchesSearch = 
        printer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.office.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.model.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesUtilizationFilter = filterUtilization === "all" || 
        (filterUtilization === "underutilized" && printer.utilizationPct < 30) ||
        (filterUtilization === "normal" && printer.utilizationPct >= 30 && printer.utilizationPct <= 80) ||
        (filterUtilization === "overutilized" && printer.utilizationPct > 80);

      return matchesSearch && matchesUtilizationFilter;
    });
  }, [printersWithUsage, searchQuery, filterUtilization]);

  const totalPages = Math.ceil(filteredPrinters.length / rowsPerPage);
  const displayPrinters = filteredPrinters.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );


  return (
    <div className="h-full flex flex-col">
      {/* Page Header with Filters */}
      <div className="border-b border-zinc-700 bg-[#18181b] px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search printers, offices, regions, models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[12px] text-zinc-400 mr-2">Utilization:</div>
            {["all", "underutilized", "normal", "overutilized"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterUtilization(status as "all" | "underutilized" | "normal" | "overutilized")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterUtilization === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "underutilized"
                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                        : status === "normal"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "underutilized" ? "<30%" : status === "normal" ? "30-80%" : ">80%"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-20 bg-[#18181b] border-b border-zinc-700">
            <tr className="hover:bg-transparent">
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Printer ID</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Office</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">IP</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Monthly Pages</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Daily Avg</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Utilization %</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Color %</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Duplex %</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Peak Hour</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Trend</th>
            </tr>
          </thead>
          <tbody>
            {displayPrinters.map((printer) => (
              <tr
                key={printer.id}
                className="cursor-pointer hover:bg-zinc-800/30 border-b border-zinc-800/30 transition-colors"
                onClick={() => navigate(`/printer/${printer.id}`)}
              >
                <td className="font-mono text-[13px] text-zinc-200 font-medium p-2">
                  {printer.id}
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.office}</td>
                <td className="font-mono text-[12px] text-zinc-400 p-2">{printer.ipAddress ?? "—"}</td>
                <td className="text-[13px] text-zinc-300 font-medium p-2">{printer.monthlyPages.toLocaleString()}</td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.dailyAvg}</td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          printer.utilizationPct > 80 ? "bg-orange-500" :
                          printer.utilizationPct < 30 ? "bg-blue-500" : "bg-purple-500"
                        }`}
                        style={{ width: `${Math.min(printer.utilizationPct, 100)}%` }}
                      />
                    </div>
                    <span className="text-[12px] text-zinc-300 font-medium w-8">{printer.utilizationPct}%</span>
                  </div>
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.colorRatio}%</td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.duplexRatio}%</td>
                <td className="text-[12px] text-zinc-300 p-2">{printer.peakHour}</td>
                <td className="p-2">
                  {printer.trend === "up" ? (
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  ) : printer.trend === "down" ? (
                    <TrendingDown className="h-4 w-4 text-red-400" />
                  ) : (
                    <Minus className="h-4 w-4 text-zinc-500" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer with Pagination */}
      <div className="border-t border-zinc-700 bg-[#18181b] px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[13px] text-zinc-300">
              {(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, filteredPrinters.length)} of {filteredPrinters.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-zinc-300">Rows:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md hover:bg-zinc-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4 text-zinc-300" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-2.5 py-1 text-[13px] font-medium rounded-md transition-colors ${
                    currentPage === pageNum
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md hover:bg-zinc-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-4 w-4 text-zinc-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
