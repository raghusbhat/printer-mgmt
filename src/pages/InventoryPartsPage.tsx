import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { getAllPrintersWithMetrics } from "@/data/api";

const PARTS = ["Toner Cartridge", "Drum Unit", "Fuser Assembly", "Transfer Belt", "Pickup Roller"];

export function InventoryPartsPage() {
  const navigate = useNavigate();
  const allPrinters = getAllPrintersWithMetrics();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStock, setFilterStock] = useState<"all" | "critical" | "low" | "ok">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Calculate inventory metrics for each printer
  const printersWithInventory = allPrinters.map((printer) => {
    const nextPartNeeded = PARTS[Math.floor(Math.random() * PARTS.length)];
    const daysUntilReplacement = Math.floor(Math.random() * 90) + 10;
    const partsOnHand = Math.floor(Math.random() * 5);
    const partsInTransit = Math.floor(Math.random() * 3);
    const reorderStatus = partsOnHand === 0 ? "critical" : partsOnHand < 2 ? "low" : "ok";
    const estimatedCost = Math.floor(Math.random() * 8000) + 2000; // ₹2,000-10,000
    const supplierLeadTime = Math.floor(Math.random() * 5) + 3; // 3-8 days
    const lastMaintenanceDate = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000);

    return {
      ...printer,
      nextPartNeeded,
      daysUntilReplacement,
      partsOnHand,
      partsInTransit,
      reorderStatus,
      estimatedCost,
      supplierLeadTime,
      lastMaintenanceDate: lastMaintenanceDate.toLocaleDateString("en-IN"),
    };
  });

  const filteredPrinters = useMemo(() => {
    return printersWithInventory.filter(printer => {
      const matchesSearch = 
        printer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.office.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.nextPartNeeded.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStockFilter = filterStock === "all" || 
        (filterStock === "critical" && printer.reorderStatus === "critical") ||
        (filterStock === "low" && printer.reorderStatus === "low") ||
        (filterStock === "ok" && printer.reorderStatus === "ok");

      return matchesSearch && matchesStockFilter;
    });
  }, [printersWithInventory, searchQuery, filterStock]);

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
              placeholder="Search printers, offices, regions, models, parts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[12px] text-zinc-400 mr-2">Stock Status:</div>
            {["all", "critical", "low", "ok"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStock(status as "all" | "critical" | "low" | "ok")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterStock === status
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
                {status === "all" ? "All" : status === "critical" ? "Critical" : status === "low" ? "Low" : "OK"}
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
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Next Part Needed</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Days Until Replace</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">On Hand</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">In Transit</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Est. Cost</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Lead Time</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Last Service</th>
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
                <td className="text-[12px] text-zinc-300 p-2">{printer.nextPartNeeded}</td>
                <td className="p-2">
                  <span className={`text-[12px] font-medium ${
                    printer.daysUntilReplacement < 30 ? "text-red-400" :
                    printer.daysUntilReplacement < 60 ? "text-amber-400" : "text-zinc-300"
                  }`}>
                    {printer.daysUntilReplacement} days
                  </span>
                </td>
                <td className="p-2">
                  <span className={`text-[12px] font-medium ${
                    printer.partsOnHand === 0 ? "text-red-400" :
                    printer.partsOnHand < 2 ? "text-amber-400" : "text-emerald-400"
                  }`}>
                    {printer.partsOnHand}
                  </span>
                </td>
                <td className="p-2">
                  <span className="text-[12px] text-zinc-300">{printer.partsInTransit}</span>
                </td>
                <td className="text-[12px] text-zinc-300 p-2">₹{printer.estimatedCost.toLocaleString()}</td>
                <td className="text-[12px] text-zinc-300 p-2">{printer.supplierLeadTime} days</td>
                <td className="text-[11px] text-zinc-400 p-2">{printer.lastMaintenanceDate}</td>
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
