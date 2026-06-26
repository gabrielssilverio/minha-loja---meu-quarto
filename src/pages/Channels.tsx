import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select } from "../services/database";
import type { Channel } from "../types/models";

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const chs = await select<Channel>(
        `SELECT ch.*, COALESCE(cnt.total_sales, 0) as total_sales, COALESCE(cnt.total_revenue, 0) as total_revenue
         FROM channels ch
         LEFT JOIN (SELECT channel_id, COUNT(*) as total_sales, SUM(total_final) as total_revenue FROM sales WHERE status != 'cancelled' GROUP BY channel_id) cnt
         ON cnt.channel_id = ch.id ORDER BY cnt.total_revenue DESC`
      );
      setChannels(chs);
    } catch { /* */ }
  }

  const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  return (
    <div>
      <PageHeader title="Canais de Venda" subtitle="Performance por canal" icon={Share2} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((ch) => (
          <div key={ch.id} className="bg-surface-900 border border-surface-800 rounded-xl p-5 hover:border-surface-700 transition-colors">
            <h3 className="text-sm font-semibold text-white mb-3">{ch.name}</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Vendas</span>
                <span className="text-sm font-medium text-gray-200">{ch.total_sales || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-gray-400">Faturamento</span>
                <span className="text-sm font-medium text-emerald-400">{formatCurrency(ch.total_revenue || 0)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
