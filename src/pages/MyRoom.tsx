import { Gamepad2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";

export default function MyRoom() {
  return (
    <div>
      <PageHeader title="Meu Quarto / Minha Loja" subtitle="Monte visualmente sua loja" icon={Gamepad2} />
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-12 text-center">
        <Gamepad2 className="w-16 h-16 text-brand-500/30 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-300 mb-2">Ambiente Gamificado</h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
          Aqui você vai montar visualmente sua loja com objetos, móveis, prateleiras, araras e seu personagem.
          Esta funcionalidade será implementada na Fase 3.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600/10 border border-brand-600/20 rounded-lg">
          <span className="text-sm text-brand-400">Fase 3 — Em desenvolvimento</span>
        </div>
      </div>

      {/* Preview of what's coming */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        {["Araras", "Prateleiras", "Balcão", "Manequim", "Espelho", "Sofá", "TV", "Caixas"].map((item) => (
          <div key={item} className="bg-surface-900 border border-surface-800 rounded-lg p-4 text-center opacity-50">
            <div className="w-10 h-10 bg-surface-800 rounded-lg mx-auto mb-2" />
            <p className="text-xs text-gray-500">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
