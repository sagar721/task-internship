'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ToolForm } from '../../components/audit/ToolForm';
import { useAppStore } from '../../lib/store';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { PRICING_DATA } from '../../data/pricing';
import { UseCase } from '../../types';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function AuditFormPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const { tools, addTool, removeTool, teamSize, setTeamSize, primaryUseCase, setPrimaryUseCase, resetForm } = useAppStore();

  const loadExampleStack = () => {
    resetForm();
    addTool({ id: uuidv4(), tool: 'chatgpt', planId: 'chatgpt_team', seats: 10, monthlySpend: 300 });
    addTool({ id: uuidv4(), tool: 'claude', planId: 'claude_pro', seats: 3, monthlySpend: 60 });
    addTool({ id: uuidv4(), tool: 'github_copilot', planId: 'copilot_business', seats: 10, monthlySpend: 190 });
    addTool({ id: uuidv4(), tool: 'cursor', planId: 'cursor_pro', seats: 5, monthlySpend: 100 });
    setTeamSize(10);
    setPrimaryUseCase('coding');
    setStep(2);
  };

  const handleNext = () => {
    if (step === 1 && tools.length > 0) {
      setStep(2);
    } else if (step === 2) {
      handleRunAudit();
    }
  };

  const handleRunAudit = async () => {
    const tempId = crypto.randomUUID();
    router.push(`/audit/${tempId}`);
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <header className="px-6 lg:px-8 h-16 flex items-center border-b border-border/40 backdrop-blur-md sticky top-0 z-50 bg-background/80">
        <Link className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" href="/">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
        <div className="ml-auto font-bold text-lg tracking-tight">
          SpendLens <span className="text-primary">.</span>
        </div>
      </header>

      <main className="flex-1 flex justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl">
          <div className="mb-10 text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">Audit Your AI Stack</h1>
            
            <div className="flex justify-center items-center space-x-2 text-sm font-medium">
              <div className={`flex items-center ${step === 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center mr-2 text-xs ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>1</div>
                Stack Inventory
              </div>
              <div className="w-8 h-[1px] bg-border mx-2"></div>
              <div className={`flex items-center ${step === 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center mr-2 text-xs ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>2</div>
                Team Context
              </div>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-border/50 bg-muted/20 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-semibold flex items-center">
                      Add Tool
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">Select the AI tools and APIs your team currently pays for.</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadExampleStack} className="text-primary border-primary/20 hover:bg-primary/10">
                    <Zap className="w-4 h-4 mr-2" /> Quick Load Example Stack
                  </Button>
                </div>
                <div className="p-6">
                  <ToolForm onAddTool={addTool} />
                </div>
              </div>

              {tools.length > 0 && (
                <div className="bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border/50 bg-muted/20 flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-semibold">Current Stack</h2>
                      <p className="text-sm text-muted-foreground mt-1">{tools.length} tool(s) recorded.</p>
                    </div>
                  </div>
                  <div className="p-0">
                    <ul className="divide-y divide-border/50">
                      {tools.map((t) => {
                        const planName = PRICING_DATA.find((p) => p.planId === t.planId)?.planName;
                        
                        return (
                          <li key={t.id} className="flex justify-between items-center p-4 hover:bg-muted/10 transition-colors">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold uppercase text-xs mr-4">
                                {t.tool.substring(0, 2)}
                              </div>
                              <div>
                                <p className="font-semibold capitalize text-foreground">{t.tool.replace('_', ' ')} <span className="text-muted-foreground font-normal ml-1">— {planName}</span></p>
                                <p className="text-sm text-muted-foreground mt-0.5">{t.seats} seat(s) • <span className="font-medium text-foreground">${t.monthlySpend}/mo</span></p>
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => removeTool(t.id)} className="text-red-500 hover:text-red-600 hover:bg-red-500/10">
                              Remove
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button 
                  onClick={handleNext} 
                  disabled={tools.length === 0}
                  size="lg"
                  className="rounded-full px-8"
                >
                  Continue to Context
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-border/50 bg-muted/20">
                  <h2 className="text-xl font-semibold">Team Context</h2>
                  <p className="text-sm text-muted-foreground mt-1">We need to understand your scale to calculate accurate redundancies.</p>
                </div>
                <div className="p-6 space-y-8">
                  <div className="space-y-3">
                    <Label htmlFor="teamSize" className="text-base">Total Team Headcount</Label>
                    <p className="text-sm text-muted-foreground pb-2">How many employees are at your company?</p>
                    <Input 
                      type="number" 
                      id="teamSize" 
                      min={1} 
                      value={teamSize} 
                      className="h-12 text-lg"
                      onChange={(e) => setTeamSize(parseInt(e.target.value) || 1)} 
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                      <Label htmlFor="primaryUseCase" className="text-base">Primary AI Use Case</Label>
                      <span className="text-xs text-muted-foreground italic hidden sm:inline-block">We use this to determine optimal redundancy baselines</span>
                    </div>
                    <p className="text-sm text-muted-foreground pb-2">What is the main driver of your AI spend?</p>
                    <Select value={primaryUseCase} onValueChange={(val) => setPrimaryUseCase(val as UseCase)}>
                      <SelectTrigger className="h-12 text-base">
                        <SelectValue placeholder="Select primary use case" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="coding">Software Engineering / Coding</SelectItem>
                        <SelectItem value="writing">Content / Copywriting</SelectItem>
                        <SelectItem value="data_analysis">Data Analysis</SelectItem>
                        <SelectItem value="research">Research & Strategy</SelectItem>
                        <SelectItem value="mixed">Mixed / General Purpose</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <Button variant="ghost" onClick={() => setStep(1)} className="text-muted-foreground">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleNext} size="lg" className="rounded-full px-8 bg-primary text-primary-foreground">
                  <ShieldCheck className="mr-2 h-5 w-5" />
                  Generate Audit Report
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
