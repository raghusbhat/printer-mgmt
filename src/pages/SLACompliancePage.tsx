import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, XCircle, Search } from "lucide-react";
import { getAllPrintersWithMetrics } from "@/data/api";

export function SLACompliancePage() {
  const navigate = useNavigate();
  const allPrinters = getAllPrintersWithMetrics();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterSLA, setFilterSLA] = useState<"all" | "met" | "at-risk" | "breached">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Calculate SLA metrics for each printer
  const printersWithSLA = allPrinters.map((printer) => {
    const uptime = 99.5 - printer.riskScore * 5; // Higher risk = lower uptime
    const avgResponseTime = 15 + printer.riskScore * 30; // Higher risk = slower response
    const slaStatus = uptime >= 99 ? "met" : uptime >= 95 ? "at-risk" : "breached";
    const ticketsResolved = Math.floor(Math.random() * 5);
    const avgResolutionTime = 45 + Math.floor(Math.random() * 120);

    return {
      ...printer,
      uptime: Number(uptime.toFixed(2)),
      avgResponseTime: Math.round(avgResponseTime),
      slaStatus,
      ticketsResolved,
      avgResolutionTime,
    };
  });

  const filteredPrinters = useMemo(() => {
    return printersWithSLA.filter(printer => {
      const matchesSearch = 
        printer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.office.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.model.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSLAFilter = filterSLA === "all" || 
        (filterSLA === "met" && printer.slaStatus === "met") ||
        (filterSLA === "at-risk" && printer.slaStatus === "at-risk") ||
        (filterSLA === "breached" && printer.slaStatus === "breached");

      return matchesSearch && matchesSLAFilter;
    });
  }, [printersWithSLA, searchQuery, filterSLA]);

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
            <div className="text-[12px] text-zinc-400 mr-2">SLA Status:</div>
            {["all", "met", "at-risk", "breached"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterSLA(status as "all" | "met" | "at-risk" | "breached")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterSLA === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "met"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : status === "at-risk"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "met" ? "Met" : status === "at-risk" ? "At Risk" : "Breached"}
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
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">SLA Status</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Uptime %</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Avg Response (min)</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Tickets Resolved</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Avg Resolution (min)</th>
            </tr>
          </thead>
          <tbody>
            {displayPrinters.map((printer) => (
              <tr
                key={printer.id}
                className="cursor-pointer hover:bg-zinc-800/30 border-b border-zinc-800/30 transition-colors"
                onClick={() => navigate(`/printer/${printer.id}`)}
              >
                <td className="p-2 font-mono text-[13px] text-zinc-200 font-medium">
                  {printer.id}
                </td>
                <td className="p-2 text-[13px] text-zinc-300">{printer.office}</td>
                <td className="p-2 font-mono text-[12px] text-zinc-400">{printer.ipAddress ?? "—"}</td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    {printer.slaStatus === "met" ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : printer.slaStatus === "at-risk" ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-400" />
                    )}
                    <span className={`text-[12px] font-medium ${
                      printer.slaStatus === "met" ? "text-emerald-400" :
                      printer.slaStatus === "at-risk" ? "text-amber-400" : "text-red-400"
                    }`}>
                      {printer.slaStatus === "met" ? "Met" : printer.slaStatus === "at-risk" ? "At Risk" : "Breached"}
                    </span>
                  </div>
                </td>
                <td className="p-2 text-[13px] text-zinc-300 font-medium">{printer.uptime}%</td>
                <td className="p-2 text-[13px] text-zinc-300">{printer.avgResponseTime}</td>
                <td className="p-2 text-[13px] text-zinc-300">{printer.ticketsResolved}</td>
                <td className="p-2 text-[13px] text-zinc-300">{printer.avgResolutionTime}</td>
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
