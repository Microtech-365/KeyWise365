'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { analyzePasswordStrength, AnalyzePasswordStrengthOutput } from '@/ai/flows/analyze-password-strength';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  password: z.string().min(1, 'Please enter a password to analyze.'),
});

type FormData = z.infer<typeof formSchema>;

export function StrengthAnalyzer() {
  const [analysis, setAnalysis] = useState<AnalyzePasswordStrengthOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzePasswordStrength(data);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error Analyzing Password',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const getStrengthProps = (score: number | null) => {
    if (score === null) return { color: "bg-muted", text: "Awaiting analysis", icon: <ShieldQuestion className="h-5 w-5 text-muted-foreground" /> };
    if (score < 40) return { color: "bg-red-500", text: "Weak", icon: <ShieldAlert className="h-5 w-5 text-red-500" /> };
    if (score < 75) return { color: "bg-yellow-500", text: "Moderate", icon: <ShieldCheck className="h-5 w-5 text-yellow-500" /> };
    return { color: "bg-green-500", text: "Strong", icon: <ShieldCheck className="h-5 w-5 text-green-500" /> };
  };

  const strengthProps = getStrengthProps(analysis?.riskScore ?? null);

  return (
    <div className="flex justify-center">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>AI Password Strength Analyzer</CardTitle>
            <CardDescription>Check the strength of your passwords and get improvement tips.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password to Analyze</Label>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>
              {analysis && (
                <div className="space-y-4 rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {strengthProps.icon}
                            <span className="font-semibold">{strengthProps.text}</span>
                        </div>
                        <span className="font-bold text-primary">{analysis.riskScore}/100</span>
                    </div>
                  <Progress value={analysis.riskScore} className="h-2 [&>div]:bg-none" style={{'--progress-color': strengthProps.color} as React.CSSProperties} >
                     <div className={cn("h-full w-full flex-1 transition-all", strengthProps.color)} style={{ transform: `translateX(-${100 - (analysis.riskScore || 0)}%)` }} />
                  </Progress>
                  <div>
                    <h4 className="font-semibold mb-2">Suggestions:</h4>
                    <p className="text-sm text-muted-foreground">{analysis.suggestions}</p>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Analyze
              </Button>
            </CardFooter>
          </form>
        </Card>
    </div>
  );
}
