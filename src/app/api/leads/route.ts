import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

export async function POST(req: Request) {
  try {
    const { email, company, role, teamSize, auditId } = await req.json();

    // Spam prevention honeypot (if sent from client)
    const { website } = await req.json().catch(() => ({ website: '' }));
    if (website) {
      return NextResponse.json({ success: true }); // Silently drop
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendKey = process.env.RESEND_API_KEY;

    // 1. Save to Supabase
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      await supabase.from('leads').insert([{
        audit_id: auditId,
        email,
        company,
        role,
        team_size: teamSize
      }]);
    } else {
      console.log('No Supabase credentials. Lead not saved.');
    }

    // 2. Send Email via Resend
    if (resendKey) {
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: 'SpendLens <hello@spendlens.app>',
        to: email,
        subject: 'Your SpendLens AI Audit Report',
        text: `Here is your SpendLens AI Audit Report.\n\nView it here: https://spendlens.app/audit/${auditId}\n\nThanks,\nThe SpendLens Team`,
      });
    } else {
      console.log('No Resend credentials. Email not sent.');
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Lead Capture Error:', error);
    return NextResponse.json({ error: 'Failed to capture lead' }, { status: 500 });
  }
}
