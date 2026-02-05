import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Printer, MapPin, Calendar, Activity, Package, AlertTriangle, Wifi, Globe, FileStack } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend } from "recharts";
import { format } from "date-fns";
import {
  getPrinterWithMetrics,
  getPrinterTelemetry,
  getPrinterConsumables,
  getPrinterFailures,
  getPrinterPrediction,
} from "@/data/api";
import { StatusBadge } from "@/components/StatusBadge";
import { getPrinterImageUrl, getPrinterImageFallbackUrl } from "@/lib/printerImages";

export function PrinterDetailPage() {
  const { printerId } = useParams<{ printerId: string }>();
  const navigate = useNavigate();

  if (!printerId) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-zinc-500">Printer not found</p>
      </div>
    );
  }

  const printer = getPrinterWithMetrics(printerId);
  const telemetry = getPrinterTelemetry(printerId, 7); // Last 7 days
  const consumables = getPrinterConsumables(printerId);
  const failures = getPrinterFailures(printerId);
  const prediction = getPrinterPrediction(printerId);

  if (!printer) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-zinc-500">Printer not found</p>
      </div>
    );
  }

  // Prepare chart data (per-point for temp/jam)
  const chartData = telemetry.map((t) => ({
    timestamp: format(new Date(t.timestamp), "MM/dd HH:mm"),
    temperature: t.temperatureC,
    jamRate: t.jamRatePct,
    pages: t.pagesPrinted,
  }));

  // Aggregate pages by day for B&W vs color trend (last 7 days)
  const pagesTrendByDay = (() => {
    const byDay = new Map<string, { blackWhite: number; color: number }>();
    telemetry.forEach((t) => {
      const dayKey = format(new Date(t.timestamp), "yyyy-MM-dd");
      if (!byDay.has(dayKey)) {
        byDay.set(dayKey, { blackWhite: 0, color: 0 });
      }
      const entry = byDay.get(dayKey)!;
      entry.blackWhite += t.pagesPrintedBlackWhite;
      entry.color += t.pagesPrintedColor;
    });
    return Array.from(byDay.entries())
      .map(([dayKey, v]) => ({
        dateKey: dayKey,
        date: format(new Date(dayKey), "MM/dd"),
        blackWhite: v.blackWhite,
        color: v.color,
        total: v.blackWhite + v.color,
      }))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  })();

  return (
    <div className="h-full flex flex-col overflow-auto">
      {/* Compact Header */}
      <div className="border-b border-zinc-700 bg-[#18181b] px-6 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 text-[12px] text-zinc-300 hover:text-zinc-100 transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </button>
            <div className="h-4 w-px bg-zinc-700"></div>
            <span className="font-mono text-[13px] font-semibold text-zinc-100">{printer.id}</span>
            <div className="flex items-center gap-1.5 text-[12px] text-zinc-400">
              <MapPin className="h-3 w-3" />
              {printer.office}, {printer.region}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-zinc-400">
              <Printer className="h-3 w-3" />
              {printer.model}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-zinc-400">
              <Calendar className="h-3 w-3" />
              {format(new Date(printer.installDate), "MMM yyyy")}
            </div>
          </div>
          <StatusBadge status={printer.currentStatus} />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Printer image and model */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center gap-6">
            <div className="flex-shrink-0 w-40 h-32 bg-zinc-800/50 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src={getPrinterImageUrl(printer.model)}
                alt={printer.model}
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== getPrinterImageFallbackUrl()) {
                    target.src = getPrinterImageFallbackUrl();
                  }
                }}
              />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">{printer.model}</h2>
              <p className="text-[13px] text-zinc-500 mt-0.5">Product image</p>
            </div>
          </div>
        </div>

        {/* Pages printed trend (B&W vs Color) */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileStack className="h-4 w-4 text-purple-400" />
            <h3 className="text-sm font-semibold text-zinc-200">Pages printed trend</h3>
            <span className="text-[12px] text-zinc-500 ml-auto">Last 7 days · Black & white vs color</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={pagesTrendByDay} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <defs>
                <linearGradient id="fillBw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#71717a" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#71717a" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="fillColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
              <XAxis
                dataKey="date"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  border: "1px solid #3f3f46",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#a1a1aa" }}
                formatter={(value: number | undefined) => [(value ?? 0).toLocaleString(), undefined]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px" }}
                formatter={(value) => (value === "blackWhite" ? "Black & white" : "Color")}
                iconType="square"
                iconSize={10}
              />
              <Area
                type="monotone"
                dataKey="blackWhite"
                name="blackWhite"
                stackId="pages"
                stroke="#71717a"
                fill="url(#fillBw)"
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="color"
                name="color"
                stackId="pages"
                stroke="#a78bfa"
                fill="url(#fillColor)"
                strokeWidth={1.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Telemetry Charts */}
        <div className="grid grid-cols-2 gap-4">
          {/* Temperature Chart */}
          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-zinc-200">Temperature Trend</h3>
              <span className="text-[12px] text-zinc-500 ml-auto">Last 7 days</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis
                  dataKey="timestamp"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={['dataMin - 5', 'dataMax + 5']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "#a1a1aa" }}
                />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Jam Rate Chart */}
          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-zinc-200">Jam Rate Trend</h3>
              <span className="text-[12px] text-zinc-500 ml-auto">Last 7 days</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis
                  dataKey="timestamp"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 'dataMax + 0.5']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "#a1a1aa" }}
                />
                <Line
                  type="monotone"
                  dataKey="jamRate"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Communication */}
        <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Wifi className="h-4 w-4 text-purple-400" />
            <h3 className="text-sm font-semibold text-zinc-200">Communication</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <p className="text-[13px] text-zinc-400 mb-1">Protocol</p>
              <p className="text-[13px] text-zinc-200 font-medium">{printer.communicationProtocol}</p>
            </div>
            <div>
              <p className="text-[13px] text-zinc-400 mb-1">Connection status</p>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium ${
                  printer.connectionStatus === "connected"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : printer.connectionStatus === "not_reachable"
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-zinc-500/20 text-zinc-400"
                }`}
              >
                {printer.connectionStatus === "connected"
                  ? "Connected"
                  : printer.connectionStatus === "not_reachable"
                    ? "Not reachable"
                    : "Shut down"}
              </span>
            </div>
            {printer.ipAddress && (
              <div>
                <p className="text-[13px] text-zinc-400 mb-1 flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  IP address
                </p>
                <p className="font-mono text-[13px] text-zinc-200">{printer.ipAddress}</p>
              </div>
            )}
          </div>
        </div>

        {/* Consumables Detail */}
        {consumables && (
          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-zinc-200">Consumables Status</h3>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-[13px] text-zinc-400 mb-2">Black Toner</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        consumables.tonerBlackPct < 10
                          ? "bg-red-500"
                          : consumables.tonerBlackPct < 20
                            ? "bg-amber-500"
                            : "bg-purple-500"
                      }`}
                      style={{ width: `${consumables.tonerBlackPct}%` }}
                    />
                  </div>
                  <span className="text-[13px] text-zinc-300 font-medium w-12">
                    {Math.round(consumables.tonerBlackPct)}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[13px] text-zinc-400 mb-2">Drum Life</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        consumables.drumLifePct < 10
                          ? "bg-red-500"
                          : consumables.drumLifePct < 20
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                      style={{ width: `${consumables.drumLifePct}%` }}
                    />
                  </div>
                  <span className="text-[13px] text-zinc-300 font-medium w-12">
                    {Math.round(consumables.drumLifePct)}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[13px] text-zinc-400 mb-2">Estimated Days Remaining</p>
                <p className={`text-lg font-semibold ${
                  consumables.estimatedDaysRemaining < 7 ? "text-red-400" : "text-zinc-200"
                }`}>
                  {consumables.estimatedDaysRemaining} days
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Prediction & Failures */}
        <div className="grid grid-cols-2 gap-4">
          {/* Maintenance Prediction */}
          {prediction && (
            <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
              <h3 className="text-sm font-semibold text-zinc-200 mb-4">Maintenance Prediction</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                  <span className="text-[13px] text-zinc-400">Failure Risk</span>
                  <span className={`text-[13px] font-medium ${
                    prediction.failureRiskScore > 0.7 ? "text-red-400" : prediction.failureRiskScore > 0.4 ? "text-amber-400" : "text-emerald-400"
                  }`}>
                    {(prediction.failureRiskScore * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                  <span className="text-[13px] text-zinc-400">SLA Breach Risk</span>
                  <span className={`text-[13px] font-medium ${
                    prediction.slaBreachProbability > 0.7 ? "text-red-400" : prediction.slaBreachProbability > 0.4 ? "text-amber-400" : "text-emerald-400"
                  }`}>
                    {(prediction.slaBreachProbability * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[13px] text-zinc-400">Recommended Action</span>
                  <span className="text-[13px] text-zinc-300 font-medium">{prediction.recommendedAction}</span>
                </div>
              </div>
            </div>
          )}

          {/* Recent Failures */}
          <div className="bg-[#18181b] border border-zinc-800/50 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-zinc-200 mb-4">Recent Failures</h3>
            {failures.length > 0 ? (
              <div className="space-y-2">
                {failures.slice(0, 3).map((failure) => (
                  <div key={failure.id} className="p-3 bg-zinc-800/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] text-zinc-300 font-medium">{failure.errorCode}</span>
                      <span className="text-[12px] text-zinc-500">
                        {format(new Date(failure.timestamp), "MMM dd, HH:mm")}
                      </span>
                    </div>
                    <p className="text-[12px] text-zinc-500">{failure.predictedRootCause}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-1.5 py-0.5 text-[10px] uppercase rounded ${
                        failure.severity === "high" ? "bg-red-500/10 text-red-400" :
                        failure.severity === "medium" ? "bg-amber-500/10 text-amber-400" :
                        "bg-blue-500/10 text-blue-400"
                      }`}>
                        {failure.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-zinc-500">No recent failures</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
