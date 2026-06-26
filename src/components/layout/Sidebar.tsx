import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Users,
  Share2,
  Megaphone,
  CalendarDays,
  DollarSign,
  Target,
  CheckSquare,
  Gamepad2,
  Settings,
  Store,
} from "lucide-react";

const menuItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/products", label: "Produtos", icon: Package },
  { path: "/stock", label: "Estoque", icon: Warehouse },
  { path: "/sales", label: "Vendas", icon: ShoppingCart },
  { path: "/clients", label: "Clientes", icon: Users },
  { path: "/channels", label: "Canais", icon: Share2 },
  { path: "/ads", label: "Anúncios", icon: Megaphone },
  { path: "/calendar", label: "Calendário", icon: CalendarDays },
  { path: "/finances", label: "Finanças", icon: DollarSign },
  { path: "/goals", label: "Metas", icon: Target },
  { path: "/tasks", label: "Tarefas", icon: CheckSquare },
  { path: "/my-room", label: "Meu Quarto", icon: Gamepad2 },
  { path: "/settings", label: "Configurações", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-56 h-screen bg-surface-900 border-r border-surface-800 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 h-16 border-b border-surface-800">
        <Store className="w-6 h-6 text-brand-400" />
        <span className="text-lg font-bold text-white tracking-tight">
          Minha Loja
        </span>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                isActive
                  ? "bg-brand-600/20 text-brand-400"
                  : "text-gray-400 hover:bg-surface-800 hover:text-gray-200"
              }`
            }
          >
            <item.icon className="w-4.5 h-4.5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-surface-800">
        <p className="text-xs text-gray-600">v0.1.0</p>
      </div>
    </aside>
  );
}
