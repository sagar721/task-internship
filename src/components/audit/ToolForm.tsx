'use client';

import { useState } from 'react';
import { useForm as useRHF } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { ToolId, AuditInputTool } from '../../types';
import { PRICING_DATA, TOOLS } from '../../data/pricing';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';

const toolFormSchema = z.object({
  tool: z.string().min(1, 'Please select a tool'),
  planId: z.string().min(1, 'Please select a plan'),
  seats: z.number().min(1, 'Must have at least 1 seat'),
  monthlySpend: z.number().min(0, 'Spend cannot be negative'),
});

interface ToolFormProps {
  onAddTool: (tool: AuditInputTool) => void;
}

export function ToolForm({ onAddTool }: ToolFormProps) {
  const [selectedTool, setSelectedTool] = useState<ToolId | null>(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useRHF<z.infer<typeof toolFormSchema>>({
    resolver: zodResolver(toolFormSchema),
    defaultValues: {
      tool: "",
      planId: "",
      seats: 1,
      monthlySpend: 0,
    }
  });

  // eslint-disable-next-line
  const toolWatch = watch('tool') as ToolId;
  // eslint-disable-next-line
  const planWatch = watch('planId');
  // eslint-disable-next-line
  const seatsWatch = watch('seats');

  // When tool changes, reset plan
  if (toolWatch && toolWatch !== selectedTool) {
    setSelectedTool(toolWatch);
    setValue('planId', '');
    setValue('monthlySpend', 0);
  }

  // When plan or seats change, calculate default spend if per_seat
  const calculateDefaultSpend = (planId: string, seats: number) => {
    const plan = PRICING_DATA.find((p) => p.planId === planId);
    if (plan && plan.pricingModel === 'per_seat') {
      setValue('monthlySpend', plan.pricePerSeatMonthly * seats);
    }
  };

  const handlePlanChange = (value: string) => {
    setValue('planId', value);
    calculateDefaultSpend(value, seatsWatch);
  };

  const handleSeatsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seats = parseInt(e.target.value) || 1;
    setValue('seats', seats);
    calculateDefaultSpend(planWatch, seats);
  };

  const onSubmit = (values: z.infer<typeof toolFormSchema>) => {
    onAddTool({
      id: uuidv4(),
      tool: values.tool as ToolId,
      planId: values.planId,
      seats: values.seats,
      monthlySpend: values.monthlySpend,
    });
    reset();
    setSelectedTool(null);
  };

  const availablePlans = PRICING_DATA.filter((p) => p.tool === selectedTool);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Add AI Tool</CardTitle>
        <CardDescription>Select the tool, your current plan, and what you spend.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tool">Tool</Label>
            <Select onValueChange={(val) => setValue('tool', val as string)} value={toolWatch || ""}>
              <SelectTrigger>
                <SelectValue placeholder="Select a tool" />
              </SelectTrigger>
              <SelectContent>
                {TOOLS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.tool && <p className="text-sm text-red-500">{errors.tool.message}</p>}
          </div>

          {selectedTool && (
            <div className="space-y-2">
              <Label htmlFor="planId">Plan</Label>
              <Select onValueChange={(val) => handlePlanChange(val as string)} value={planWatch || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Select plan tier" />
                </SelectTrigger>
                <SelectContent>
                  {availablePlans.map((p) => (
                    <SelectItem key={p.planId} value={p.planId}>{p.planName} {p.pricingModel === 'per_seat' ? `($${p.pricePerSeatMonthly}/seat)` : '(Variable)'}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.planId && <p className="text-sm text-red-500">{errors.planId.message}</p>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="seats">Number of Seats</Label>
              <Input type="number" id="seats" min={1} {...register('seats', { valueAsNumber: true })} onChange={handleSeatsChange} />
              {errors.seats && <p className="text-sm text-red-500">{errors.seats.message}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="monthlySpend">Monthly Spend ($)</Label>
              <Input type="number" id="monthlySpend" min={0} step="0.01" {...register('monthlySpend', { valueAsNumber: true })} />
              {errors.monthlySpend && <p className="text-sm text-red-500">{errors.monthlySpend.message}</p>}
            </div>
          </div>

          <Button type="submit" className="w-full mt-4">Add Tool to Stack</Button>
        </form>
      </CardContent>
    </Card>
  );
}
