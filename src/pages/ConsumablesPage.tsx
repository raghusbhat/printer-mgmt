import { useState, useMemo } from "react";
import { getLowConsumables } from "@/data/api";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

export function ConsumablesPage() {
  const navigate = useNavigate();
  const allConsumables = getLowConsumables(100);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterToner, setFilterToner] = useState<"all" | "critical" | "low" | "normal">("all");
  const [filterDrum, setFilterDrum] = useState<"all" | "critical" | "low" | "normal">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const filteredConsumables = useMemo(() => {
    return allConsumables.filter(item => {
      const matchesSearch = 
        item.printerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.printer.office.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.printer.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.printer.model.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTonerFilter = filterToner === "all" || 
        (filterToner === "critical" && item.tonerBlackPct < 10) ||
        (filterToner === "low" && item.tonerBlackPct >= 10 && item.tonerBlackPct < 20) ||
        (filterToner === "normal" && item.tonerBlackPct >= 20);

      const matchesDrumFilter = filterDrum === "all" || 
        (filterDrum === "critical" && item.drumLifePct < 10) ||
        (filterDrum === "low" && item.drumLifePct >= 10 && item.drumLifePct < 20) ||
        (filterDrum === "normal" && item.drumLifePct >= 20);

      return matchesSearch && matchesTonerFilter && matchesDrumFilter;
    });
  }, [allConsumables, searchQuery, filterToner, filterDrum]);

  const totalPages = Math.ceil(filteredConsumables.length / rowsPerPage);
  const displayConsumables = filteredConsumables.slice(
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
            <div className="text-[12px] text-zinc-400 mr-2">Toner:</div>
            {["all", "critical", "low", "normal"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterToner(status as "all" | "critical" | "low" | "normal")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterToner === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "critical"
                        ? "bg-red-500/20 text-red-300 border border-red-500/30"
                        : status === "low"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "critical" ? "<10%" : status === "low" ? "10-20%" : "≥20%"}
              </button>
            ))}
            <div className="text-[12px] text-zinc-400 ml-3 mr-2">Drum:</div>
            {["all", "critical", "low", "normal"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterDrum(status as "all" | "critical" | "low" | "normal")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterDrum === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "critical"
                        ? "bg-red-500/20 text-red-300 border border-red-500/30"
                        : status === "low"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "critical" ? "<10%" : status === "low" ? "10-20%" : "≥20%"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-20 bg-[#18181b] border-b border-zinc-700">
            <tr>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Printer ID</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Office</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Region</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">IP</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Toner Level</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Drum Life</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Days Remaining</th>
            </tr>
          </thead>
          <tbody>
            {displayConsumables.map((item) => (
              <tr
                key={item.printerId}
                className="cursor-pointer hover:bg-zinc-800/30 border-b border-zinc-800/30 transition-colors"
                onClick={() => navigate(`/printer/${item.printerId}`)}
              >
                <td className="font-mono text-[13px] text-zinc-200 font-medium p-2">
                  {item.printerId}
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{item.printer.office}</td>
                <td className="text-[13px] text-zinc-300 p-2">{item.printer.region}</td>
                <td className="font-mono text-[12px] text-zinc-400 p-2">{item.printer.ipAddress ?? "—"}</td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          item.tonerBlackPct < 10
                            ? "bg-red-500"
                            : item.tonerBlackPct < 20
                              ? "bg-amber-500"
                              : "bg-purple-500"
                        }`}
                        style={{ width: `${item.tonerBlackPct}%` }}
                      />
                    </div>
                    <span className={`text-[12px] font-medium w-8 ${
                      item.tonerBlackPct < 10 ? "text-red-400" : item.tonerBlackPct < 20 ? "text-amber-400" : "text-zinc-300"
                    }`}>
                      {Math.round(item.tonerBlackPct)}%
                    </span>
                  </div>
                </td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          item.drumLifePct < 10
                            ? "bg-red-500"
                            : item.drumLifePct < 20
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                        style={{ width: `${item.drumLifePct}%` }}
                      />
                    </div>
                    <span className={`text-[12px] font-medium w-8 ${
                      item.drumLifePct < 10 ? "text-red-400" : item.drumLifePct < 20 ? "text-amber-400" : "text-zinc-300"
                    }`}>
                      {Math.round(item.drumLifePct)}%
                    </span>
                  </div>
                </td>
                <td className="p-2">
                  <span className={`text-[13px] font-medium ${
                    item.estimatedDaysRemaining < 7 ? "text-red-400" : "text-zinc-300"
                  }`}>
                    {item.estimatedDaysRemaining}
                  </span>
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
              {(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, filteredConsumables.length)} of {filteredConsumables.length}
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
