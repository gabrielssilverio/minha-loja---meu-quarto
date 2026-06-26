// ==========================================
// TIPOS DO BANCO DE DADOS
// ==========================================

export interface StoreConfig {
  id: number;
  store_name: string;
  owner_name: string;
  theme: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  category_id: number | null;
  brand: string;
  size: string;
  color: string;
  cost_price: number;
  sale_price: number;
  stock_quantity: number;
  min_stock: number;
  sku: string;
  main_photo: string;
  description: string;
  status: "available" | "reserved" | "sold" | "out_of_stock" | "archived";
  channel_id: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
  // Computed
  category_name?: string;
  channel_name?: string;
}

export interface Channel {
  id: number;
  name: string;
  icon: string;
  notes: string;
  created_at: string;
  // Computed
  total_sales?: number;
  total_revenue?: number;
}

export interface Client {
  id: number;
  name: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  email: string;
  city: string;
  address: string;
  preferences: string;
  notes: string;
  status: "active" | "new" | "inactive" | "recurring";
  created_at: string;
  updated_at: string;
  // Computed
  total_spent?: number;
  last_purchase?: string;
  purchase_count?: number;
}

export interface Sale {
  id: number;
  client_id: number | null;
  channel_id: number | null;
  total_original: number;
  discount: number;
  total_final: number;
  payment_method: "pix" | "cash" | "credit_card" | "debit_card" | "boleto" | "other";
  status: "paid" | "pending" | "cancelled" | "delivered" | "separating" | "reserved";
  notes: string;
  sale_date: string;
  created_at: string;
  // Computed
  client_name?: string;
  channel_name?: string;
  items?: SaleItem[];
}

export interface SaleItem {
  id: number;
  sale_id: number;
  product_id: number | null;
  combo_id: number | null;
  quantity: number;
  unit_price: number;
  subtotal: number;
  // Computed
  product_name?: string;
}

export interface StockMovement {
  id: number;
  product_id: number;
  type: "entry" | "exit" | "adjustment" | "reserve" | "loss" | "sale" | "correction";
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  sale_id: number | null;
  created_at: string;
  // Computed
  product_name?: string;
}

export interface Finance {
  id: number;
  type: "income" | "expense";
  category: string;
  amount: number;
  description: string;
  payment_method: string;
  sale_id: number | null;
  finance_date: string;
  created_at: string;
}

export interface Goal {
  id: number;
  name: string;
  type: string;
  target_value: number;
  current_value: number;
  deadline: string;
  status: "active" | "completed" | "failed" | "cancelled";
  notes: string;
  created_at: string;
}

export interface Task {
  id: number;
  name: string;
  description: string;
  deadline: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "in_progress" | "done" | "cancelled";
  category: string;
  product_id: number | null;
  client_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface Ad {
  id: number;
  product_id: number | null;
  channel_id: number | null;
  title: string;
  description: string;
  advertised_price: number;
  link: string;
  status: "active" | "paused" | "sold" | "expired";
  result: string;
  notes: string;
  posted_at: string;
  created_at: string;
}

export interface CalendarPost {
  id: number;
  post_date: string;
  post_time: string;
  content_type: string;
  product_id: number | null;
  channel_id: number | null;
  caption: string;
  status: "planned" | "posted" | "late" | "cancelled";
  notes: string;
  created_at: string;
}

export interface Room {
  id: number;
  name: string;
  width: number;
  height: number;
  wall_type: string;
  floor_type: string;
  lighting: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface RoomObject {
  id: number;
  room_id: number;
  object_type: string;
  object_variant: string;
  grid_x: number;
  grid_y: number;
  rotation: number;
  layer: number;
  linked_product_id: number | null;
  linked_category_id: number | null;
  properties: string;
  created_at: string;
}

export interface CharacterConfig {
  id: number;
  skin_color: string;
  hair_style: string;
  hair_color: string;
  outfit: string;
  outfit_color: string;
  start_x: number;
  start_y: number;
}

// ==========================================
// TIPOS DE DASHBOARD
// ==========================================

export interface DashboardStats {
  revenue_today: number;
  revenue_month: number;
  estimated_profit: number;
  total_sales: number;
  average_ticket: number;
  monthly_goal: number;
  goal_progress: number;
  low_stock_count: number;
  pending_tasks: number;
}
