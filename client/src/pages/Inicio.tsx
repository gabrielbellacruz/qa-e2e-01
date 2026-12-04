import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LineChart,
  useAnalyticsQuery,
} from '@databricks/appkit-ui/react';
import { Indicador } from '@/components/Indicador';
import { formatarNumero, somar } from '@/lib/format';

/** A consulta não tem filtros; objeto fixo evita consultas repetidas. */
const SEM_PARAMETROS: Record<string, never> = {};

/** Página inicial: total de corridas de táxi por dia (config/queries/corridas_por_dia.obo.sql). */
export function Inicio() {
  const { data, loading, error } = useAnalyticsQuery('corridas_por_dia', SEM_PARAMETROS);

  const linhas = data ?? [];
  const totalGeral = somar(linhas, (l) => l.total_corridas);
  const pronto = !loading && !error;
  const vazio = pronto && linhas.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Corridas de táxi</h2>
        <p className="text-sm text-muted-foreground">Quantidade de corridas realizadas em cada dia.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          Não foi possível carregar os dados: {error}
        </div>
      )}

      {vazio && (
        <div className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
          Nenhuma corrida encontrada nos dados disponíveis.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Indicador
          titulo="Total de corridas"
          valor={pronto ? formatarNumero(totalGeral) : null}
          descricao={pronto && !vazio ? `Em ${formatarNumero(linhas.length)} dias` : undefined}
        />
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Corridas por dia</CardTitle>
        </CardHeader>
        <CardContent>
          <LineChart
            queryKey="corridas_por_dia"
            parameters={SEM_PARAMETROS}
            xKey="dia_formatado"
            yKey={['total_corridas']}
            ariaLabel="Total de corridas de táxi por dia"
          />
        </CardContent>
      </Card>
    </div>
  );
}
