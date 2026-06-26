import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Target,
  Package,
  AlertTriangle,
  CheckSquare,
  Gamepad2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import PageHeader from "../components/ui/PageHeader";
import StatCard from "../components/ui/StatCard";
import { select } from "../services/database";

interface DashboardData {
  revenue_today: number;
  revenue_month: number;
  total_cost_month: number;
  sales_count: number;
  avg_ticket: number;
  low_stock: number;
  pending_tasks: number;
  active_goals: number;
}

const COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#ec4899", "#f43f5e", "#f97316"];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardData>({
    revenue_today: 0,
    revenue_month: 0,
    total_cost_month: 0,
    sales_count: 0,
    avg_ticket: 0,
    low_stock: 0,
    pending_tasks: 0,
    active_goals: 0,
  });
  const [topProducts, setTopProducts] = useState<{ name: string; total: number }[]>([]);
  const [salesByChannel, setSalesByChannel] = useState<{ name: string; value: number }[]>([]);
  const [recentSales, setRecentSales] = useState<{ id: number; client_name: string; total_final: number; sale_date: string }[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<{ name: string; stock_quantity: number; min_stock: number }[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const today = new Date().toISOString().split("T")[0];
      const monthStart = today.slice(0, 7) + "-01";

      // Revenue today
      const [revToday] = await select<{ total: number }>(
        "SELECT COALESCE(SUM(total_final), 0) as total FROM sales WHERE sale_date >= ? AND status != 'cancelled'",
        [today]
      );

      // Revenue month
      const [revMonth] = await select<{ total: number }>(
        "SELECT COALESCE(SUM(total_final), 0) as total FROM sales WHERE sale_date >= ? AND status != 'cancelled'",
        [monthStart]
      );

      // Cost month (from sale items)
      const [costMonth] = await select<{ total: number }>(
        `SELECT COALESCE(SUM(p.cost_price * si.quantity), 0) as total
         FROM sale_items si
         JOIN products p ON p.id = si.product_id
         JOIN sales s ON s.id = si.sale_id
         WHERE s.sale_date >= ? AND s.status != 'cancelled'`,
        [monthStart]
      );

      // Sales count month
      const [salesCount] = await select<{ count: number }>(
        "SELECT COUNT(*) as count FROM sales WHERE sale_date >= ? AND status != 'cancelled'",
        [monthStart]
      );

      // Low stock
      const [lowStock] = await select<{ count: number }>(
        "SELECT COUNT(*) as count FROM products WHERE stock_quantity <= min_stock AND status = 'available'"
      );

      // Pending tasks
      const [pendingTasks] = await select<{ count: number }>(
        "SELECT COUNT(*) as count FROM tasks WHERE status IN ('pending', 'in_progress')"
      );

      // Active goals
      const [activeGoals] = await select<{ count: number }>(
        "SELECT COUNT(*) as count FROM goals WHERE status = 'active'"
      );

      const avgTicket = salesCount.count > 0 ? revMonth.total / salesCount.count : 0;

      setStats({
        revenue_today: revToday.total,
        revenue_month: revMonth.total,
        total_cost_month: costMonth.total,
        sales_count: salesCount.count,
        avg_ticket: avgTicket,
        low_stock: lowStock.count,
        pending_tasks: pendingTasks.count,
        active_goals: activeGoals.count,
      });

      // Top products
      const top = await select<{ name: string; total: number }>(
        `SELECT p.name, COALESCE(SUM(si.quantity), 0) as total
         FROM sale_items si
         JOIN products p ON p.id = si.product_id
         JOIN sales s ON s.id = si.sale_id
         WHERE s.sale_date >= ? AND s.status != 'cancelled'
         GROUP BY p.id ORDER BY total DESC LIMIT 5`,
        [monthStart]
      );
      setTopProducts(top);

      // Sales by channel
      const channels = await select<{ name: string; value: number }>(
        `SELECT c.name, COALESCE(SUM(s.total_final), 0) as value
         FROM sales s
         JOIN channels c ON c.id = s.channel_id
         WHERE s.sale_date >= ? AND s.status != 'cancelled'
         GROUP BY c.id ORDER BY value DESC LIMIT 6`,
        [monthStart]
      );
      setSalesByChannel(channels);

      // Recent sales
      const recent = await select<{ id: number; client_name: string; total_final: number; sale_date: string }>(
        `SELECT s.id, COALESCE(cl.name, 'Cliente avulso') as client_name, s.total_final, s.sale_date
         FROM sales s
         LEFT JOIN clients cl ON cl.id = s.client_id
         WHERE s.status != 'cancelled'
         ORDER BY s.sale_date DESC LIMIT 5`
      );
      setRecentSales(recent);

      // Low stock products
      const lowStockProds = await select<{ name: string; stock_quantity: number; min_stock: number }>(
        "SELECT name, stock_quantity, min_stock FROM products WHERE stock_quantity <= min_stock AND status = 'available' ORDER BY stock_quantity ASC LIMIT 5"
      );
      setLowStockProducts(lowStockProds);
    } catch {
      // DB not ready yet — show empty dashboard
    }
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral da sua loja"
        icon={LayoutDashboard}
        action={
          <button
            onClick={() => navigate("/my-room")}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Gamepad2 className="w-4 h-4" />
            Meu Quarto
          </button>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Faturamento Hoje" value={formatCurrency(stats.revenue_today)} icon={DollarSign} color="green" />
        <StatCard title="Faturamento do Mês" value={formatCurrency(stats.revenue_month)} icon={TrendingUp} color="brand" />
        <StatCard
          title="Lucro Estimado"
          value={formatCurrency(stats.revenue_month - stats.total_cost_month)}
          icon={DollarSign}
          color="purple"
        />
        <StatCard title="Vendas no Mês" value={String(stats.sales_count)} icon={ShoppingCart} color="blue" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Ticket Médio" value={formatCurrency(stats.avg_ticket)} icon={TrendingUp} color="brand" />
        <StatCard title="Metas Ativas" value={String(stats.active_goals)} icon={Target} color="yellow" />
        <StatCard title="Estoque Baixo" value={String(stats.low_stock)} icon={AlertTriangle} color="red" />
        <StatCard title="Tarefas Pendentes" value={String(stats.pending_tasks)} icon={CheckSquare} color="blue" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Products */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Produtos Mais Vendidos</h3>
          {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topProducts}>
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#fff" }}
                />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
              <Package className="w-8 h-8 mr-2 opacity-30" />
              Registre vendas para ver os dados
            </div>
          )}
        </div>

        {/* Sales by Channel */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Vendas por Canal</h3>
          {salesByChannel.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={salesByChannel} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                    {salesByChannel.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#fff" }}
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {salesByChannel.map((ch, i) => (
                  <div key={ch.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-gray-300">{ch.name}</span>
                    </div>
                    <span className="text-gray-400">{formatCurrency(ch.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
              Registre vendas para ver os dados
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Vendas Recentes</h3>
          {recentSales.length > 0 ? (
            <div className="space-y-3">
              {recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                  <div>
                    <p className="text-sm text-gray-200">{sale.client_name}</p>
                    <p className="text-xs text-gray-500">{new Date(sale.sale_date).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <span className="text-sm font-medium text-emerald-400">{formatCurrency(sale.total_final)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-8 text-center">Nenhuma venda registrada</p>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Alertas de Estoque</h3>
          {lowStockProducts.length > 0 ? (
            <div className="space-y-3">
              {lowStockProducts.map((prod) => (
                <div key={prod.name} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-sm text-gray-200">{prod.name}</span>
                  </div>
                  <span className={`text-sm font-medium ${prod.stock_quantity === 0 ? "text-rose-400" : "text-amber-400"}`}>
                    {prod.stock_quantity} un.
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-8 text-center">Estoque ok</p>
          )}
        </div>
      </div>
    </div>
  );
}
