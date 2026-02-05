import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { getAllPrintersWithMetrics } from "@/data/api";
import { StatusBadge } from "@/components/StatusBadge";
import { getPrinterImageUrl, getPrinterImageFallbackUrl } from "@/lib/printerImages";
import type { PrinterStatus } from "@/data/models";

export function FleetPage() {
  const navigate = useNavigate();
  const allPrinters = getAllPrintersWithMetrics();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "riskScore" | "tonerLevel">("riskScore");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState<PrinterStatus | "all">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const filteredAndSortedPrinters = useMemo(() => {
    let filtered = allPrinters;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.id.toLowerCase().includes(query) ||
          p.region.toLowerCase().includes(query) ||
          p.office.toLowerCase().includes(query) ||
          p.model.toLowerCase().includes(query)
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((p) => p.currentStatus === filterStatus);
    }

    const sorted = [...filtered].sort((a, b) => {
      const multiplier = sortOrder === "asc" ? 1 : -1;

      if (sortBy === "id") {
        return multiplier * a.id.localeCompare(b.id);
      } else if (sortBy === "riskScore") {
        return multiplier * (a.riskScore - b.riskScore);
      } else {
        return multiplier * (a.tonerLevel - b.tonerLevel);
      }
    });

    return sorted;
  }, [allPrinters, searchQuery, sortBy, sortOrder, filterStatus]);

  const totalPages = Math.ceil(filteredAndSortedPrinters.length / rowsPerPage);
  const displayPrinters = filteredAndSortedPrinters.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Page Header with Filters */}
      <div className="border-b border-zinc-700 bg-[#18181b] px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search printers, offices, regions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            {["all", "ok", "warning", "critical"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as PrinterStatus | "all")}
                className={`px-3 py-1.5 text-[13px] font-medium rounded-md transition-all ${
                  filterStatus === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "ok"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : status === "warning"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "ok" ? "Operational" : status === "warning" ? "Warning" : "Critical"}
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
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2 w-14">Image</th>
              <th
                className="cursor-pointer text-zinc-300 text-[11px] uppercase tracking-wider font-medium hover:text-zinc-100 h-10 px-2"
                onClick={() => handleSort("id")}
              >
                Printer ID {sortBy === "id" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2">Region</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2">Office</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2">Model</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2">IP</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium h-10 px-2">Status</th>
              <th
                className="cursor-pointer text-zinc-300 text-[11px] uppercase tracking-wider font-medium hover:text-zinc-100 h-10 px-2"
                onClick={() => handleSort("riskScore")}
              >
                Risk {sortBy === "riskScore" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                className="cursor-pointer text-zinc-300 text-[11px] uppercase tracking-wider font-medium hover:text-zinc-100 h-10 px-2"
                onClick={() => handleSort("tonerLevel")}
              >
                Toner {sortBy === "tonerLevel" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
            </tr>
          </thead>
          <tbody>
            {displayPrinters.map((printer) => (
              <tr
                key={printer.id}
                className="cursor-pointer hover:bg-zinc-800/30 border-b border-zinc-800/30 transition-colors"
                onClick={() => navigate(`/printer/${printer.id}`)}
              >
                <td className="p-2 w-14">
                  <div className="w-10 h-8 bg-zinc-800/50 rounded overflow-hidden flex items-center justify-center flex-shrink-0">
                    <img
                      src={getPrinterImageUrl(printer.model)}
                      alt=""
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== getPrinterImageFallbackUrl()) {
                          target.src = getPrinterImageFallbackUrl();
                        }
                      }}
                    />
                  </div>
                </td>
                <td className="font-mono text-[13px] text-zinc-200 font-medium p-2">
                  {printer.id}
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.region}</td>
                <td className="text-[13px] text-zinc-300 p-2">{printer.office}</td>
                <td className="text-[13px] text-zinc-300 max-w-xs truncate p-2">
                  {printer.model}
                </td>
                <td className="font-mono text-[12px] text-zinc-400 p-2">
                  {printer.ipAddress ?? "—"}
                </td>
                <td className="p-2">
                  <StatusBadge status={printer.currentStatus} />
                </td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          printer.riskScore > 0.7
                            ? "bg-red-500"
                            : printer.riskScore > 0.4
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                        style={{ width: `${printer.riskScore * 100}%` }}
                      />
                    </div>
                    <span className="text-[12px] text-zinc-500 font-medium w-8">
                      {(printer.riskScore * 100).toFixed(0)}
                    </span>
                  </div>
                </td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          printer.tonerLevel < 20
                            ? "bg-red-500"
                            : printer.tonerLevel < 40
                              ? "bg-amber-500"
                              : "bg-purple-500"
                        }`}
                        style={{ width: `${printer.tonerLevel}%` }}
                      />
                    </div>
                    <span className="text-[12px] text-zinc-500 font-medium w-8">
                      {Math.round(printer.tonerLevel)}%
                    </span>
                  </div>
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
              {(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, filteredAndSortedPrinters.length)} of {filteredAndSortedPrinters.length}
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
