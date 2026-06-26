-- ==========================================
-- CONFIGURAÇÕES DA LOJA
-- ==========================================
CREATE TABLE IF NOT EXISTS store_config (
    id INTEGER PRIMARY KEY DEFAULT 1,
    store_name TEXT NOT NULL DEFAULT 'Minha Loja',
    owner_name TEXT DEFAULT '',
    theme TEXT DEFAULT 'dark',
    currency TEXT DEFAULT 'BRL',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- CATEGORIAS
-- ==========================================
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT DEFAULT '#6366f1',
    created_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- PRODUTOS
-- ==========================================
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    brand TEXT DEFAULT '',
    size TEXT DEFAULT '',
    color TEXT DEFAULT '',
    cost_price REAL NOT NULL DEFAULT 0,
    sale_price REAL NOT NULL DEFAULT 0,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER DEFAULT 1,
    sku TEXT DEFAULT '',
    main_photo TEXT DEFAULT '',
    description TEXT DEFAULT '',
    status TEXT DEFAULT 'available'
        CHECK(status IN ('available','reserved','sold','out_of_stock','archived')),
    channel_id INTEGER REFERENCES channels(id) ON DELETE SET NULL,
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);

-- ==========================================
-- FOTOS ADICIONAIS DO PRODUTO
-- ==========================================
CREATE TABLE IF NOT EXISTS product_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    photo_path TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
);

-- ==========================================
-- COMBOS
-- ==========================================
CREATE TABLE IF NOT EXISTS combos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    promo_price REAL NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK(status IN ('active','inactive','archived')),
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS combo_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    combo_id INTEGER NOT NULL REFERENCES combos(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 1
);

-- ==========================================
-- CANAIS DE VENDA
-- ==========================================
CREATE TABLE IF NOT EXISTS channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    icon TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- CLIENTES
-- ==========================================
CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    whatsapp TEXT DEFAULT '',
    instagram TEXT DEFAULT '',
    email TEXT DEFAULT '',
    city TEXT DEFAULT '',
    address TEXT DEFAULT '',
    preferences TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    status TEXT DEFAULT 'new'
        CHECK(status IN ('active','new','inactive','recurring')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_clients_name ON clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);

-- ==========================================
-- VENDAS
-- ==========================================
CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    channel_id INTEGER REFERENCES channels(id) ON DELETE SET NULL,
    total_original REAL NOT NULL DEFAULT 0,
    discount REAL DEFAULT 0,
    total_final REAL NOT NULL DEFAULT 0,
    payment_method TEXT DEFAULT 'pix'
        CHECK(payment_method IN ('pix','cash','credit_card','debit_card','boleto','other')),
    status TEXT DEFAULT 'paid'
        CHECK(status IN ('paid','pending','cancelled','delivered','separating','reserved')),
    notes TEXT DEFAULT '',
    sale_date TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_status ON sales(status);
CREATE INDEX IF NOT EXISTS idx_sales_channel ON sales(channel_id);

-- ==========================================
-- ITENS DA VENDA
-- ==========================================
CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    combo_id INTEGER REFERENCES combos(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price REAL NOT NULL DEFAULT 0,
    subtotal REAL NOT NULL DEFAULT 0
);

-- ==========================================
-- MOVIMENTAÇÕES DE ESTOQUE
-- ==========================================
CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    type TEXT NOT NULL
        CHECK(type IN ('entry','exit','adjustment','reserve','loss','sale','correction')),
    quantity INTEGER NOT NULL,
    previous_stock INTEGER DEFAULT 0,
    new_stock INTEGER DEFAULT 0,
    reason TEXT DEFAULT '',
    sale_id INTEGER REFERENCES sales(id) ON DELETE SET NULL,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_date ON stock_movements(created_at);

-- ==========================================
-- ANÚNCIOS
-- ==========================================
CREATE TABLE IF NOT EXISTS ads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    channel_id INTEGER REFERENCES channels(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    advertised_price REAL DEFAULT 0,
    link TEXT DEFAULT '',
    status TEXT DEFAULT 'active'
        CHECK(status IN ('active','paused','sold','expired')),
    result TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    posted_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- CALENDÁRIO DE POSTAGENS
-- ==========================================
CREATE TABLE IF NOT EXISTS calendar_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_date TEXT NOT NULL,
    post_time TEXT DEFAULT '',
    content_type TEXT DEFAULT 'other'
        CHECK(content_type IN ('story','reel','feed','tiktok','drop','promo',
        'launch','special_date','product','social_proof','backstage','campaign','other')),
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    channel_id INTEGER REFERENCES channels(id) ON DELETE SET NULL,
    caption TEXT DEFAULT '',
    status TEXT DEFAULT 'planned'
        CHECK(status IN ('planned','posted','late','cancelled')),
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_calendar_date ON calendar_posts(post_date);

-- ==========================================
-- FINANÇAS
-- ==========================================
CREATE TABLE IF NOT EXISTS finances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK(type IN ('income','expense')),
    category TEXT NOT NULL DEFAULT 'Outros',
    amount REAL NOT NULL DEFAULT 0,
    description TEXT DEFAULT '',
    payment_method TEXT DEFAULT '',
    sale_id INTEGER REFERENCES sales(id) ON DELETE SET NULL,
    finance_date TEXT DEFAULT (date('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_finances_date ON finances(finance_date);
CREATE INDEX IF NOT EXISTS idx_finances_type ON finances(type);

-- ==========================================
-- METAS
-- ==========================================
CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'revenue',
    target_value REAL NOT NULL DEFAULT 0,
    current_value REAL DEFAULT 0,
    deadline TEXT,
    status TEXT DEFAULT 'active'
        CHECK(status IN ('active','completed','failed','cancelled')),
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- TAREFAS
-- ==========================================
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    deadline TEXT,
    priority TEXT DEFAULT 'medium'
        CHECK(priority IN ('low','medium','high','urgent')),
    status TEXT DEFAULT 'pending'
        CHECK(status IN ('pending','in_progress','done','cancelled')),
    category TEXT DEFAULT '',
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON tasks(deadline);

-- ==========================================
-- AMBIENTE GAMIFICADO
-- ==========================================
CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT 'Minha Loja',
    width INTEGER DEFAULT 12,
    height INTEGER DEFAULT 10,
    wall_type TEXT DEFAULT 'default',
    floor_type TEXT DEFAULT 'default',
    lighting TEXT DEFAULT 'normal',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS room_objects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    object_type TEXT NOT NULL,
    object_variant TEXT DEFAULT 'default',
    grid_x INTEGER NOT NULL DEFAULT 0,
    grid_y INTEGER NOT NULL DEFAULT 0,
    rotation INTEGER DEFAULT 0,
    layer INTEGER DEFAULT 0,
    linked_product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    linked_category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    properties TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_room_objects_room ON room_objects(room_id);

CREATE TABLE IF NOT EXISTS character_config (
    id INTEGER PRIMARY KEY DEFAULT 1,
    skin_color TEXT DEFAULT '#C68642',
    hair_style TEXT DEFAULT 'short',
    hair_color TEXT DEFAULT '#2C1B18',
    outfit TEXT DEFAULT 'casual',
    outfit_color TEXT DEFAULT '#333333',
    start_x INTEGER DEFAULT 5,
    start_y INTEGER DEFAULT 5
);
