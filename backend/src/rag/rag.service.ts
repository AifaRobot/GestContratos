import { Injectable } from '@nestjs/common';
import { DocStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma.service.js';
import { RagMessageDto } from './dto/rag-message.dto.js';

const LLM_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = 'gpt-4o-mini';

@Injectable()
export class RagService {
  constructor(private readonly prisma: PrismaService) {}

  async chat(dto: RagMessageDto): Promise<{ reply: string; sources: string[] }> {
    const { question, history = [] } = dto;

    // 1. Retrieve relevant chunks
    const chunks = await this.searchChunks(question, 4);

    // 2. Build context block
    const context = chunks.length > 0
      ? `Relevant knowledge base excerpts:\n${chunks.map((c, i) => `[${i + 1}] ${c}`).join('\n\n')}`
      : 'No relevant documents found in the knowledge base.';

    // 3. Build messages array for chat completions
    const messages: { role: string; content: string }[] = [
      {
        role: 'system',
        content: `You are a helpful AI sales agent. Use the provided knowledge base excerpts to answer questions accurately. If the answer is not in the knowledge base, say so clearly. Answer in the same language the user writes in.\n\n${context}`,
      },
      ...history.map((h) => ({ role: h.role, content: h.content })),
      { role: 'user', content: question },
    ];

    const response = await fetch(LLM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages,
        temperature: 0.4,
        max_tokens: 400,
      }),
    });

    if (!response.ok) throw new Error(`LLM API error: ${response.status}`);

    const data = await response.json();
    const reply: string = (data?.choices?.[0]?.message?.content ?? '').trim();

    return { reply, sources: chunks.map((_, i) => `[${i + 1}]`) };
  }

  private async searchChunks(query: string, topN: number): Promise<string[]> {
    const words = query
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 8);

    if (words.length === 0) return [];

    const chunks = await this.prisma.documentChunk.findMany({
      where: {
        document: { status: DocStatus.READY },
        OR: words.map((word) => ({ content: { contains: word, mode: 'insensitive' as const } })),
      },
      take: topN * 3,
    });

    const scored = chunks.map((chunk) => {
      const lower = chunk.content.toLowerCase();
      const hits = words.reduce((acc, w) => acc + (lower.split(w).length - 1), 0);
      return { content: chunk.content, hits };
    });

    return scored
      .sort((a, b) => b.hits - a.hits)
      .slice(0, topN)
      .map((c) => c.content);
  }
}
