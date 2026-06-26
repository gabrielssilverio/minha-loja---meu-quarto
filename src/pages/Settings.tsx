import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Download, Upload, Database } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import { select, execute } from "../services/database";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { copyFile, exists } from "@tauri-apps/plugin-fs";
import { appDataDir } from "@tauri-apps/api/path";
import toast from "react-hot-toast";

export default function Settings() {
  const [storeName, setStoreName] = useState("Minha Loja");
  const [ownerName, setOwnerName] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const [config] = await select<{ store_name: string; owner_name: string }>("SELECT store_name, owner_name FROM store_config WHERE id = 1");
      if (config) {
        setStoreName(config.store_name);
        setOwnerName(config.owner_name);
      }
    } catch { /* */ }
  }

  async function saveConfig() {
    await execute("UPDATE store_config SET store_name = ?, owner_name = ?, updated_at = datetime('now') WHERE id = 1", [storeName, ownerName]);
    toast.success("Configurações salvas");
  }

  async function exportBackup() {
    try {
      const filePath = await saveDialog({
        defaultPath: `minha-loja-backup-${new Date().toISOString().split("T")[0]}.db`,
        filters: [{ name: "SQLite Database", extensions: ["db"] }],
      });
      if (filePath) {
        const dataDir = await appDataDir();
        const dbPath = `${dataDir}minhaloja.db`;
        await copyFile(dbPath, filePath);
        toast.success("Backup exportado com sucesso!");
      }
    } catch (err) {
      toast.error("Erro ao exportar backup");
    }
  }

  return (
    <div>
      <PageHeader title="Configurações" subtitle="Configurações da loja" icon={SettingsIcon} />

      <div className="max-w-2xl space-y-6">
        {/* Store Config */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Dados da Loja</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Nome da Loja</label>
              <input value={storeName} onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Seu Nome</label>
              <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 bg-surface-950 border border-surface-800 rounded-lg text-sm text-gray-200 focus:outline-none focus:border-brand-500" />
            </div>
            <button onClick={saveConfig}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors">
              Salvar
            </button>
          </div>
        </div>

        {/* Backup */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Backup</h3>
          <p className="text-xs text-gray-400 mb-4">
            Exporte seus dados para um arquivo de backup. Você pode restaurar este arquivo a qualquer momento.
          </p>
          <div className="flex gap-3">
            <button onClick={exportBackup}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 rounded-lg text-sm font-medium transition-colors">
              <Download className="w-4 h-4" /> Exportar Backup
            </button>
          </div>
        </div>

        {/* About */}
        <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-2">Sobre</h3>
          <div className="space-y-1 text-xs text-gray-400">
            <p>Minha Loja v0.1.0</p>
            <p>Aplicativo offline para gestão de pequenos negócios</p>
            <p className="text-gray-600">Tauri 2 + React + SQLite</p>
          </div>
        </div>
      </div>
    </div>
  );
}
