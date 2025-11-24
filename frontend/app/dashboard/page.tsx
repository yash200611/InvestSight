"use client";

import { useState, useEffect } from "react";
import { listDeals } from "../../lib/api";
import { TrendingUp, DollarSign, FileText, Activity, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function DashboardPage() {
  const [deals, setDeals] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDeals: 0,
    totalValue: 0,
    activeDeals: 0,
    closedDeals: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const dealsData = await listDeals();
      setDeals(dealsData);

      // Calculate stats
      const allDeals = Object.values(dealsData).flat() as any[];
      const totalValue = allDeals.reduce((sum: number, d: any) => sum + (d.deal_value || 0), 0);
      const activeDeals = allDeals.filter((d: any) => d.stage !== "Closed").length;
      const closedDeals = allDeals.filter((d: any) => d.stage === "Closed").length;

      setStats({
        totalDeals: allDeals.length,
        totalValue,
        activeDeals,
        closedDeals,
      });
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setLoading(false);
    }
  }

  const quickActions = [
    { label: "Run Comps", href: "/comps", icon: TrendingUp, color: "#3B82F6" },
    { label: "Value Company", href: "/valuation", icon: DollarSign, color: "#10B981" },
    { label: "Create Deal", href: "/deals", icon: FileText, color: "#F59E0B" },
    { label: "Generate Deck", href: "/pitch", icon: Activity, color: "#8B5CF6" },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 14, color: "#6B7280" }}>
          Welcome back. Here's what's happening with your deals today.
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "1.5rem",
        marginBottom: "2rem",
      }}>
        <StatCard
          title="Total Deals"
          value={stats.totalDeals}
          icon={<FileText size={24} />}
          trend="+12%"
          trendUp={true}
          loading={loading}
        />
        <StatCard
          title="Total Value"
          value={`$${(stats.totalValue / 1_000_000).toFixed(1)}M`}
          icon={<DollarSign size={24} />}
          trend="+8%"
          trendUp={true}
          loading={loading}
        />
        <StatCard
          title="Active Deals"
          value={stats.activeDeals}
          icon={<Activity size={24} />}
          trend="+3"
          trendUp={true}
          loading={loading}
        />
        <StatCard
          title="Closed Deals"
          value={stats.closedDeals}
          icon={<TrendingUp size={24} />}
          trend="+2"
          trendUp={true}
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: "#111827", marginBottom: "1rem" }}>
          Quick Actions
        </h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}>
          {quickActions.map((action) => (
            <a
              key={action.label}
              href={action.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "1.25rem",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: 12,
                textDecoration: "none",
                color: "#111827",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = action.color;
                e.currentTarget.style.boxShadow = `0 4px 6px -1px ${action.color}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E5E7EB";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: `${action.color}15`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: action.color,
              }}>
                <action.icon />
              </div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{action.label}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: "#111827", marginBottom: "1rem" }}>
          Deal Pipeline Overview
        </h2>
        <div style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: 12,
          padding: "1.5rem",
        }}>
          {loading ? (
            <div style={{ color: "#6B7280", textAlign: "center", padding: "2rem" }}>
              Loading deals...
            </div>
          ) : deals && Object.keys(deals).length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {Object.entries(deals).map(([stage, stageDeals]: [string, any]) => (
                <div key={stage} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.75rem 0",
                  borderBottom: "1px solid #F3F4F6",
                }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "#374151" }}>
                    {stage}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
                    {stageDeals.length} {stageDeals.length === 1 ? "deal" : "deals"}
                  </div>
                </div>
              ))}
              <a
                href="/deals"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginTop: "0.5rem",
                  color: "#C9A86A",
                  fontSize: 14,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                View all deals <ArrowUpRight size={16} />
              </a>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "2rem", color: "#6B7280" }}>
              <FileText size={48} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
              <p style={{ marginBottom: "0.5rem", fontSize: 14 }}>No deals yet</p>
              <a
                href="/deals"
                style={{
                  display: "inline-block",
                  marginTop: "1rem",
                  padding: "0.5rem 1rem",
                  backgroundColor: "#C9A86A",
                  color: "#FFFFFF",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Create your first deal
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean;
  loading: boolean;
}) {
  return (
    <div style={{
      backgroundColor: "#FFFFFF",
      border: "1px solid #E5E7EB",
      borderRadius: 12,
      padding: "1.5rem",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
        <div style={{ fontSize: 13, color: "#6B7280", fontWeight: 500 }}>{title}</div>
        <div style={{ color: "#9CA3AF" }}>{icon}</div>
      </div>
      {loading ? (
        <div style={{ fontSize: 28, fontWeight: 700, color: "#E5E7EB" }}>—</div>
      ) : (
        <>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginBottom: "0.5rem" }}>
            {value}
          </div>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            fontSize: 12,
            fontWeight: 600,
            color: trendUp ? "#10B981" : "#EF4444",
          }}>
            {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {trend} from last month
          </div>
        </>
      )}
    </div>
  );
}
