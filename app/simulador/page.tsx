'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { carregarDiagnostico } from '@/lib/storage';
import { DiagnosticoData } from '@/lib/types';
import { projetarDivida, estimarNegociacao, formatarMoeda, totalDividas, TAXA_MENSAL_PADRAO, DESCONTO_AVISTA_PADRAO } from '@/lib/calculations';

export default function Simulador() {
  const router = useRouter();
  const [data, setData] = useState<DiagnosticoData | null>(null);
  const [meses, setMeses] = useState(12);

  useEffect(() => {
    const d = carregarDiagnostico();
    if (!d) { router.replace('/'); return; }
    setData(d);
  }, [router]);

  if (!data) return null;

  const total = totalDividas(data.dividas);
  const semAcao = projetarDivida(total, meses, TAXA_MENSAL_PADRAO);
  const comNegociacao = estimarNegociacao(total, DESCONTO_AVISTA_PADRAO);
  const economia = semAcao - comNegociacao;

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/mapa')} className="text-alivio-dim text-sm hover:text-alivio-text">← Voltar</button>
        <div className="flex-1 h-1.5 bg-alivio-border rounded-full overflow-hidden">
          <div className="h-full w-3/4 bg-alivio-primary rounded-full" />
        </div>
        <span className="text-xs text-alivio-dim">Passo 3 de 4</span>
      </div>

      <h1 className="text-2xl font-bold text-alivio-text mb-2">Simulador de cenários</h1>
      <p className="text-alivio-dim text-sm leading-relaxed mb-6">
        Veja o que pode acontecer dependendo do que você decidir fazer agora.
      </p>

      {/* Slider de meses */}
      <div className="bg-white rounded-2xl border border-alivio-border p-4 mb-6">
        <label className="text-sm text-alivio-dim block mb-2">
          Projeção para <strong className="text-alivio-text">{meses} meses</strong>
        </label>
        <input
          type="range" min={3} max={24} value={meses}
          onChange={(e) => setMeses(Number(e.target.value))}
          className="w-full accent-amber-700"
        />
        <div className="flex justify-between text-xs text-alivio-dim mt-1">
          <span>3 meses</span><span>24 meses</span>
        </div>
      </div>

      {/* Cards lado a lado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Sem ação */}
        <div className="bg-alivio-alert-light border border-orange-200 rounded-2xl p-5">
          <div className="text-sm font-semibold text-alivio-alert mb-1">😟 Se nada mudar em {meses} meses</div>
          <div className="text-3xl font-bold text-alivio-alert mb-3">{formatarMoeda(semAcao)}</div>
          <div className="text-xs text-alivio-dim leading-relaxed">
            Com juros de ~{(TAXA_MENSAL_PADRAO * 100).toFixed(0)}% ao mês (média do rotativo de cartão), sua dívida atual de {formatarMoeda(total)} pode chegar a esse valor.
          </div>
        </div>

        {/* Com negociação */}
        <div className="bg-alivio-positive-light border border-green-200 rounded-2xl p-5">
          <div className="text-sm font-semibold text-alivio-positive mb-1">✅ Negociando agora</div>
          <div className="text-3xl font-bold text-alivio-positive mb-3">{formatarMoeda(comNegociacao)}</div>
          <div className="text-xs text-alivio-dim leading-relaxed">
            Com ~{(DESCONTO_AVISTA_PADRAO * 100).toFixed(0)}% de desconto para pagamento à vista (estimativa conservadora baseada em campanhas reais).
          </div>
        </div>
      </div>

      {/* Economia */}
      <div className="bg-white border border-alivio-border rounded-2xl p-4 mb-6 text-center">
        <div className="text-xs text-alivio-dim mb-1">Diferença entre os dois cenários</div>
        <div className="text-2xl font-bold text-alivio-positive">{formatarMoeda(economia)}</div>
        <div className="text-xs text-alivio-dim mt-1">é quanto você pode economiar agindo agora</div>
      </div>

      <p className="text-xs text-alivio-dim/70 bg-alivio-primary-light rounded-xl p-3 mb-6 leading-relaxed">
        ⚠️ <strong>Estimativas educativas.</strong> Os valores reais dependem do seu tipo de dívida, banco e negociação. Use como referência, não como promessa.
      </p>

      <button
        onClick={() => router.push('/script')}
        className="w-full py-4 bg-alivio-primary text-white rounded-2xl font-semibold hover:bg-amber-700 transition-colors shadow-md"
      >
        Gerar meu script de negociação →
      </button>
    </div>
  );
}
