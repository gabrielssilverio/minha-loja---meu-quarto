import { useEffect, useState } from "react";
import { Users, Plus, Search, Edit2, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Client } from "../types/models";
import toast from "react-hot-toast";

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState({
    name: "", phone: "", whatsapp: "", instagram: "",
    email: "", city: "", address: "", preferences: "",
    notes: "", status: "new",
  });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const cls = await select<Client>(
        `SELECT c.*, COALESCE(SUM(s.total_final), 0) as total_spent,
         MAX(s.sale_date) as last_purchase, COUNT(s.id) as purchase_count
         FROM clients c LEFT JOIN sales s ON s.client_id = c.id AND s.status != 'cancelled'
         GROUP BY c.id ORDER BY c.created_at DESC`
      );
      setClients(cls);
    } catch { /* */ }
  }

  function openNew() {
    setEditing(null);
    setForm({ name: "", phone: "", whatsapp: "", instagram: "", email: "", city: "", address: "", preferences: "", notes: "", status: "new" });
    setShowForm(true);
  }

  function openEdit(c: Client) {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, whatsapp: c.whatsapp, instagram: c.instagram, email: c.email, city: c.city, address: c.address, preferences: c.preferences, notes: c.notes, status: c.status });
    setShowForm(true);
  }

  async function save() {
    if (!form.name.trim()) { toast.error("Nome é obrigatório"); return; }
    const values = [form.name, form.phone, form.whatsapp, form.instagram, form.email, form.city, form.address, form.preferences, form.notes, form.status];
    if (editing) {
      await execute("UPDATE clients SET name=?,phone=?,whatsapp=?,instagram=?,email=?,city=?,address=?,preferences=?,notes=?,status=?,updated_at=datetime('now') WHERE id=?", [...values, editing.id]);
      toast.success("Cliente atualizado");
    } else {
      await execute("INSERT INTO clients (name,phone,whatsapp,instagram,email,city,address,preferences,notes,status) VALUES (?,?,?,?,?,?,?,?,?,?)", values);
      toast.success("Cliente cadastrado");
    }
    setShowForm(false);
    load();
  }

  async function remove(id: number) {
    if (!confirm("Excluir este cliente?")) return;
    await execute("DELETE FROM clients WHERE id = ?", [id]);
    toast.success("Cliente excluído");
    load();
  }

  const formatCurrency = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
  const filtered = clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.instagram.toLowerCase().includes(search.toLowerCase()));

  const statusLabels: Record<string, string> = { active: "Ativo", new: "Novo", inactive: "Inativo", recurring: "Recorrente" };
  const statusColors: Record<string, string> = { active: "bg-emerald-500/20 text-emerald-400", new: "bg-blue-500/20 text-blue-400", inactive: "bg-gray-500/20 text-gray-400", recurring: "bg-purple-500/20 text-purple-400" };

  return (
    <div>
      <PageHeader title="Clientes" subtitle={`${clients.length} clientes`} icon={Users}
        action={<button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors"><Plus className="w-4 h-4" /> Novo Cliente</button>}
      />

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input type="text" placeholder="Buscar por nome ou Instagram..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-surface-900 border border-surface-800 rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-500" />
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-800">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Nome</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Contato</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Total Gasto</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Compras</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((c) => (
              <tr key={c.id} className="border-b border-surface-800/50 hover:bg-surface-850 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-200">{c.name}</p>
                  {c.city && <p className="text-xs text-gray-500">{c.city}</p>}
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-400">{c.whatsapp || c.phone || "-"}</p>
                  {c.instagram && <p className="text-xs text-gray-500">@{c.instagram.replace("@", "")}</p>}
                </td>
                <td className="px-4 py-3 text-sm text-emerald-400 text-right font-medium">{formatCurrency(c.total_spent || 0)}</td>
                <td className="px-4 py-3 text-sm text-gray-400 text-center">{c.purchase_count || 0}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[c.status]}`}>{statusLabels[c.status]}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-surface-800 rounded-lg text-gray-400 hover:text-white"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(c.id)} className="p-1.5 hover:bg-surface-800 rounded-lg text-gray-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500 text-sm">Cadastre seu primeiro cliente</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="p-5 border-b border-surface-800">
              <h2 className="text-lg font-bold text-white">{editing ? "Editar Cliente" : "Novo Cliente"}</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nome *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">WhatsApp</label>
                  <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Instagram</label>
                  <input value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Telefone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">E-mail</label>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cidade</label>
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="new">Novo</option>
                    <option value="active">Ativo</option>
                    <option value="recurring">Recorrente</option>
                    <option value="inactive">Inativo</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Preferências</label>
                <input value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Observações</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500 resize-none" />
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Cancelar</button>
              <button onClick={save} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium">{editing ? "Salvar" : "Cadastrar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
