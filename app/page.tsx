'use client';
import { useRouter } from 'next/navigation';
import { DEMO_DATA } from '@/lib/demo-data';
import { salvarDiagnostico } from '@/lib/storage';

export default function Landing() {
  const router = useRouter();

  function iniciarDemo() {
    salvarDiagnostico(DEMO_DATA);
    router.push('/mapa');
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-10">
        <span className="text-3xl font-bold text-alivio-primary tracking-tight">alívio</span>
        <span className="ml-2 text-xs text-alivio-primary font-medium bg-alivio-primary-light px-2 py-0.5 rounded-full">beta</span>
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold text-alivio-text leading-tight max-w-xl mb-5">
        Você não está sozinho com essa dívida —{' '}
        <span className="text-alivio-primary">e existe um caminho pra sair dela.</span>
      </h1>

      <p className="text-alivio-dim text-base sm:text-lg max-w-md mb-10 leading-relaxed">
        Em poucos minutos, você entende sua situação com clareza e recebe um script de negociação pronto para usar numa ligação real.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-14">
        <button
          onClick={() => router.push('/diagnostico')}
          className="px-8 py-4 bg-alivio-primary text-white rounded-2xl text-base font-semibold hover:bg-amber-700 transition-colors shadow-md"
        >
          Começar agora
        </button>
        <button
          onClick={iniciarDemo}
          className="px-8 py-4 border border-alivio-border text-alivio-dim rounded-2xl text-base hover:bg-alivio-primary-light transition-colors"
        >
          Ver exemplo com Dona Marlene
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full text-left">
        {[
          { icon: '🤝', title: 'Sem julgamento', desc: 'Nenhuma pergunta constrangedora. Só clareza sobre o que você tem pela frente.' },
          { icon: '📊', title: 'Veja o impacto real', desc: 'O que acontece se você agir agora vs. esperar mais 12 meses.' },
          { icon: '📞', title: 'Script pronto', desc: 'Um roteiro de ligação personalizado, gerado por IA, pra usar hoje.' },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl border border-alivio-border p-5 shadow-sm">
            <div className="text-2xl mb-2">{item.icon}</div>
            <div className="font-semibold text-alivio-text text-sm mb-1">{item.title}</div>
            <div className="text-alivio-dim text-xs leading-relaxed">{item.desc}</div>
          </div>
        ))}
      </div>

      <p className="mt-10 text-xs text-alivio-dim/60 max-w-sm">
        Nenhum dado seu é armazenado em servidor. Tudo fica só aqui no seu navegador.
      </p>
    </main>
  );
}
