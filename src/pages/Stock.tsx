import { useEffect, useState } from "react";
import { Warehouse, AlertTriangle, TrendingDown, TrendingUp, Package } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Product, StockMovement } from "../types/models";
import toast from "react-hot-toast";

export default function Stock() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [filter, setFilter] = useState<"all" | "low" | "zero" | "ok">("all");
  const [showMovement, setShowMovement] = useState<Product | null>(null);
  const [movType, setMovType] = useState<"entry" | "exit" | "adjustment" | "loss">("entry");
  const [movQty, setMovQty] = useState("");
  const [movReason, setMovReason] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const prods = await select<Product>("SELECT * FROM products WHERE status != 'archived' ORDER BY stock_quantity ASC");
      setProducts(prods);
      const movs = await select<StockMovement>(
        `SELECT sm.*, p.name as product_name FROM stock_movements sm
         JOIN products p ON p.id = sm.product_id ORDER BY sm.created_at DESC LIMIT 20`
      );
      setMovements(movs);
    } catch { /* */ }
  }

  async function saveMovement() {
    if (!showMovement || !movQty) return;
    const qty = Number(movQty);
    if (qty <= 0) { toast.error("Quantidade inválida"); return; }

    const prev = showMovement.stock_quantity;
    let newStock = prev;
    if (movType === "entry") newStock = prev + qty;
    else if (movType === "exit" || movType === "loss") newStock = Math.max(0, prev - qty);
    else newStock = qty; // adjustment = set exact

    await execute(
      "INSERT INTO stock_movements (product_id, type, quantity, previous_stock, new_stock, reason) VALUES (?,?,?,?,?,?)",
      [showMovement.id, movType, qty, prev, newStock, movReason]
    );
    await execute("UPDATE products SET stock_quantity = ?, updated_at = datetime('now') WHERE id = ?",
      [newStock, showMovement.id]);

    toast.success("Estoque atualizado");
    setShowMovement(null);
    setMovQty("");
    setMovReason("");
    load();
  }

  const filtered = products.filter((p) => {
    if (filter === "low") return p.stock_quantity > 0 && p.stock_quantity <= p.min_stock;
    if (filter === "zero") return p.stock_quantity === 0;
    if (filter === "ok") return p.stock_quantity > p.min_stock;
    return true;
  });

  const totalProducts = products.length;
  const lowStock = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock).length;
  const zeroStock = products.filter((p) => p.stock_quantity === 0).length;

  const typeLabels: Record<string, string> = {
    entry: "Entrada", exit: "Saída", adjustment: "Ajuste",
    reserve: "Reserva", loss: "Perda", sale: "Venda", correction: "Correção",
  };

  return (
    <div>
      <PageHeader title="Estoque" subtitle={`${totalProducts} produtos • ${lowStock} baixo • ${zeroStock} zerado`} icon={Warehouse} />

      {/* Alerts */}
      {(lowStock > 0 || zeroStock > 0) && (
        <div className="flex gap-3 mb-4">
          {zeroStock > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-rose-500/10 border border-rose-500/20 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span className="text-sm text-rose-400">{zeroStock} produto(s) sem estoque</span>
            </div>
          )}
          {lowStock > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <TrendingDown className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-amber-400">{lowStock} produto(s) com estoque baixo</span>
            </div>
          )}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {([["all", "Todos"], ["low", "Baixo"], ["zero", "Zerado"], ["ok", "OK"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === key ? "bg-brand-600 text-white" : "bg-surface-900 text-gray-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Stock table */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden mb-6">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-800">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Produto</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Disponível</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Mínimo</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Ação</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-surface-800/50 hover:bg-surface-850 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-200">{p.name}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-sm font-bold ${p.stock_quantity === 0 ? "text-rose-400" : p.stock_quantity <= p.min_stock ? "text-amber-400" : "text-emerald-400"}`}>
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-sm text-gray-500">{p.min_stock}</td>
                <td className="px-4 py-3 text-center">
                  {p.stock_quantity === 0 ? (
                    <span className="text-xs px-2 py-1 rounded-full bg-rose-500/20 text-rose-400">Zerado</span>
                  ) : p.stock_quantity <= p.min_stock ? (
                    <span className="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-400">Baixo</span>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400">OK</span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => { setShowMovement(p); setMovType("entry"); }}
                    className="px-3 py-1 bg-brand-600/20 text-brand-400 rounded text-xs hover:bg-brand-600/30 transition-colors">
                    Movimentar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent movements */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Últimas Movimentações</h3>
        <div className="space-y-2">
          {movements.length > 0 ? movements.map((m) => (
            <div key={m.id} className="flex items-center justify-between py-2 border-b border-surface-800/50 last:border-0">
              <div className="flex items-center gap-3">
                {m.type === "entry" ? <TrendingUp className="w-4 h-4 text-emerald-400" /> :
                  <TrendingDown className="w-4 h-4 text-rose-400" />}
                <div>
                  <p className="text-sm text-gray-200">{m.product_name}</p>
                  <p className="text-xs text-gray-500">{typeLabels[m.type]} • {m.reason || "-"}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-200">{m.previous_stock} → {m.new_stock}</p>
                <p className="text-xs text-gray-500">{new Date(m.created_at).toLocaleDateString("pt-BR")}</p>
              </div>
            </div>
          )) : (
            <p className="text-sm text-gray-500 text-center py-4">Nenhuma movimentação</p>
          )}
        </div>
      </div>

      {/* Movement Modal */}
      {showMovement && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-surface-800">
              <h2 className="text-lg font-bold text-white">Movimentar Estoque</h2>
              <p className="text-sm text-gray-400">{showMovement.name} — Atual: {showMovement.stock_quantity} un.</p>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Tipo</label>
                <select value={movType} onChange={(e) => setMovType(e.target.value as typeof movType)}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                  <option value="entry">Entrada</option>
                  <option value="exit">Saída</option>
                  <option value="adjustment">Ajuste (definir quantidade)</option>
                  <option value="loss">Perda/Dano</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Quantidade</label>
                <input type="number" value={movQty} onChange={(e) => setMovQty(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Motivo</label>
                <input value={movReason} onChange={(e) => setMovReason(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowMovement(null)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancelar</button>
              <button onClick={saveMovement} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
