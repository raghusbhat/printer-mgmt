import { Link } from "react-router-dom";
import { ArrowRight, TrendingDown, Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getFleetMetrics, getMaintenanceImpactMetrics } from "@/data/api";

export function LandingPage() {
  const fleetMetrics = getFleetMetrics();
  const impactMetrics = getMaintenanceImpactMetrics();

  return (
    <div className="min-h-screen flex items-center justify-center p-12 bg-gradient-to-br from-stone-50 via-stone-50 to-amber-50/30">
      <div className="max-w-5xl w-full">
        {/* Value Proposition */}
        <div className="text-center mb-20">
          <h1 className="text-5xl font-semibold text-stone-900 mb-6 leading-tight">
            Eliminate printer downtime<br />before it happens
          </h1>
          <p className="text-lg text-stone-600 max-w-3xl mx-auto leading-relaxed">
            Pattern-based intelligence that predicts failures, optimizes consumables, and reduces
            operational costs across your entire print infrastructure.
          </p>
        </div>

        {/* Problems */}
        <div className="grid grid-cols-3 gap-6 mb-16">
          <div className="bg-card rounded-lg p-6">
            <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-base font-semibold text-stone-900 mb-2">Reactive maintenance</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Unexpected failures disrupt operations and strain IT resources with emergency
              responses.
            </p>
          </div>

          <div className="bg-card rounded-lg p-6">
            <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
              <TrendingDown className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-base font-semibold text-stone-900 mb-2">Consumable waste</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Over-ordering or stockouts create cost inefficiency and workflow interruptions.
            </p>
          </div>

          <div className="bg-card rounded-lg p-6">
            <div className="w-11 h-11 rounded-lg bg-purple-50 flex items-center justify-center mb-4">
              <Shield className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-base font-semibold text-stone-900 mb-2">Fleet visibility gaps</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Distributed devices operate as isolated units without unified health monitoring.
            </p>
          </div>
        </div>

        {/* Outcome Metrics */}
        <div className="bg-card rounded-lg p-10 mb-12 border border-stone-200">
          <div className="grid grid-cols-3 gap-12">
            <div className="text-center">
              <p className="text-4xl font-semibold text-blue-600 mb-2">
                {impactMetrics.failuresPrevented}
              </p>
              <p className="text-sm font-medium text-stone-900">Failures prevented</p>
              <p className="text-xs text-stone-500 mt-1">Based on current predictions</p>
            </div>

            <div className="text-center border-x border-stone-200">
              <p className="text-4xl font-semibold text-emerald-600 mb-2">
                {impactMetrics.downtimeSavedHours}h
              </p>
              <p className="text-sm font-medium text-stone-900">Downtime avoided</p>
              <p className="text-xs text-stone-500 mt-1">Estimated operational hours</p>
            </div>

            <div className="text-center">
              <p className="text-4xl font-semibold text-purple-600 mb-2">
                ₹{(impactMetrics.costSavingsUSD * 83 / 1000).toFixed(0)}K
              </p>
              <p className="text-sm font-medium text-stone-900">Cost savings</p>
              <p className="text-xs text-stone-500 mt-1">
                Maintenance and replacement reduction
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link to="/fleet">
            <Button size="lg" className="gap-2 px-6 py-5 text-base">
              View Fleet Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <p className="text-sm text-stone-500 mt-6 font-medium">
            Monitoring {fleetMetrics.totalPrinters} printers across 3 regions in India
          </p>
        </div>
      </div>
    </div>
  );
}
