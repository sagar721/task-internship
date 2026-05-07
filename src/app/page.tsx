import Link from 'next/link';
import { Button } from '../components/ui/button';
import { ArrowRight, Calculator, RefreshCw, ShieldCheck, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-[100dvh] bg-background selection:bg-primary/30">
      <header className="px-6 lg:px-8 h-16 flex items-center border-b border-border/40 backdrop-blur-md sticky top-0 z-50 bg-background/80">
        <Link className="flex items-center justify-center font-bold text-xl tracking-tight" href="/">
          SpendLens <span className="text-primary ml-1">.</span>
        </Link>
        <nav className="ml-auto flex gap-6">
          <Link className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" href="/audit">
            Run Audit
          </Link>
        </nav>
      </header>
      
      <main className="flex-1 flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full relative overflow-hidden py-24 lg:py-32 xl:py-48 flex justify-center border-b border-border/40">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
          
          <div className="container relative z-10 px-4 md:px-6 flex flex-col items-center text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 backdrop-blur-sm">
              <Zap className="h-4 w-4 mr-2" />
              The deterministic AI spend auditor
            </div>
            
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl max-w-4xl bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
              Stop overpaying for your AI stack.
            </h1>
            
            <p className="mx-auto max-w-[650px] text-muted-foreground md:text-xl pt-6 leading-relaxed">
              Startups are systematically burning capital on redundant tools, shadow IT, and mis-sized enterprise tiers. We find the structural waste in 90 seconds.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-10 w-full sm:w-auto">
              <Link href="/audit" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base font-semibold rounded-full group transition-all">
                  Run Free Audit
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="https://github.com/yourusername/spendlens" className="w-full sm:w-auto" target="_blank">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base font-semibold rounded-full bg-background/50 backdrop-blur-sm">
                  View Architecture
                </Button>
              </Link>
            </div>
            
            <div className="pt-16 pb-8 flex items-center justify-center space-x-8 opacity-60 grayscale">
              <span className="font-semibold text-lg tracking-tight">Anthropic</span>
              <span className="font-semibold text-lg tracking-tight">OpenAI</span>
              <span className="font-semibold text-lg tracking-tight">GitHub</span>
              <span className="font-semibold text-lg tracking-tight">Cursor</span>
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section className="w-full py-24 lg:py-32 flex justify-center">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">The "Aha!" Moment for CFOs</h2>
              <p className="max-w-[700px] text-muted-foreground md:text-xl">
                We don't use LLMs to guess your savings. SpendLens uses a deterministic rules engine cross-referenced against live pricing data.
              </p>
            </div>
            
            <div className="grid w-full grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col space-y-4 p-8 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Redundancy Detection</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Paying for both Cursor and GitHub Copilot? Claude Pro and ChatGPT Team? We instantly detect structural overlap based on your primary use case.
                </p>
              </div>
              
              <div className="flex flex-col space-y-4 p-8 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <Calculator className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Tier Optimization</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We calculate whether you actually meet the minimum seat thresholds for your Enterprise/Team plans, or if you're overpaying for administrative bloat.
                </p>
              </div>
              
              <div className="flex flex-col space-y-4 p-8 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Defensible Math</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every recommendation is backed by a verifiable reason. No hallucinations, no generic advice. Just actionable capital recovery.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-24 lg:py-32 bg-primary/5 flex justify-center border-t border-border/40">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-6 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">Ready to recover your capital?</h2>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                The audit takes less than two minutes. See exactly what you could be saving today. No signup required.
              </p>
              <div className="pt-6">
                <Link href="/audit">
                  <Button size="lg" className="h-14 px-10 text-lg font-semibold rounded-full group">
                    Start Free Audit
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="flex flex-col md:flex-row py-8 w-full items-center justify-between px-6 md:px-8 border-t border-border/40 bg-background">
        <p className="text-sm text-muted-foreground">© 2026 SpendLens. Built for the Credex MVP Challenge.</p>
        <nav className="flex gap-6 mt-4 md:mt-0">
          <Link className="text-sm text-muted-foreground hover:text-foreground transition-colors" href="/audit">
            Run Audit
          </Link>
          <Link className="text-sm text-muted-foreground hover:text-foreground transition-colors" href="https://github.com/yourusername/spendlens">
            Source Code
          </Link>
        </nav>
      </footer>
    </div>
  );
}
