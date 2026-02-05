import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ShieldCheck, ShieldAlert, ShieldX, Search } from "lucide-react";
import { getAllPrintersWithMetrics } from "@/data/api";

const FIRMWARE_VERSIONS = ["v3.2.1", "v3.2.0", "v3.1.9", "v3.1.8", "v3.1.7"];

export function FirmwareSecurityPage() {
  const navigate = useNavigate();
  const allPrinters = getAllPrintersWithMetrics();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterSecurity, setFilterSecurity] = useState<"all" | "secure" | "warning" | "critical">("all");
  const [filterFirmware, setFilterFirmware] = useState<"all" | "up-to-date" | "needs-update">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Calculate firmware and security metrics for each printer
  const printersWithSecurity = allPrinters.map((printer, idx) => {
    const firmwareVersion = FIRMWARE_VERSIONS[idx % FIRMWARE_VERSIONS.length];
    const isLatest = firmwareVersion === FIRMWARE_VERSIONS[0];
    const hasVulnerabilities = !isLatest && Math.random() > 0.6;
    const vulnerabilityCount = hasVulnerabilities ? Math.floor(Math.random() * 3) + 1 : 0;
    const securityScore = isLatest ? 100 : 100 - vulnerabilityCount * 15 - (FIRMWARE_VERSIONS.indexOf(firmwareVersion) * 5);
    const lastUpdated = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);
    const accessControlEnabled = Math.random() > 0.1;
    const encryptionEnabled = Math.random() > 0.05;
    const securityStatus = securityScore >= 90 ? "secure" : securityScore >= 70 ? "warning" : "critical";

    return {
      ...printer,
      firmwareVersion,
      isLatest,
      vulnerabilityCount,
      securityScore,
      lastUpdated: lastUpdated.toLocaleDateString("en-IN"),
      accessControlEnabled,
      encryptionEnabled,
      securityStatus,
    };
  });

  const filteredPrinters = useMemo(() => {
    return printersWithSecurity.filter(printer => {
      const matchesSearch = 
        printer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.office.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        printer.firmwareVersion.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSecurityFilter = filterSecurity === "all" || 
        (filterSecurity === "secure" && printer.securityStatus === "secure") ||
        (filterSecurity === "warning" && printer.securityStatus === "warning") ||
        (filterSecurity === "critical" && printer.securityStatus === "critical");

      const matchesFirmwareFilter = filterFirmware === "all" || 
        (filterFirmware === "up-to-date" && printer.isLatest) ||
        (filterFirmware === "needs-update" && !printer.isLatest);

      return matchesSearch && matchesSecurityFilter && matchesFirmwareFilter;
    });
  }, [printersWithSecurity, searchQuery, filterSecurity, filterFirmware]);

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
              placeholder="Search printers, offices, regions, models, firmware..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[12px] text-zinc-400 mr-2">Security:</div>
            {["all", "secure", "warning", "critical"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterSecurity(status as "all" | "secure" | "warning" | "critical")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterSecurity === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "secure"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : status === "warning"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "secure" ? "Secure" : status === "warning" ? "Warning" : "Critical"}
              </button>
            ))}
            <div className="text-[12px] text-zinc-400 ml-3 mr-2">Firmware:</div>
            {["all", "up-to-date", "needs-update"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterFirmware(status as "all" | "up-to-date" | "needs-update")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  (status === "up-to-date" && filterFirmware === "up-to-date") || 
                  (status === "needs-update" && filterFirmware === "needs-update") ||
                  (status === "all" && filterFirmware === "all")
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "up-to-date"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status === "up-to-date" ? "Up to Date" : "Needs Update"}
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
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Firmware</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Last Updated</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Security Score</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Vulnerabilities</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Access Control</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Encryption</th>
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
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[12px] font-medium ${printer.isLatest ? "text-emerald-400" : "text-amber-400"}`}>
                      {printer.firmwareVersion}
                    </span>
                    {printer.isLatest && (
                      <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/10 text-emerald-400 rounded">Latest</span>
                    )}
                  </div>
                </td>
                <td className="text-[12px] text-zinc-400 p-2">{printer.lastUpdated}</td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    {printer.securityStatus === "secure" ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    ) : printer.securityStatus === "warning" ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <ShieldX className="h-3.5 w-3.5 text-red-400" />
                    )}
                    <span className={`text-[12px] font-medium ${
                      printer.securityStatus === "secure" ? "text-emerald-400" :
                      printer.securityStatus === "warning" ? "text-amber-400" : "text-red-400"
                    }`}>
                      {printer.securityScore}/100
                    </span>
                  </div>
                </td>
                <td className="p-2">
                  {printer.vulnerabilityCount > 0 ? (
                    <span className="text-[12px] font-medium text-red-400">{printer.vulnerabilityCount}</span>
                  ) : (
                    <span className="text-[12px] text-zinc-500">None</span>
                  )}
                </td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 text-[10px] rounded ${
                    printer.accessControlEnabled
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-zinc-700 text-zinc-500"
                  }`}>
                    {printer.accessControlEnabled ? "Enabled" : "Disabled"}
                  </span>
                </td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 text-[10px] rounded ${
                    printer.encryptionEnabled
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-zinc-700 text-zinc-500"
                  }`}>
                    {printer.encryptionEnabled ? "Enabled" : "Disabled"}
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
