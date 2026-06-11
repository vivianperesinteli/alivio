import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { texto } = await req.json();
  if (!texto?.trim()) {
    return NextResponse.json({ error: 'Texto vazio' }, { status: 400 });
  }

  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system:
        'Você é um assistente que extrai informações financeiras de um texto livre em português escrito por uma pessoa comum, sem jargão. Extraia: renda mensal e uma lista de dívidas (credor, tipo de dívida, valor em reais, meses de atraso). Responda APENAS em JSON válido, sem texto adicional, no formato: {"renda_mensal": number, "dividas": [{"credor": string, "tipo": string, "valor": number, "meses_atraso": number}]}. Se alguma informação não estiver clara, faça a melhor estimativa razoável.',
      messages: [{ role: 'user', content: texto }],
    });

    const content = msg.content[0];
    if (content.type !== 'text') throw new Error('Resposta inesperada');

    const raw = content.text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const data = JSON.parse(raw);
    return NextResponse.json(data);
  } catch (err) {
    console.error('Erro ao extrair dados:', err);
    return NextResponse.json({ error: 'Não consegui entender. Pode tentar de novo com mais detalhes?' }, { status: 422 });
  }
}
