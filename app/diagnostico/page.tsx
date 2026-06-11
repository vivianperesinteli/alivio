'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { salvarDiagnostico } from '@/lib/storage';
import { DiagnosticoData } from '@/lib/types';

interface Mensagem {
  de: 'sistema' | 'usuario';
  texto: string;
}

const MSG_INICIAL = 'Olá! Vamos organizar sua situação juntos, com calma e sem julgamento. 😊\n\nMe conta, com suas próprias palavras, quais dívidas você tem hoje? Por exemplo: "Tenho R$ 8.000 no cartão do Nubank, atrasado há 4 meses, e ganho R$ 2.500 por mês."';

export default function Diagnostico() {
  const router = useRouter();
  const [mensagens, setMensagens] = useState<Mensagem[]>([{ de: 'sistema', texto: MSG_INICIAL }]);
  const [input, setInput] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [tentativas, setTentativas] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens]);

  async function enviar() {
    const texto = input.trim();
    if (!texto || carregando) return;
    setInput('');
    setMensagens((m) => [...m, { de: 'usuario', texto }]);
    setCarregando(true);

    try {
      const res = await fetch('/api/extrair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        const novas = tentativas < 1
          ? 'Hmm, não consegui entender bem. Pode me dizer também quanto você ganha por mês? Por exemplo: "Ganho R$ 2.000 por mês e tenho uma dívida de R$ 5.000 no Itaú."'
          : 'Tudo bem, às vezes é difícil colocar em palavras mesmo. Pode tentar de novo? Se preferir, use o exemplo: "Tenho R$ 8.000 no cartão, atrasado 4 meses, ganho R$ 2.500."';
        setTentativas((t) => t + 1);
        setMensagens((m) => [...m, { de: 'sistema', texto: novas }]);
      } else {
        const d = data as DiagnosticoData;
        salvarDiagnostico(d);
        setMensagens((m) => [
          ...m,
          { de: 'sistema', texto: `Entendi! Vou organizar isso pra você agora. 📋` },
        ]);
        setTimeout(() => router.push('/mapa'), 1200);
      }
    } catch {
      setMensagens((m) => [...m, { de: 'sistema', texto: 'Tive um problema técnico. Pode tentar de novo?' }]);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col max-w-xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/')} className="text-alivio-dim text-sm hover:text-alivio-text">← Início</button>
        <div className="flex-1 h-1.5 bg-alivio-border rounded-full overflow-hidden">
          <div className="h-full w-1/4 bg-alivio-primary rounded-full" />
        </div>
        <span className="text-xs text-alivio-dim">Passo 1 de 4</span>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto mb-4">
        {mensagens.map((m, i) => (
          <div key={i} className={`flex ${m.de === 'usuario' ? 'justify-end' : 'justify-start'}`}>
            {m.de === 'sistema' && (
              <div className="w-7 h-7 rounded-full bg-alivio-primary-light flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-0.5">💬</div>
            )}
            <div className={m.de === 'sistema' ? 'bubble-sistema whitespace-pre-line' : 'bubble-usuario'}>
              {m.texto}
            </div>
          </div>
        ))}
        {carregando && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-alivio-primary-light flex items-center justify-center text-sm mr-2">💬</div>
            <div className="bubble-sistema">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 bg-alivio-dim rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-alivio-dim rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-alivio-dim rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 bg-white border border-alivio-border rounded-2xl p-2 shadow-sm">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }}
          placeholder="Conte sua situação com suas palavras..."
          className="flex-1 resize-none text-sm text-alivio-text placeholder-alivio-dim/60 outline-none px-2 py-1.5 max-h-32 min-h-[44px] bg-transparent"
          rows={2}
          disabled={carregando}
        />
        <button
          onClick={enviar}
          disabled={carregando || !input.trim()}
          className="px-4 py-2 bg-alivio-primary text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-amber-700 transition-colors self-end"
        >
          Enviar
        </button>
      </div>
      <p className="text-xs text-alivio-dim/50 text-center mt-2">Enter para enviar · Shift+Enter para nova linha</p>
    </div>
  );
}
