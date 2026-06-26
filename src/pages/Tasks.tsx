import { useEffect, useState } from "react";
import { CheckSquare, Plus, Circle, CheckCircle2, Clock, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Task } from "../types/models";
import toast from "react-hot-toast";

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [form, setForm] = useState({ name: "", description: "", deadline: "", priority: "medium", category: "" });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setTasks(await select<Task>("SELECT * FROM tasks ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, created_at DESC"));
    } catch { /* */ }
  }

  async function save() {
    if (!form.name.trim()) { toast.error("Nome é obrigatório"); return; }
    await execute("INSERT INTO tasks (name, description, deadline, priority, category) VALUES (?,?,?,?,?)",
      [form.name, form.description, form.deadline || null, form.priority, form.category]);
    toast.success("Tarefa criada");
    setShowForm(false);
    setForm({ name: "", description: "", deadline: "", priority: "medium", category: "" });
    load();
  }

  async function toggle(task: Task) {
    const newStatus = task.status === "done" ? "pending" : "done";
    await execute("UPDATE tasks SET status = ?, updated_at = datetime('now') WHERE id = ?", [newStatus, task.id]);
    load();
  }

  async function remove(id: number) {
    await execute("DELETE FROM tasks WHERE id = ?", [id]);
    load();
  }

  const filtered = tasks.filter((t) => {
    if (filter === "pending") return t.status !== "done";
    if (filter === "done") return t.status === "done";
    return true;
  });

  const priorityColors: Record<string, string> = {
    urgent: "border-l-rose-500", high: "border-l-amber-500",
    medium: "border-l-brand-500", low: "border-l-gray-600",
  };

  const pendingCount = tasks.filter((t) => t.status !== "done").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <div>
      <PageHeader title="Tarefas" subtitle={`${pendingCount} pendentes • ${doneCount} concluídas`} icon={CheckSquare}
        action={<button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> Nova Tarefa</button>}
      />

      <div className="flex gap-2 mb-4">
        {([["all", "Todas"], ["pending", "Pendentes"], ["done", "Concluídas"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === key ? "bg-brand-600 text-white" : "bg-surface-900 text-gray-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((t) => (
          <div key={t.id} className={`flex items-center gap-3 bg-surface-900 border border-surface-800 border-l-4 ${priorityColors[t.priority]} rounded-lg p-3 hover:bg-surface-850 transition-colors`}>
            <button onClick={() => toggle(t)} className="shrink-0">
              {t.status === "done" ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5 text-gray-500 hover:text-brand-400" />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${t.status === "done" ? "text-gray-500 line-through" : "text-gray-200"}`}>{t.name}</p>
              {t.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{t.description}</p>}
            </div>
            {t.deadline && (
              <div className="flex items-center gap-1 text-xs text-gray-500 shrink-0">
                <Clock className="w-3 h-3" />
                {new Date(t.deadline).toLocaleDateString("pt-BR")}
              </div>
            )}
            {t.category && <span className="text-xs px-2 py-0.5 rounded bg-surface-800 text-gray-400 shrink-0">{t.category}</span>}
            <button onClick={() => remove(t.id)} className="p-1 text-gray-600 hover:text-rose-400 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-gray-500 text-center py-8">Nenhuma tarefa</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-md">
            <div className="p-5 border-b border-surface-800"><h2 className="text-lg font-bold text-white">Nova Tarefa</h2></div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nome *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Postar story, Separar pedido..."
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Descrição</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Prioridade</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Prazo</label>
                  <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Categoria</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex: Marketing, Entregas..."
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
