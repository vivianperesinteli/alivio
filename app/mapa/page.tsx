'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { carregarDiagnostico } from '@/lib/storage';
import { DiagnosticoData } from '@/lib/types';
import { formatarMoeda, totalDividas } from '@/lib/calculations';

export default function Mapa() {
  const router = useRouter();
  const [data, setData] = useState<DiagnosticoData | null>(null);

  useEffect(() => {
    const d = carregarDiagnostico();
    if (!d) { router.replace('/'); return; }
    setData(d);
  }, [router]);

  if (!data) return null;

  const total = totalDividas(data.dividas);

  return (
    <div className="min-h-screen max-w-xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/diagnostico')} className="text-alivio-dim text-sm hover:text-alivio-text">← Voltar</button>
        <div className="flex-1 h-1.5 bg-alivio-border rounded-full overflow-hidden">
          <div className="h-full w-2/4 bg-alivio-primary rounded-full" />
        </div>
        <span className="text-xs text-alivio-dim">Passo 2 de 4</span>
      </div>

      {data.nome && (
        <p className="text-sm text-alivio-dim mb-1">Diagnóstico para <strong>{data.nome}</strong></p>
      )}

      <h1 className="text-2xl font-bold text-alivio-text mb-2">Mapa da sua dívida</h1>
      <p className="text-alivio-dim text-sm leading-relaxed mb-8">
        Aqui está o que você está enfrentando hoje. <strong>Sem julgamento — só clareza.</strong> Ver isso de frente já é o primeiro passo.
      </p>

      {/* Cards de dívida */}
      <div className="flex flex-col gap-3 mb-6">
        {data.dividas.map((d, i) => (
          <div key={i} className="bg-white rounded-2xl border border-alivio-border p-5 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-semibold text-alivio-text">{d.credor}</div>
                <div className="text-xs text-alivio-dim mt-0.5">{d.tipo}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-alivio-text">{formatarMoeda(d.valor)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                d.meses_atraso >= 6 ? 'bg-red-50 text-red-600' :
                d.meses_atraso >= 3 ? 'bg-alivio-alert-light text-alivio-alert' :
                'bg-yellow-50 text-yellow-700'
              }`}>
                {d.meses_atraso} {d.meses_atraso === 1 ? 'mês' : 'meses'} em atraso
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="bg-alivio-primary-light border border-alivio-border rounded-2xl p-5 mb-8">
        <div className="text-sm text-alivio-dim mb-1">Dívida total</div>
        <div className="text-3xl font-bold text-alivio-primary">{formatarMoeda(total)}</div>
        {data.renda_mensal > 0 && (
          <div className="text-xs text-alivio-dim mt-2">
            Corresponde a {(total / data.renda_mensal).toFixed(1)}x sua renda mensal de {formatarMoeda(data.renda_mensal)}
          </div>
        )}
      </div>

      <button
        onClick={() => router.push('/simulador')}
        className="w-full py-4 bg-alivio-primary text-white rounded-2xl font-semibold hover:bg-amber-700 transition-colors shadow-md"
      >
        Ver o que acontece se eu agir agora →
      </button>
    </div>
  );
}
