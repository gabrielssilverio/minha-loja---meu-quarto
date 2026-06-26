import { useEffect, useState } from "react";
import { Target, Plus, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Goal } from "../types/models";
import toast from "react-hot-toast";

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "revenue", target_value: "", deadline: "", notes: "" });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setGoals(await select<Goal>("SELECT * FROM goals ORDER BY status ASC, created_at DESC"));
    } catch { /* */ }
  }

  async function save() {
    if (!form.name || !form.target_value) { toast.error("Preencha nome e valor alvo"); return; }
    await execute("INSERT INTO goals (name, type, target_value, deadline, notes) VALUES (?,?,?,?,?)",
      [form.name, form.type, Number(form.target_value), form.deadline || null, form.notes]);
    toast.success("Meta criada");
    setShowForm(false);
    setForm({ name: "", type: "revenue", target_value: "", deadline: "", notes: "" });
    load();
  }

  async function remove(id: number) {
    await execute("DELETE FROM goals WHERE id = ?", [id]);
    load();
  }

  async function updateProgress(goal: Goal, value: number) {
    const status = value >= goal.target_value ? "completed" : "active";
    await execute("UPDATE goals SET current_value = ?, status = ? WHERE id = ?", [value, status, goal.id]);
    if (status === "completed") toast.success("Meta batida!");
    load();
  }

  const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  return (
    <div>
      <PageHeader title="Metas" subtitle="Acompanhe seu progresso" icon={Target}
        action={<button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> Nova Meta</button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((g) => {
          const progress = g.target_value > 0 ? Math.min(100, (g.current_value / g.target_value) * 100) : 0;
          return (
            <div key={g.id} className="bg-surface-900 border border-surface-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">{g.name}</h3>
                  {g.deadline && <p className="text-xs text-gray-500 mt-0.5">Prazo: {new Date(g.deadline).toLocaleDateString("pt-BR")}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {g.status === "completed" && <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400">Batida!</span>}
                  <button onClick={() => remove(g.id)} className="p-1 text-gray-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">{g.type === "revenue" ? formatCurrency(g.current_value) : g.current_value}</span>
                  <span className="text-gray-400">{g.type === "revenue" ? formatCurrency(g.target_value) : g.target_value}</span>
                </div>
                <div className="w-full bg-surface-800 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all ${progress >= 100 ? "bg-emerald-500" : "bg-brand-500"}`}
                    style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">{progress.toFixed(0)}%</p>
              </div>
              {g.status === "active" && (
                <div className="flex gap-2 mt-3">
                  <input type="number" placeholder="Atualizar valor" className="flex-1 px-2 py-1 bg-surface-950 border border-surface-800 rounded text-xs text-gray-200 focus:outline-none focus:border-brand-500"
                    onKeyDown={(e) => { if (e.key === "Enter") updateProgress(g, Number((e.target as HTMLInputElement).value)); }} />
                </div>
              )}
            </div>
          );
        })}
        {goals.length === 0 && <p className="text-sm text-gray-500 col-span-2 text-center py-8">Crie sua primeira meta</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-surface-800"><h2 className="text-lg font-bold text-white">Nova Meta</h2></div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nome da meta *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Faturar R$5.000 no mês"
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tipo</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="revenue">Faturamento</option>
                    <option value="sales">Vendas</option>
                    <option value="profit">Lucro</option>
                    <option value="other">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Valor alvo *</label>
                  <input type="number" value={form.target_value} onChange={(e) => setForm({ ...form, target_value: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Prazo</label>
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancelar</button>
              <button onClick={save} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium">Criar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
