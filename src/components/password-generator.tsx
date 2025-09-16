'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateStrongPassword } from '@/ai/flows/generate-strong-password';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Copy, Loader2 } from 'lucide-react';

const formSchema = z.object({
  length: z.number().min(8).max(128),
  includeLowercase: z.boolean(),
  includeUppercase: z.boolean(),
  includeNumbers: z.boolean(),
  includeSymbols: z.boolean(),
}).refine(data => data.includeLowercase || data.includeUppercase || data.includeNumbers || data.includeSymbols, {
  message: "At least one character type must be selected",
  path: ["includeLowercase"],
});

type FormData = z.infer<typeof formSchema>;

export function PasswordGenerator() {
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const { control, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      length: 16,
      includeLowercase: true,
      includeUppercase: true,
      includeNumbers: true,
      includeSymbols: true,
    },
  });

  const lengthValue = watch('length');

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setGeneratedPassword('');
    try {
      const result = await generateStrongPassword(data);
      setGeneratedPassword(result.password);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error Generating Password',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedPassword) {
      navigator.clipboard.writeText(generatedPassword);
      toast({
        title: 'Copied!',
        description: 'Password copied to clipboard.',
      });
    }
  };

  return (
    <div className="flex justify-center">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>AI Password Generator</CardTitle>
            <CardDescription>Create strong, unique passwords with custom criteria.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <div className="relative">
                <Input value={generatedPassword} readOnly placeholder="Your generated password will appear here" className="pr-10 text-lg h-12" />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1.5 top-1.5 h-9 w-9" onClick={copyToClipboard} disabled={!generatedPassword}>
                  <Copy className="h-5 w-5" />
                </Button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="length">Password Length</Label>
                  <span className="font-bold text-primary">{lengthValue}</span>
                </div>
                <Controller
                  name="length"
                  control={control}
                  render={({ field }) => (
                    <Slider
                      id="length"
                      min={8}
                      max={128}
                      step={1}
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                    />
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <Label htmlFor="includeLowercase">Lowercase (a-z)</Label>
                  <Controller name="includeLowercase" control={control} render={({ field }) => <Switch id="includeLowercase" checked={field.value} onCheckedChange={field.onChange} />} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <Label htmlFor="includeUppercase">Uppercase (A-Z)</Label>
                  <Controller name="includeUppercase" control={control} render={({ field }) => <Switch id="includeUppercase" checked={field.value} onCheckedChange={field.onChange} />} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <Label htmlFor="includeNumbers">Numbers (0-9)</Label>
                  <Controller name="includeNumbers" control={control} render={({ field }) => <Switch id="includeNumbers" checked={field.value} onCheckedChange={field.onChange} />} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <Label htmlFor="includeSymbols">Symbols (!@#)</Label>
                  <Controller name="includeSymbols" control={control} render={({ field }) => <Switch id="includeSymbols" checked={field.value} onCheckedChange={field.onChange} />} />
                </div>
              </div>
              {errors.includeLowercase && <p className="text-sm text-destructive">{errors.includeLowercase.message}</p>}
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Password
              </Button>
            </CardFooter>
          </form>
        </Card>
    </div>
  );
}
