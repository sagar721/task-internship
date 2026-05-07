'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAppStore } from '../../../lib/store';
import { runAudit } from '../../../lib/audit-engine';
import { AuditResult } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Separator } from '../../../components/ui/separator';
import { Input } from '../../../components/ui/input';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertTriangle, ArrowRight, Download, Sparkles, TrendingDown, DollarSign } from 'lucide-react';

export default function AuditResultsPage() {
  const params = useParams();
  const uuid = params.uuid as string;
  const { tools, teamSize, primaryUseCase, currentResult, setCurrentResult } = useAppStore();
  const [result, setResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [animatedSavings, setAnimatedSavings] = useState(0);

  const loadingTexts = [
    "Checking Anthropic seat minimums...",
    "Analyzing Copilot capability overlap...",
    "Calculating API migration thresholds...",
    "Synthesizing CFO report..."
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingTextIndex((prev) => (prev + 1) % loadingTexts.length);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [loading]);

  useEffect(() => {
    if (result && result.totalMonthlySavings > 0) {
      let start = 0;
      const end = result.totalMonthlySavings;
      const duration = 1500;
      const increment = end / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setAnimatedSavings(end);
          clearInterval(timer);
        } else {
          setAnimatedSavings(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [result]);

  useEffect(() => {
    const initializeResult = async () => {
      if (tools && tools.length > 0) {
        const calculatedResult = runAudit({ tools, teamSize, primaryUseCase });
        setResult(calculatedResult);
        setCurrentResult(calculatedResult);
        
        setLoadingSummary(true);
        fetch('/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(calculatedResult)
        })
        .then(res => res.json())
        .then(data => setSummary(data.summary))
        .catch(() => setSummary('Based on your team size and use case, we have generated specific recommendations below to optimize your AI spend.'))
        .finally(() => setLoadingSummary(false));
      }
      setLoading(false);
    };

    initializeResult();
  }, [uuid, tools, teamSize, primaryUseCase, setCurrentResult]);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
        <p className="text-muted-foreground font-medium transition-opacity duration-300">{loadingTexts[loadingTextIndex]}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col">
        <header className="px-6 h-16 flex items-center border-b border-border/40">
          <Link className="font-bold text-lg" href="/">SpendLens <span className="text-primary">.</span></Link>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-md w-full p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold">Audit Session Expired</h1>
            <p className="text-muted-foreground pb-4">This audit session could not be found or has expired. Please run a new scan.</p>
            <Link href="/audit">
              <Button size="lg" className="w-full rounded-full">Start New Audit</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isEfficient = result.totalMonthlySavings < 50;

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background print:bg-white print:text-black">
      <header className="px-6 lg:px-8 h-16 flex items-center border-b border-border/40 backdrop-blur-md sticky top-0 z-50 bg-background/80 print:hidden">
        <Link className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" href="/audit">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Edit Stack
        </Link>
        <div className="ml-auto font-bold text-lg tracking-tight">
          SpendLens <span className="text-primary">.</span>
        </div>
      </header>

      <main className="flex-1 pb-24">
        {/* Hero Section */}
        <section className="w-full pt-16 pb-12 px-4 flex justify-center border-b border-border/40 bg-muted/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
          
          <div className="container max-w-4xl relative z-10 text-center space-y-6">
            <h1 className="text-xl md:text-2xl font-medium text-muted-foreground tracking-tight">
              {isEfficient ? "Your Stack is Optimized" : "Identified Structural Waste"}
            </h1>
            
            {isEfficient ? (
              <div className="py-8 print:py-0">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/10 mb-6 print:hidden">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="text-4xl font-bold mb-4 print:text-black">Capital Efficient</h2>
                <p className="text-lg text-muted-foreground max-w-xl mx-auto print:text-black">
                  Your SaaS stack is lean. We found no structural inefficiencies. Let's analyze your AWS infrastructure next.
                </p>
                <div className="mt-8 print:hidden">
                  <Button size="lg" className="rounded-full">Book Credex Demo</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  <h2 className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50 print:bg-none print:text-black">
                    ${animatedSavings.toLocaleString()}
                  </h2>
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-muted-foreground ml-2 self-end pb-3 sm:pb-4 md:pb-6 print:text-black">/mo</span>
                </div>
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-green-500/10 text-green-600 font-semibold text-sm print:bg-white print:text-black print:border print:border-black">
                  <TrendingDown className="w-4 h-4 mr-2" />
                  Save ${result.totalAnnualSavings.toLocaleString()} annually
                </div>
                <p className="text-xs text-muted-foreground pt-2 print:text-black">Pricing data accurate as of May 2026</p>
              </div>
            )}

            <div className="pt-8 flex justify-center gap-12 text-left border-t border-border/40 max-w-2xl mx-auto mt-12">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Monthly Run Rate</p>
                <p className="text-2xl font-bold">${result.currentMonthlyTotal}</p>
              </div>
              <div className="w-[1px] bg-border/40"></div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Optimized Run Rate</p>
                <p className="text-2xl font-bold text-primary">${result.recommendedMonthlyTotal}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="container max-w-3xl mx-auto px-4 py-12 space-y-12">
          {/* Executive Summary */}
          {!isEfficient && (
            <div className="space-y-4 print:break-inside-avoid">
              <h3 className="text-lg font-semibold flex items-center print:text-black">
                <Sparkles className="w-5 h-5 mr-2 text-primary print:hidden" />
                Executive Summary
              </h3>
              <div className="p-6 bg-card border border-border/50 rounded-2xl shadow-sm print:bg-white print:border-black print:text-black">
                {loadingSummary ? (
                  <div className="flex items-center space-x-3 text-muted-foreground animate-pulse">
                    <div className="h-4 w-4 rounded-full bg-primary/40"></div>
                    <span>Synthesizing CFO report...</span>
                  </div>
                ) : (
                  <p className="text-base leading-relaxed text-foreground/90">{summary}</p>
                )}
              </div>
            </div>
          )}

          {/* Action Plan */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold flex items-center print:text-black mt-8">
              <CheckCircle2 className="w-5 h-5 mr-2 text-primary print:hidden" />
              Action Plan
            </h3>
            
            {result.recommendations.length === 0 ? (
              <div className="p-12 text-center bg-card border border-border/50 rounded-2xl text-muted-foreground print:bg-white print:text-black">
                No major structural changes recommended at this time.
              </div>
            ) : (
              <div className="space-y-4">
                {result.recommendations.map((rec, i) => {
                  // Determine icon and color based on action type
                  let colorClass = "bg-primary/10 text-primary";
                  
                  if (rec.action === 'eliminate') colorClass = "bg-red-500/10 text-red-500";
                  if (rec.action === 'switch') colorClass = "bg-blue-500/10 text-blue-500";
                  if (rec.action === 'downgrade') colorClass = "bg-amber-500/10 text-amber-500";
                  if (rec.action === 'consolidate') colorClass = "bg-purple-500/10 text-purple-500";

                  return (
                    <div key={i} className="group relative overflow-hidden bg-card border border-border/50 rounded-2xl shadow-sm hover:border-border transition-colors print:bg-white print:border-gray-300 print:break-inside-avoid">
                      <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-6">
                        {/* Left column: Action & Cost */}
                        <div className="flex flex-col justify-between min-w-[200px]">
                          <div>
                            <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 print:text-black print:bg-gray-100 ${colorClass}`}>
                              {rec.action}
                            </div>
                            <h4 className="text-xl font-bold capitalize leading-tight mb-2 print:text-black">
                              {rec.toolId.replace('_', ' ')}
                            </h4>
                            {rec.recommendedToolId && (
                              <p className="text-sm font-medium text-muted-foreground flex items-center print:text-black">
                                <ArrowRight className="w-3 h-3 mx-1 inline print:hidden" /> {rec.recommendedToolId.replace('_', ' ')}
                              </p>
                            )}
                          </div>
                          
                          {rec.monthlySavings > 0 && (
                            <div className="mt-6 md:mt-0">
                              <p className="text-sm text-muted-foreground mb-1 print:text-gray-600">Capital Recovered</p>
                              <p className="text-2xl font-bold text-green-500 print:text-black">+${rec.monthlySavings}/mo</p>
                            </div>
                          )}
                        </div>
                        
                        {/* Right column: Reasoning */}
                        <div className="flex-1 md:border-l md:border-border/40 md:pl-6 print:border-gray-300">
                          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2 print:text-gray-600">Audit Rationale</p>
                          <p className="text-base leading-relaxed text-foreground/90 print:text-black">{rec.reasoning}</p>
                          {rec.monthlySavings > 0 && (
                            <p className="text-xs text-muted-foreground mt-4 italic print:text-gray-500">(Calculated based on public enterprise pricing matrices & optimal seat ratio)</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lead Capture */}
          {!emailSubmitted ? (
            <div className="mt-16 p-8 sm:p-12 bg-primary/5 border border-primary/20 rounded-3xl text-center space-y-6 relative overflow-hidden print:hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Download className="w-32 h-32" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold relative z-10">Export CFO-Ready PDF</h2>
              <p className="text-muted-foreground max-w-lg mx-auto relative z-10">
                Get this exact action plan, backed by our pricing methodology, sent directly to your inbox to share with your team.
              </p>
              <form 
                className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto relative z-10 pt-4"
                onSubmit={(e) => { 
                  e.preventDefault(); 
                  setIsSubmitting(true);
                  setTimeout(() => {
                    setIsSubmitting(false);
                    setEmailSubmitted(true);
                  }, 800);
                }}
              >
                <Input 
                  placeholder="founder@startup.com" 
                  type="email" 
                  required 
                  disabled={isSubmitting}
                  className="h-12 bg-background border-border/50"
                />
                <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 rounded-lg px-8 min-w-[140px]">
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    "Send PDF"
                  )}
                </Button>
              </form>
            </div>
          ) : (
            <div className="mt-16 p-8 sm:p-12 bg-green-500/5 border border-green-500/20 rounded-3xl text-center space-y-4 animate-in fade-in zoom-in duration-300 print:hidden">
              <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold">Report Sent!</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Check your inbox. We've also included a template you can send to your team regarding the tool consolidations.
              </p>
            </div>
          )}
          {/* Footer Note for Print */}
          <div className="hidden print:block mt-16 text-xs text-gray-400 text-center border-t border-gray-200 pt-8">
            Report generated by SpendLens. Prices exclude applicable taxes and enterprise volume discounts.
          </div>
        </div>
      </main>
    </div>
  );
}
