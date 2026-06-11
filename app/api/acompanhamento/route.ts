import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { credor, tipo, valor, valorOferta, resultado } = await req.json();

  const promptPorResultado: Record<string, string> = {
    recusou: `O credor ${credor} recusou a proposta de pagamento de R$ ${valorOferta} para uma dívida de ${tipo} no valor de R$ ${valor}. Sugira 3 alternativas concretas e acolhedoras que a pessoa pode tentar agora (ex: pedir supervisor, tentar outro canal como e-mail ou app, aguardar campanha de feirão, Serasa Limpa Nome, Procon). Seja direto, empático e prático. Máximo 120 palavras. Sem julgamento.`,
    andamento: `A pessoa está negociando com o ${credor} uma dívida de ${tipo} no valor de R$ ${valor}, mas a ligação ficou em aberto — não chegou a um acordo ainda. Dê 3 dicas rápidas e acolhedoras de como aumentar as chances na próxima tentativa (melhor horário, o que dizer, como pedir supervisor, etc.). Máximo 100 palavras.`,
  };

  const prompt = promptPorResultado[resultado];
  if (!prompt) return NextResponse.json({ erro: 'Resultado inválido' }, { status: 400 });

  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      system: 'Você é um assistente de apoio financeiro acolhedor, que ajuda pessoas endividadas a lidar com credores no Brasil. Tom: calmo, respeitoso, sem jargão, sem culpar a pessoa.',
      messages: [{ role: 'user', content: prompt }],
    });

    const content = msg.content[0];
    if (content.type !== 'text') throw new Error();
    return NextResponse.json({ texto: content.text });
  } catch {
    return NextResponse.json({ erro: 'Erro ao gerar sugestão.' }, { status: 500 });
  }
}
