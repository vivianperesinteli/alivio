'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { carregarDiagnostico } from '@/lib/storage';
import { DiagnosticoData, Divida } from '@/lib/types';
import { estimarNegociacao, formatarMoeda, DESCONTO_AVISTA_PADRAO } from '@/lib/calculations';

type Resultado = 'acordo' | 'andamento' | 'recusou' | null;

interface DividaState {
  texto: string;
  carregando: boolean;
  oferta: number;
  mostrarResultado: boolean;
  resultado: Resultado;
  proximoPasso: string;
  carregandoProximo: boolean;
}

type ScriptState = Record<number, DividaState>;

const PROXIMO_PASSO_ACORDO = `Parabéns — isso já é uma vitória enorme! 🎉

Antes de pagar, peça sempre:
→ O **acordo por escrito** (e-mail, WhatsApp ou carta) antes de transferir qualquer valor.
→ Confirme o valor exato, a data e que a dívida será baixada nos órgãos de proteção em até 5 dias úteis após o pagamento.
→ Guarde o comprovante de pagamento por pelo menos 5 anos.

Você conseguiu. Respira fundo.`;

export default function Script() {
  const router = useRouter();
  const [data, setData] = useState<DiagnosticoData | null>(null);
  const [estados, setEstados] = useState<ScriptState>({});
  const [copiado, setCopiado] = useState<number | null>(null);

  useEffect(() => {
    const d = carregarDiagnostico();
    if (!d) { router.replace('/'); return; }
    setData(d);
    const inicial: ScriptState = {};
    d.dividas.forEach((div, i) => {
      inicial[i] = {
        texto: '', carregando: false,
        oferta: Math.round(estimarNegociacao(div.valor, DESCONTO_AVISTA_PADRAO)),
        mostrarResultado: false, resultado: null,
        proximoPasso: '', carregandoProximo: false,
      };
    });
    setEstados(inicial);
  }, [router]);

  function set(index: number, patch: Partial<DividaState>) {
    setEstados((s) => ({ ...s, [index]: { ...s[index], ...patch } }));
  }

  async function gerarScript(divida: Divida, index: number) {
    set(index, { carregando: true, texto: '', mostrarResultado: false, resultado: null, proximoPasso: '' });
    try {
      const res = await fetch('/api/negociacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credor: divida.credor, tipo: divida.tipo, valor: divida.valor, valorOferta: estados[index].oferta }),
      });
      const json = await res.json();
      set(index, { carregando: false, texto: json.script || json.error });
    } catch {
      set(index, { carregando: false, texto: 'Erro ao gerar. Tente novamente.' });
    }
  }

  async function registrarResultado(divida: Divida, index: number, resultado: Resultado) {
    set(index, { resultado, proximoPasso: '', carregandoProximo: true });

    if (resultado === 'acordo') {
      set(index, { carregandoProximo: false, proximoPasso: PROXIMO_PASSO_ACORDO });
      return;
    }

    try {
      const res = await fetch('/api/acompanhamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credor: divida.credor, tipo: divida.tipo, valor: divida.valor, valorOferta: estados[index].oferta, resultado }),
      });
      const json = await res.json();
      set(index, { carregandoProximo: false, proximoPasso: json.texto || json.erro });
    } catch {
      set(index, { carregandoProximo: false, proximoPasso: 'Erro ao carregar sugestões. Tente novamente.' });
    }
  }

  function copiar(texto: string, index: number) {
    navigator.clipboard.writeText(texto).then(() => {
      setCopiado(index);
      setTimeout(() => setCopiado(null), 2000);
    });
  }

  if (!data) return null;

  return (
    <div className="min-h-screen max-w-xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/simulador')} className="text-alivio-dim text-sm hover:text-alivio-text">← Voltar</button>
        <div className="flex-1 h-1.5 bg-alivio-border rounded-full overflow-hidden">
          <div className="h-full w-full bg-alivio-primary rounded-full" />
        </div>
        <span className="text-xs text-alivio-dim">Passo 4 de 4</span>
      </div>

      <h1 className="text-2xl font-bold text-alivio-text mb-2">Seu script de negociação</h1>
      <p className="text-alivio-dim text-sm leading-relaxed mb-8">
        Gere o roteiro, ligue, e depois volte aqui para registrar como foi — a gente te ajuda com o próximo passo.
      </p>

      <div className="flex flex-col gap-6">
        {data.dividas.map((divida, i) => {
          const e = estados[i] || { texto: '', carregando: false, oferta: 0, mostrarResultado: false, resultado: null, proximoPasso: '', carregandoProximo: false };

          return (
            <div key={i} className="bg-white rounded-2xl border border-alivio-border shadow-sm overflow-hidden">

              {/* Cabeçalho */}
              <div className="px-5 py-4 border-b border-alivio-border flex justify-between items-start">
                <div>
                  <div className="font-semibold text-alivio-text">{divida.credor}</div>
                  <div className="text-xs text-alivio-dim">{divida.tipo} · {formatarMoeda(divida.valor)}</div>
                </div>
                {e.resultado && (
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    e.resultado === 'acordo' ? 'bg-alivio-positive-light text-alivio-positive' :
                    e.resultado === 'andamento' ? 'bg-blue-50 text-blue-600' :
                    'bg-alivio-alert-light text-alivio-alert'
                  }`}>
                    {e.resultado === 'acordo' ? '✓ Acordo fechado' : e.resultado === 'andamento' ? '🔄 Em andamento' : '↩ Recusou'}
                  </span>
                )}
              </div>

              {/* Oferta */}
              <div className="px-5 py-4 bg-alivio-bg border-b border-alivio-border">
                <label className="text-xs text-alivio-dim block mb-1">Quanto você consegue pagar à vista?</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-alivio-dim">R$</span>
                  <input
                    type="number" value={e.oferta}
                    onChange={(ev) => set(i, { oferta: Number(ev.target.value) })}
                    className="flex-1 border border-alivio-border rounded-xl px-3 py-2 text-sm text-alivio-text bg-white outline-none focus:border-alivio-primary"
                  />
                </div>
                <div className="text-xs text-alivio-dim mt-1">
                  Sugestão: {formatarMoeda(e.oferta)} (~{(DESCONTO_AVISTA_PADRAO * 100).toFixed(0)}% de desconto)
                </div>
              </div>

              {/* Gerar script */}
              {!e.texto ? (
                <div className="px-5 py-4">
                  <button onClick={() => gerarScript(divida, i)} disabled={e.carregando}
                    className="w-full py-3 bg-alivio-primary text-white rounded-xl text-sm font-medium disabled:opacity-60 hover:bg-amber-700 transition-colors">
                    {e.carregando ? '✨ Gerando script...' : '📞 Gerar script de ligação'}
                  </button>
                </div>
              ) : (
                <div className="px-5 py-4 border-b border-alivio-border">
                  <div className="bg-alivio-teal-light border border-teal-200 rounded-xl p-4 text-sm text-alivio-text leading-relaxed whitespace-pre-wrap mb-3">
                    {e.texto}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => copiar(e.texto, i)}
                      className="flex-1 py-2.5 border border-alivio-border text-alivio-dim rounded-xl text-sm hover:bg-alivio-primary-light transition-colors">
                      {copiado === i ? '✓ Copiado!' : '📋 Copiar script'}
                    </button>
                    <button onClick={() => gerarScript(divida, i)} disabled={e.carregando}
                      className="px-4 py-2.5 border border-alivio-border text-alivio-dim rounded-xl text-sm hover:bg-alivio-primary-light transition-colors disabled:opacity-50">
                      ↺ Refazer
                    </button>
                  </div>
                </div>
              )}

              {/* "Como foi?" — aparece depois de ter o script */}
              {e.texto && !e.mostrarResultado && !e.resultado && (
                <div className="px-5 py-4 bg-alivio-bg">
                  <button onClick={() => set(i, { mostrarResultado: true })}
                    className="w-full py-2.5 border border-dashed border-alivio-primary/40 text-alivio-primary rounded-xl text-sm hover:bg-alivio-primary-light transition-colors">
                    Já fiz a ligação — registrar como foi →
                  </button>
                </div>
              )}

              {/* Seleção de resultado */}
              {e.mostrarResultado && !e.resultado && (
                <div className="px-5 py-4 bg-alivio-bg">
                  <p className="text-xs text-alivio-dim mb-3 font-medium">Como foi a ligação com o {divida.credor}?</p>
                  <div className="flex flex-col gap-2">
                    {[
                      { valor: 'acordo', label: '🤝 Fechei um acordo!', cor: 'border-green-300 hover:bg-alivio-positive-light text-alivio-positive' },
                      { valor: 'andamento', label: '📞 Ficou em andamento / ligo de novo', cor: 'border-blue-200 hover:bg-blue-50 text-blue-600' },
                      { valor: 'recusou', label: '😔 Recusaram ou não chegamos a nada', cor: 'border-orange-200 hover:bg-alivio-alert-light text-alivio-alert' },
                    ].map((op) => (
                      <button key={op.valor} onClick={() => registrarResultado(divida, i, op.valor as Resultado)}
                        className={`py-3 px-4 border rounded-xl text-sm font-medium text-left transition-colors ${op.cor}`}>
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Próximo passo */}
              {e.resultado && (
                <div className={`px-5 py-4 ${
                  e.resultado === 'acordo' ? 'bg-alivio-positive-light' :
                  e.resultado === 'andamento' ? 'bg-blue-50' : 'bg-alivio-alert-light'
                }`}>
                  <p className="text-xs font-semibold mb-2 text-alivio-text">
                    {e.resultado === 'acordo' ? '🎉 Próximos passos para garantir o acordo' :
                     e.resultado === 'andamento' ? '💡 Como aumentar as chances na próxima tentativa' :
                     '🔍 O que você pode fazer agora'}
                  </p>
                  {e.carregandoProximo ? (
                    <div className="flex items-center gap-2 text-xs text-alivio-dim">
                      <span className="animate-pulse">✨ Carregando sugestões...</span>
                    </div>
                  ) : (
                    <p className="text-xs text-alivio-text leading-relaxed whitespace-pre-wrap">{e.proximoPasso}</p>
                  )}
                  <button onClick={() => set(i, { resultado: null, mostrarResultado: true, proximoPasso: '' })}
                    className="mt-3 text-xs text-alivio-dim underline underline-offset-2 hover:text-alivio-text">
                    Alterar resultado
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Rodapé */}
      <div className="mt-8 bg-alivio-positive-light border border-green-200 rounded-2xl p-5">
        <div className="font-semibold text-alivio-positive text-sm mb-2">💪 Você já fez o mais difícil</div>
        <p className="text-alivio-dim text-xs leading-relaxed">
          Organizar as dívidas e ter um script na mão muda tudo. Quando ligar, lembre: você tem direito a renegociar. Os credores preferem receber algo a nada.
        </p>
      </div>

      <button onClick={() => router.push('/')}
        className="w-full mt-4 py-3 border border-alivio-border text-alivio-dim rounded-2xl text-sm hover:bg-alivio-primary-light transition-colors">
        Começar de novo
      </button>
    </div>
  );
}
