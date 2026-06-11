import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { credor, tipo, valor, valorOferta } = await req.json();

  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      system:
        'Você cria scripts de ligação telefônica para uma pessoa negociar uma dívida em atraso com um credor no Brasil. O tom deve ser calmo, respeitoso e assertivo — sem soar desesperado ou agressivo. O script deve: (1) se identificar e citar o motivo da ligação, (2) reconhecer o atraso sem se desculpar excessivamente, (3) propor um valor específico de pagamento à vista com pedido de desconto, (4) perguntar sobre campanhas de renegociação ativas, (5) ser curto o suficiente para ser lido em até 30 segundos. Use linguagem natural, como uma pessoa real falaria ao telefone. Considere a Lei do Superendividamento (Lei 14.181/2021) como contexto de que o consumidor tem direito a renegociação que preserve o mínimo existencial, mas não cite a lei no script — isso é só contexto para o tom.',
      messages: [
        {
          role: 'user',
          content: `Crie um script de ligação para negociar a seguinte dívida:
- Credor: ${credor}
- Tipo: ${tipo}
- Valor da dívida: R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
- Valor que consigo pagar à vista: R$ ${valorOferta.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

Retorne APENAS o script, sem introdução ou explicação.`,
        },
      ],
    });

    const content = msg.content[0];
    if (content.type !== 'text') throw new Error('Resposta inesperada');

    return NextResponse.json({ script: content.text });
  } catch (err) {
    console.error('Erro ao gerar script:', err);
    return NextResponse.json({ error: 'Erro ao gerar script. Tente novamente.' }, { status: 500 });
  }
}
