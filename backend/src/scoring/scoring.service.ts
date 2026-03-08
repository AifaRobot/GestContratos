import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

const LLM_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = 'gpt-4o-mini';

@Injectable()
export class ScoringService {
  constructor(private readonly prisma: PrismaService) {}

  async scoreLead(leadId: number): Promise<{ score: number; reason: string }> {
    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
      include: { activities: { orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!lead) throw new NotFoundException('Lead not found');

    const activitiesSummary = lead.activities
      .map((a) => `- [${a.type}] ${a.content}`)
      .join('\n') || '(no activities yet)';

    const prompt = `You are a sales scoring assistant. Analyze the following lead and return ONLY a valid JSON object with "score" (integer 0-100) and "reason" (short string explanation). Do not add any text before or after the JSON.

Lead data:
- Name: ${lead.fullName}
- Company: ${lead.company ?? 'unknown'}
- Email: ${lead.email ?? 'unknown'}
- Phone: ${lead.phone ?? 'unknown'}
- Current stage: ${lead.stage}
- Notes: ${lead.notes ?? 'none'}

Recent activities:
${activitiesSummary}

Scoring criteria:
- 80-100: High conversion probability (qualified, in proposal/negotiation)
- 50-79: Medium probability (contacted, some engagement)
- 0-49: Low probability (new, no engagement)

JSON:`;

    let score = this.ruleBasedScore(lead);
    let reason = 'Score calculado por etapa y actividad';

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(LLM_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 150,
        }),
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        const text: string = data?.choices?.[0]?.message?.content ?? '{}';
        const match = text.match(/\{[\s\S]*?\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          const llmScore = Number(parsed.score);
          if (llmScore >= 0 && llmScore <= 100) {
            score = Math.round(llmScore);
            reason = String(parsed.reason || reason);
          }
        }
      }
    } catch {
      // LLM unavailable — rule-based score already set above
    }

    // Persist score to DB
    await this.prisma.lead.update({
      where: { id: leadId },
      data: { score, scoreReason: reason },
    });

    return { score, reason };
  }

  private ruleBasedScore(lead: any): number {
    const stageScores: Record<string, number> = {
      NEW: 10,
      CONTACTED: 25,
      QUALIFIED: 45,
      PROPOSAL: 65,
      NEGOTIATION: 80,
      CLOSED_WON: 100,
      CLOSED_LOST: 0,
    };
    const base = stageScores[lead.stage] ?? 20;
    const activityBonus = Math.min(15, (lead.activities?.length ?? 0) * 3);
    return Math.min(100, base + activityBonus);
  }
}
