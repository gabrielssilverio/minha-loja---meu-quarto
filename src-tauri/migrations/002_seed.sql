-- Configuração inicial da loja
INSERT OR IGNORE INTO store_config (id, store_name) VALUES (1, 'Minha Loja');

-- Canais de venda padrão
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Instagram', 'instagram');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('TikTok', 'tiktok');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('WhatsApp', 'whatsapp');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Facebook Marketplace', 'facebook');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('OLX', 'olx');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Shopee', 'shopee');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Loja Física', 'store');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Site Próprio', 'globe');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Indicação', 'users');
INSERT OR IGNORE INTO channels (name, icon) VALUES ('Outro', 'more-horizontal');

-- Categorias padrão
INSERT OR IGNORE INTO categories (name, color) VALUES ('Camisetas', '#6366f1');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Calças', '#8b5cf6');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Moletons', '#a855f7');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Tênis', '#ec4899');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Acessórios', '#f43f5e');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Bonés', '#f97316');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Bolsas', '#eab308');
INSERT OR IGNORE INTO categories (name, color) VALUES ('Outros', '#64748b');

-- Ambiente gamificado padrão
INSERT OR IGNORE INTO rooms (id, name) VALUES (1, 'Minha Loja');

-- Personagem padrão
INSERT OR IGNORE INTO character_config (id) VALUES (1);
