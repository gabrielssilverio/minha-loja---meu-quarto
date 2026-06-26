import { useEffect, useState } from "react";
import { DollarSign, Plus, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import PageHeader from "../components/ui/PageHeader";
import StatCard from "../components/ui/StatCard";
import { select, execute } from "../services/database";
import type { Finance } from "../types/models";
import toast from "react-hot-toast";

export default function Finances() {
  const [finances, setFinances] = useState<Finance[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "expense" as "income" | "expense", category: "", amount: "", description: "", payment_method: "pix" });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const monthStart = new Date().toISOString().slice(0, 7) + "-01";
      const fin = await select<Finance>("SELECT * FROM finances WHERE finance_date >= ? ORDER BY finance_date DESC", [monthStart]);
      setFinances(fin);
      const [inc] = await select<{ total: number }>("SELECT COALESCE(SUM(amount), 0) as total FROM finances WHERE type = 'income' AND finance_date >= ?", [monthStart]);
      const [exp] = await select<{ total: number }>("SELECT COALESCE(SUM(amount), 0) as total FROM finances WHERE type = 'expense' AND finance_date >= ?", [monthStart]);
      setTotalIncome(inc.total);
      setTotalExpense(exp.total);
    } catch { /* */ }
  }

  async function save() {
    if (!form.category || !form.amount) { toast.error("Preencha categoria e valor"); return; }
    await execute("INSERT INTO finances (type, category, amount, description, payment_method) VALUES (?,?,?,?,?)",
      [form.type, form.category, Number(form.amount), form.description, form.payment_method]);
    toast.success("Lançamento salvo");
    setShowForm(false);
    setForm({ type: "expense", category: "", amount: "", description: "", payment_method: "pix" });
    load();
  }

  const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  return (
    <div>
      <PageHeader title="Finanças" subtitle="Controle financeiro do mês" icon={DollarSign}
        action={<button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors"><Plus className="w-4 h-4" /> Novo Lançamento</button>}
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard title="Entradas" value={formatCurrency(totalIncome)} icon={TrendingUp} color="green" />
        <StatCard title="Saídas" value={formatCurrency(totalExpense)} icon={TrendingDown} color="red" />
        <StatCard title="Saldo" value={formatCurrency(totalIncome - totalExpense)} icon={Wallet} color={totalIncome - totalExpense >= 0 ? "green" : "red"} />
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-800">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Tipo</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Categoria</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Descrição</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Valor</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Data</th>
            </tr>
          </thead>
          <tbody>
            {finances.length > 0 ? finances.map((f) => (
              <tr key={f.id} className="border-b border-surface-800/50 hover:bg-surface-850 transition-colors">
                <td className="px-4 py-3">
                  {f.type === "income" ? <TrendingUp className="w-4 h-4 text-emerald-400" /> : <TrendingDown className="w-4 h-4 text-rose-400" />}
                </td>
                <td className="px-4 py-3 text-sm text-gray-200">{f.category}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{f.description || "-"}</td>
                <td className={`px-4 py-3 text-sm font-medium text-right ${f.type === "income" ? "text-emerald-400" : "text-rose-400"}`}>
                  {f.type === "income" ? "+" : "-"}{formatCurrency(f.amount)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 text-center">{new Date(f.finance_date).toLocaleDateString("pt-BR")}</td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-500 text-sm">Nenhum lançamento no mês</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-surface-800">
              <h2 className="text-lg font-bold text-white">Novo Lançamento</h2>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-2">
                <button onClick={() => setForm({ ...form, type: "expense" })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${form.type === "expense" ? "bg-rose-600 text-white" : "bg-surface-800 text-gray-400"}`}>Saída</button>
                <button onClick={() => setForm({ ...form, type: "income" })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${form.type === "income" ? "bg-emerald-600 text-white" : "bg-surface-800 text-gray-400"}`}>Entrada</button>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Categoria *</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex: Frete, Embalagem, Anúncio..."
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Valor *</label>
                <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Descrição</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancelar</button>
              <button onClick={save} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
