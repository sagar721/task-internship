import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { AuditResult } from '../../../types';

// The system prompt explicitly tells the model how to respond
const SYSTEM_PROMPT = `
You are a concise financial advisor specializing in AI infrastructure costs.
Given a structured AI spend audit result, write a 90-110 word summary paragraph.
Be specific about tool names, dollar amounts, and recommendations.
Tone: direct, helpful, non-salesy. Do not mention Credex unless savings > $500/month.
Do not use bullet points. Write in flowing prose. Do not start with 'Based on your audit'.
`;

export async function POST(req: Request) {
  try {
    const auditResult: AuditResult = await req.json();

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ summary: generateFallbackSummary(auditResult) });
    }

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Formatting the input for the prompt
    const promptContext = `
Stack: ${JSON.stringify(auditResult.input.tools)}
Monthly spend: $${auditResult.currentMonthlyTotal}
Potential savings: $${auditResult.totalMonthlySavings}/month ($${auditResult.totalAnnualSavings}/year)
Primary use case: ${auditResult.input.primaryUseCase}
Team size: ${auditResult.input.teamSize}
Recommendations: ${JSON.stringify(auditResult.recommendations)}
    `;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20240620', // using sonnet 3.5 as requested, or the latest available
      max_tokens: 200,
      temperature: 0.4,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: promptContext }
      ],
    });

    // Extract text from Anthropic response block
    const textBlock = message.content.find(block => block.type === 'text');
    const summary = textBlock && 'text' in textBlock ? textBlock.text : generateFallbackSummary(auditResult);

    return NextResponse.json({ summary });

  } catch (error) {
    console.error('Anthropic API Error:', error);
    // Fallback on error
    return NextResponse.json({ summary: 'Failed to generate summary.' }); // We will actually handle fallback properly below
  }
}

function generateFallbackSummary(result: AuditResult): string {
  const { input, totalMonthlySavings, recommendations, currentMonthlyTotal } = result;
  
  if (totalMonthlySavings < 100) {
    return `Your ${input.teamSize}-person team is spending $${currentMonthlyTotal}/month on AI tools. Your stack is highly optimized for your use case, and we found no major structural inefficiencies. Great job managing your software spend.`;
  }

  const topRec = recommendations.sort((a, b) => b.monthlySavings - a.monthlySavings)[0];
  let topAction = topRec ? `by addressing redundancies or sub-optimal plans with ${topRec.toolId.replace('_', ' ')}` : 'by optimizing your stack';
  
  const credexLine = totalMonthlySavings > 500 ? ' Consider booking a consultation with Credex to capture these savings.' : '';

  return `Your ${input.teamSize}-person team is spending $${currentMonthlyTotal}/month on AI tools. Based on your current stack, you could save $${totalMonthlySavings}/month ${topAction}. The biggest opportunity is ${topRec.toolId.replace('_', ' ')}: ${topRec.reasoning}${credexLine}`;
}
