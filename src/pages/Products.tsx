import { useEffect, useState } from "react";
import { Package, Plus, Search, Edit2, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import type { Product, Category } from "../types/models";
import toast from "react-hot-toast";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Form state
  const [form, setForm] = useState({
    name: "", category_id: "", brand: "", size: "", color: "",
    cost_price: "", sale_price: "", stock_quantity: "", min_stock: "1",
    sku: "", description: "", status: "available", notes: "",
  });

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const prods = await select<Product>(
        `SELECT p.*, c.name as category_name
         FROM products p LEFT JOIN categories c ON c.id = p.category_id
         ORDER BY p.created_at DESC`
      );
      setProducts(prods);
      const cats = await select<Category>("SELECT * FROM categories ORDER BY name");
      setCategories(cats);
    } catch { /* db not ready */ }
  }

  function openNew() {
    setEditing(null);
    setForm({ name: "", category_id: "", brand: "", size: "", color: "",
      cost_price: "", sale_price: "", stock_quantity: "", min_stock: "1",
      sku: "", description: "", status: "available", notes: "" });
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name, category_id: p.category_id?.toString() || "",
      brand: p.brand, size: p.size, color: p.color,
      cost_price: p.cost_price.toString(), sale_price: p.sale_price.toString(),
      stock_quantity: p.stock_quantity.toString(), min_stock: p.min_stock.toString(),
      sku: p.sku, description: p.description, status: p.status, notes: p.notes,
    });
    setShowForm(true);
  }

  async function save() {
    if (!form.name.trim()) { toast.error("Nome é obrigatório"); return; }

    const values = [
      form.name, form.category_id ? Number(form.category_id) : null,
      form.brand, form.size, form.color,
      Number(form.cost_price) || 0, Number(form.sale_price) || 0,
      Number(form.stock_quantity) || 0, Number(form.min_stock) || 1,
      form.sku, form.description, form.status, form.notes,
    ];

    if (editing) {
      await execute(
        `UPDATE products SET name=?, category_id=?, brand=?, size=?, color=?,
         cost_price=?, sale_price=?, stock_quantity=?, min_stock=?,
         sku=?, description=?, status=?, notes=?, updated_at=datetime('now')
         WHERE id=?`,
        [...values, editing.id]
      );
      toast.success("Produto atualizado");
    } else {
      await execute(
        `INSERT INTO products (name, category_id, brand, size, color,
         cost_price, sale_price, stock_quantity, min_stock,
         sku, description, status, notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        values
      );
      toast.success("Produto cadastrado");
    }
    setShowForm(false);
    load();
  }

  async function remove(id: number) {
    if (!confirm("Excluir este produto?")) return;
    await execute("DELETE FROM products WHERE id = ?", [id]);
    toast.success("Produto excluído");
    load();
  }

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !filterCategory || p.category_id?.toString() === filterCategory;
    const matchStatus = !filterStatus || p.status === filterStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  const margin = (cost: number, sale: number) =>
    cost > 0 ? (((sale - cost) / cost) * 100).toFixed(0) : "0";

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const statusLabels: Record<string, string> = {
    available: "Disponível", reserved: "Reservado", sold: "Vendido",
    out_of_stock: "Sem Estoque", archived: "Arquivado",
  };

  const statusColors: Record<string, string> = {
    available: "bg-emerald-500/20 text-emerald-400",
    reserved: "bg-amber-500/20 text-amber-400",
    sold: "bg-blue-500/20 text-blue-400",
    out_of_stock: "bg-rose-500/20 text-rose-400",
    archived: "bg-gray-500/20 text-gray-400",
  };

  return (
    <div>
      <PageHeader
        title="Produtos"
        subtitle={`${products.length} produtos cadastrados`}
        icon={Package}
        action={
          <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" /> Novo Produto
          </button>
        }
      />

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" placeholder="Buscar por nome, marca ou SKU..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-surface-900 border border-surface-800 rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-500" />
        </div>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-surface-900 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
          <option value="">Todas categorias</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-surface-900 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
          <option value="">Todos status</option>
          <option value="available">Disponível</option>
          <option value="reserved">Reservado</option>
          <option value="out_of_stock">Sem Estoque</option>
          <option value="archived">Arquivado</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-800">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Produto</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase">Categoria</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Custo</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Venda</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase">Margem</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Estoque</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((p) => (
              <tr key={p.id} className="border-b border-surface-800/50 hover:bg-surface-850 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-200">{p.name}</p>
                    {p.brand && <p className="text-xs text-gray-500">{p.brand} {p.size && `• ${p.size}`}</p>}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{p.category_name || "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-400 text-right">{formatCurrency(p.cost_price)}</td>
                <td className="px-4 py-3 text-sm text-white font-medium text-right">{formatCurrency(p.sale_price)}</td>
                <td className="px-4 py-3 text-sm text-emerald-400 text-right">{margin(p.cost_price, p.sale_price)}%</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-sm font-medium ${p.stock_quantity <= p.min_stock ? "text-rose-400" : "text-gray-200"}`}>
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[p.status]}`}>
                    {statusLabels[p.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-1">
                    <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-surface-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => remove(p.id)} className="p-1.5 hover:bg-surface-800 rounded-lg transition-colors text-gray-400 hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-gray-500 text-sm">
                  {search || filterCategory || filterStatus ? "Nenhum produto encontrado com esses filtros" : "Cadastre seu primeiro produto"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="p-5 border-b border-surface-800">
              <h2 className="text-lg font-bold text-white">{editing ? "Editar Produto" : "Novo Produto"}</h2>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Nome *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Categoria</label>
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="">Selecione</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Marca</label>
                  <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tamanho</label>
                  <input value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cor</label>
                  <input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Preço de Custo</label>
                  <input type="number" step="0.01" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Preço de Venda</label>
                  <input type="number" step="0.01" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                {form.cost_price && form.sale_price && Number(form.cost_price) > 0 && (
                  <div className="col-span-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <span className="text-sm text-emerald-400">
                      Margem de lucro: {margin(Number(form.cost_price), Number(form.sale_price))}%
                      ({formatCurrency(Number(form.sale_price) - Number(form.cost_price))} por unidade)
                    </span>
                  </div>
                )}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Quantidade em Estoque</label>
                  <input type="number" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Estoque Mínimo</label>
                  <input type="number" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">SKU / Código</label>
                  <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-brand-500">
                    <option value="available">Disponível</option>
                    <option value="reserved">Reservado</option>
                    <option value="out_of_stock">Sem Estoque</option>
                    <option value="archived">Arquivado</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Descrição</label>
                  <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Observações</label>
                  <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500 resize-none" />
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-surface-800 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">Cancelar</button>
              <button onClick={save}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors">
                {editing ? "Salvar" : "Cadastrar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
