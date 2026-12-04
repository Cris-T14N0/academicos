import { Printer } from "lucide-react";

import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { PhotocopiesView } from "@/components/portal/photocopies-view";

export const metadata = {
  title: "Fotocópias",
};

export default function FotocopiasPage() {
  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Sistema de Impressão do Politécnico de Santarém"
        description="Consulta os preços, carrega cópias e gera referências para pagamento."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <Printer className="size-3.5" />
            Impressão
          </span>
        }
      />
      <PhotocopiesView />
    </div>
  );
}
