import { useEffect, useState } from "react";
import { ShoppingCart, Plus, Search, Eye } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Sale, Product, Client, Channel } from "../types/models";
import toast from "react-hot-toast";

export default function Sales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    product_id: "", quantity: "1", discount: "0",
    payment_method: "pix", channel_id: "", client_id: "",
    status: "paid", notes: "",
  });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const s = await select<Sale>(
        `SELECT s.*, COALESCE(cl.name, 'Avulso') as client_name, ch.name as channel_name
         FROM sales s LEFT JOIN clients cl ON cl.id = s.client_id
         LEFT JOIN channels ch ON ch.id = s.channel_id
         ORDER BY s.sale_date DESC`
      );
      setSales(s);
      setProducts(await select<Product>("SELECT * FROM products WHERE status = 'available' AND stock_quantity > 0 ORDER BY name"));
      setClients(await select<Client>("SELECT * FROM clients ORDER BY name"));
      setChannels(await select<Channel>("SELECT * FROM channels ORDER BY name"));
    } catch { /* */ }
  }

  async function save() {
    if (!form.product_id) { toast.error("Selecione um produto"); return; }

    const product = products.find((p) => p.id === Number(form.product_id));
    if (!product) return;

    const qty = Number(form.quantity) || 1;
    const discount = Number(form.discount) || 0;
    const totalOriginal = product.sale_price * qty;
    const totalFinal = totalOriginal - discount;

    if (qty > product.stock_quantity) {
      toast.error(`Estoque insuficiente (disponível: ${product.stock_quantity})`);
      return;
    }

    // Create sale
    const result = await execute(
      `INSERT INTO sales (client_id, channel_id, total_original, discount, total_final, payment_method, status, notes)
       VALUES (?,?,?,?,?,?,?,?)`,
      [form.client_id ? Number(form.client_id) : null, form.channel_id ? Number(form.channel_id) : null,
        totalOriginal, discount, totalFinal, form.payment_method, form.status, form.notes]
    );

    const saleId = result.lastInsertId;

    // Add sale item
    await execute(
      "INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?,?,?,?,?)",
      [saleId, product.id, qty, product.sale_price, totalOriginal]
    );

    // Decrease stock
    const newStock = product.stock_quantity - qty;
    await execute("UPDATE products SET stock_quantity = ?, updated_at = datetime('now') WHERE id = ?", [newStock, product.id]);

    // Stock movement
    await execute(
      "INSERT INTO stock_movements (product_id, type, quantity, previous_stock, new_stock, reason, sale_id) VALUES (?,?,?,?,?,?,?)",
      [product.id, "sale", qty, product.stock_quantity, newStock, "Venda registrada", saleId]
    );

    // Finance entry
    await execute(
      "INSERT INTO finances (type, category, amount, description, payment_method, sale_id) VALUES (?,?,?,?,?,?)",
      ["income", "Venda", totalFinal, `Venda #${saleId} - ${product.name}`, form.payment_method, saleId]
    );

    toast.success("Venda registrada!");
    setShowForm(false);
    setForm({ product_id: "", quantity: "1", discount: "0", payment_method: "pix", channel_id: "", client_id: "", status: "paid", notes: "" });
    load();
  }

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const paymentLabels: Record<string, string> = {
    pix: "Pix", cash: "Dinheiro", credit_card: "Crédito",
    debit_card: "Débito", boleto: "Boleto", other: "Outro",
  };

  const statusLabels: Record<string, string> = {
    paid: "Pago", pending: "Pendente", cancelled: "Cancelado",
    delivered: "Entregue", separating: "Separando", reserved: "Reservado",
  };

  const statusColors: Record<string, string> = {
    paid: "bg-emerald-500/20 text-emerald-400",
    pending: "bg-amber-500/20 text-amber-400",
    cancelled: "bg-rose-500/20 text-rose-400",
    delivered: "bg-blue-500/20 text-blue-400",
    separating: "bg-purple-500/20 text-purple-400",
    reserved: "bg-cyan-500/20 text-cyan-400",
  };

  const selectedProduct = products.find((p) => p.id === Number(form.product_id));
  const previewTotal = selectedProduct
    ? selectedProduct.sale_price * (Number(form.quantity) || 1) - (Number(form.discount) || 0) : 0;

  return (
    <div>
      <PageHeader title="Vendas" subtitle={`${sales.length} vendas registradas`} icon={ShoppingCart}
        action={
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" /> Nova Venda
          </button>
        }
      />

      {/* Sales table */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-800">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">#</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Cliente</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Canal</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Total</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Pagamento</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Data</th>
            </tr>
          </thead>
          <tbody>
            {sales.length > 0 ? sales.map((s) => (
              <tr key={s.id} className="border-b border-surface-800/50 hover:bg-surface-850 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-500">#{s.id}</td>
                <td className="px-4 py-3 text-sm text-gray-200">{s.client_name}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{s.channel_name || "-"}</td>
                <td className="px-4 py-3 text-sm text-emerald-400 font-medium text-right">{formatCurrency(s.total_final)}</td>
                <td className="px-4 py-3 text-sm text-gray-400 text-center">{paymentLabels[s.payment_method]}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[s.status]}`}>{statusLabels[s.status]}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 text-center">{new Date(s.sale_date).toLocaleDateString("pt-BR")}</td>
              </tr>
            )) : (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500 text-sm">Nenhuma venda registrada</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* New Sale Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-lg">
            <div className="p-5 border-b border-surface-800">
              <h2 className="text-lg font-bold text-white">Nova Venda</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Produto *</label>
                <select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                  <option value="">Selecione</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.sale_price)} ({p.stock_quantity} un.)</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Quantidade</label>
                  <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Desconto (R$)</label>
                  <input type="number" step="0.01" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
              </div>
              {selectedProduct && (
                <div className="px-3 py-2 bg-brand-600/10 border border-brand-600/20 rounded-lg">
                  <span className="text-sm text-brand-400 font-medium">Total: {formatCurrency(previewTotal)}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Pagamento</label>
                  <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="pix">Pix</option>
                    <option value="cash">Dinheiro</option>
                    <option value="credit_card">Crédito</option>
                    <option value="debit_card">Débito</option>
                    <option value="boleto">Boleto</option>
                    <option value="other">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Canal</label>
                  <select value={form.channel_id} onChange={(e) => setForm({ ...form, channel_id: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="">Selecione</option>
                    {channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Cliente</label>
                <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                  <option value="">Avulso</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Observações</label>
                <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancelar</button>
              <button onClick={save} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">Registrar Venda</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
