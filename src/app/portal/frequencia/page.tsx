import { CalendarCheck } from "lucide-react";

import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { FrequencyView } from "@/components/portal/frequency-view";

export const metadata = {
  title: "Frequência de aulas",
};

export default function FrequenciaPage() {
  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Frequência de aulas"
        description="Consulta as faltas e a presença em cada unidade curricular."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <CalendarCheck className="size-3.5" />
            Limite de 25%
          </span>
        }
      />
      <FrequencyView />
    </div>
  );
}
