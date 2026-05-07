import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { AuditResult } from '../../../types';

export async function POST(req: Request) {
  try {
    const auditResult: AuditResult = await req.json();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      // Mock successful save if no DB configured
      console.log('No Supabase credentials. Mock saving audit.');
      return NextResponse.json({ id: crypto.randomUUID() });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from('audits')
      .insert([
        {
          tools_json: auditResult.input.tools,
          result_json: auditResult.recommendations,
          total_monthly_savings: auditResult.totalMonthlySavings,
          use_case: auditResult.input.primaryUseCase,
          team_size: auditResult.input.teamSize,
          // Extract basic IP for rate limit logic
          ip_hash: req.headers.get('x-forwarded-for') || 'unknown',
        }
      ])
      .select('id')
      .single();

    if (error) throw error;

    return NextResponse.json({ id: data.id });
  } catch (error) {
    console.error('Audit Save Error:', error);
    return NextResponse.json({ error: 'Failed to save audit' }, { status: 500 });
  }
}
