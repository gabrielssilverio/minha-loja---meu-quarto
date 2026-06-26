import { Megaphone } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";

export default function Ads() {
  return (
    <div>
      <PageHeader title="Anúncios" subtitle="Controle seus anúncios" icon={Megaphone} />
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-12 text-center">
        <Megaphone className="w-12 h-12 text-gray-700 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-400 mb-1">Em breve</h3>
        <p className="text-sm text-gray-500">O módulo de anúncios será implementado na próxima fase.</p>
      </div>
    </div>
  );
}
