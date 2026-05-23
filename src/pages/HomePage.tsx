import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, formatMoney } from "../api/client";
import type { DashboardStats, DepartmentSpending } from "../types";

const CHART_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#0891b2",
  "#059669",
  "#d97706",
  "#dc2626",
  "#db2777",
];

function shortLabel(name: string, max = 14): string {
  return name.length > max ? `${name.slice(0, max)}…` : name;
}

export function HomePage() {
  const [health, setHealth] = useState<{
    status: string;
    database: string;
  } | null>(null);
  const [counts, setCounts] = useState({
    departments: 0,
    warehouses: 0,
    products: 0,
    receipts: 0,
  });
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [h, d, w, p, r, stats] = await Promise.all([
          api.health(),
          api.departments.list(),
          api.warehouses.list(),
          api.products.list(),
          api.receipts.list(),
          api.dashboard.departmentSpending(),
        ]);
        setHealth(h);
        setCounts({
          departments: d.length,
          warehouses: w.length,
          products: p.length,
          receipts: r.length,
        });
        setDashboard(stats);
      } catch (err) {
        setHealth({ status: "error", database: "disconnected" });
        setError(err instanceof Error ? err.message : "Không tải được dashboard");
      }
    })();
  }, []);

  const chartData = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.departments
      .filter((row) => Number(row.total_spent) > 0)
      .map((row) => ({
        name: shortLabel(row.department_name),
        fullName: row.department_name,
        amount: Number(row.total_spent),
        receipts: row.receipt_count,
      }));
  }, [dashboard]);

  const topDepartment = useMemo((): DepartmentSpending | null => {
    if (!dashboard?.departments.length) return null;
    const withSpending = dashboard.departments.filter(
      (d) => Number(d.total_spent) > 0,
    );
    return withSpending[0] ?? null;
  }, [dashboard]);

  return (
    <>
      <div className="page-header">
        <h2>Tổng quan</h2>
        {health && (
          <span
            className={`status-badge ${
              health.database === "connected" ? "status-ok" : "status-error"
            }`}
          >
            DB: {health.database === "connected" ? "Đã kết nối" : "Mất kết nối"}
          </span>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="dashboard-section">
        <h3 className="dashboard-title">Chi tiêu nhập kho theo phòng ban</h3>
        <p className="dashboard-desc">
          Tổng giá trị phiếu nhập kho được ghi nhận theo từng đơn vị / bộ phận
          (từ trường tổng tiền trên phiếu).
        </p>

        <div className="dashboard-kpis">
          <div className="kpi-card kpi-primary">
            <span className="kpi-label">Tổng chi toàn hệ thống</span>
            <strong className="kpi-value">
              {dashboard ? formatMoney(dashboard.grand_total) : "—"} đ
            </strong>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Số phiếu nhập</span>
            <strong className="kpi-value">
              {dashboard?.receipt_count ?? counts.receipts}
            </strong>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Phòng ban chi nhiều nhất</span>
            <strong className="kpi-value kpi-value-sm">
              {topDepartment ? topDepartment.department_name : "Chưa có dữ liệu"}
            </strong>
            {topDepartment && (
              <span className="kpi-sub">
                {formatMoney(topDepartment.total_spent)} đ ·{" "}
                {topDepartment.receipt_count} phiếu
              </span>
            )}
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="card dashboard-chart-card">
            <h4>Biểu đồ chi theo phòng ban</h4>
            {chartData.length === 0 ? (
              <div className="empty">
                Chưa có phiếu nhập để thống kê.{" "}
                <Link to="/receipts/new">Lập phiếu mới</Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    angle={-25}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    tickFormatter={(v: number) =>
                      v >= 1_000_000
                        ? `${(v / 1_000_000).toFixed(1)}M`
                        : v >= 1_000
                          ? `${(v / 1_000).toFixed(0)}K`
                          : String(v)
                    }
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      `${formatMoney(value)} đ`,
                      "Tổng chi",
                    ]}
                    labelFormatter={(_label, payload) => {
                      const item = payload?.[0]?.payload as
                        | { fullName?: string }
                        | undefined;
                      return item?.fullName ?? _label;
                    }}
                  />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card dashboard-table-card">
            <h4>Bảng chi tiết</h4>
            {!dashboard || dashboard.departments.length === 0 ? (
              <div className="empty">Chưa có dữ liệu</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Phòng ban / Đơn vị</th>
                      <th>Số phiếu</th>
                      <th>Tổng chi (đ)</th>
                      <th>Tỷ lệ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.departments.map((row) => {
                      const spent = Number(row.total_spent);
                      const grand = Number(dashboard.grand_total) || 1;
                      const pct = grand > 0 ? (spent / grand) * 100 : 0;
                      return (
                        <tr key={`${row.department_id}-${row.department_name}`}>
                          <td>{row.department_name}</td>
                          <td>{row.receipt_count}</td>
                          <td className="text-right">{formatMoney(spent)}</td>
                          <td>
                            <div className="spend-bar-wrap">
                              <div
                                className="spend-bar"
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                              <span>{pct.toFixed(1)}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      <h3 className="dashboard-title" style={{ marginTop: "1.5rem" }}>
        Danh mục hệ thống
      </h3>
      <div className="home-cards">
        <Link to="/departments" className="home-card">
          Đơn vị / Bộ phận
          <strong>{counts.departments}</strong>
        </Link>
        <Link to="/warehouses" className="home-card">
          Kho nhập
          <strong>{counts.warehouses}</strong>
        </Link>
        <Link to="/products" className="home-card">
          Vật tư
          <strong>{counts.products}</strong>
        </Link>
        <Link to="/receipts" className="home-card">
          Phiếu nhập kho
          <strong>{counts.receipts}</strong>
        </Link>
      </div>
    </>
  );
}
