
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BarChart2, Search, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { assessCreditRisk, type CreditRiskInput, type CreditRiskOutput } from '@/ai/flows/credit-score-flow';
import type { User as AppUser, Order } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { differenceInMonths } from 'date-fns';

export default function CreditScoringPage() {
  const { toast } = useToast();
  const [borrowerId, setBorrowerId] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [assessment, setAssessment] = React.useState<CreditRiskOutput | null>(null);

  const riskLevelVariant: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
    'Low': 'default',
    'Medium': 'secondary',
    'High': 'destructive',
    'Very High': 'destructive',
  };

  const riskLevelProgressColor = {
      'Low': 'bg-green-500',
      'Medium': 'bg-yellow-500',
      'High': 'bg-orange-500',
      'Very High': 'bg-red-500',
  }

  const handleAssessRisk = async () => {
    if (!borrowerId.trim()) {
      toast({ title: 'User ID required', description: 'Please enter a borrower\'s user ID.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setAssessment(null);

    try {
      const allUsers: AppUser[] = JSON.parse(localStorage.getItem('users') || '[]');
      const allOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
      
      const borrower = allUsers.find(u => u.id === borrowerId);

      if (!borrower) {
        toast({ title: 'User Not Found', description: `No user exists with the ID "${borrowerId}".`, variant: 'destructive' });
        setIsLoading(false);
        return;
      }
      
      // Prepare mock history data for the AI flow
      const userOrders = allOrders.filter(o => o.buyerId === borrowerId);
      const transactionHistory = userOrders.length > 0
        ? `User has completed ${userOrders.length} orders. Last order was on ${new Date(userOrders[0].date).toLocaleDateString()}.`
        : 'No transaction history found.';

      const loanHistory = borrower.loans && borrower.loans.length > 0
        ? `User has ${borrower.loans.length} loans. ${borrower.loans.filter(l => l.status === 'paid').length} are fully paid.`
        : 'No loan history found.';
        
      // Mock creation date for time on platform - a real app would store this
      const timeOnPlatform = differenceInMonths(new Date(), new Date(new Date().setMonth(new Date().getMonth() - (Math.floor(Math.random()*12) + 1)) ));

      const input: CreditRiskInput = {
        userId: borrower.id,
        kycStatus: borrower.kyc?.status || 'unverified',
        timeOnPlatformInMonths: timeOnPlatform,
        transactionHistory,
        loanHistory,
      };

      const result = await assessCreditRisk(input);
      setAssessment(result);

    } catch (error) {
      console.error(error);
      toast({ title: 'Assessment Failed', description: 'An error occurred while assessing the risk.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Credit Scoring</h1>
      <Card>
        <CardHeader>
          <CardTitle>Assess Borrower Risk</CardTitle>
          <CardDescription>Enter a User ID to get an AI-powered credit risk assessment.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 max-w-lg">
            <div className="flex-grow space-y-2">
              <Label htmlFor="borrower-id">Borrower User ID</Label>
              <Input
                id="borrower-id"
                placeholder="e.g., user_12345"
                value={borrowerId}
                onChange={(e) => setBorrowerId(e.target.value)}
              />
            </div>
            <Button onClick={handleAssessRisk} disabled={isLoading}>
              {isLoading ? <LoadingSpinner className="mr-2"/> : <Search className="mr-2 h-4 w-4" />}
              Assess Risk
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
         <div className="flex justify-center py-10">
            <LoadingSpinner className="h-10 w-10 text-primary" />
         </div>
      )}

      {assessment && (
        <Card className="animate-in fade-in-50">
            <CardHeader>
                <CardTitle>Risk Assessment Result</CardTitle>
                <CardDescription>AI-generated analysis for user <span className="font-mono">{borrowerId}</span>.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div className="space-y-2">
                        <Label>Risk Score</Label>
                        <p className={cn("text-5xl font-bold", assessment.riskScore > 70 && 'text-destructive', assessment.riskScore < 30 && 'text-green-600')}>{assessment.riskScore}</p>
                    </div>
                     <div className="space-y-2">
                        <Label>Risk Level</Label>
                        <p>
                            <Badge variant={riskLevelVariant[assessment.riskLevel]} className="text-2xl font-semibold px-4 py-2">{assessment.riskLevel}</Badge>
                        </p>
                    </div>
                     <div className="col-span-1 md:col-span-3 space-y-2">
                        <Label>Score Indicator</Label>
                        <Progress value={100 - assessment.riskScore} className={cn('h-3', riskLevelProgressColor[assessment.riskLevel])} />
                         <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Low Risk</span>
                            <span>High Risk</span>
                        </div>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label>Justification</Label>
                    <blockquote className="text-muted-foreground p-4 bg-muted rounded-md border-l-4">
                        {assessment.justification}
                    </blockquote>
                </div>
            </CardContent>
            <CardFooter>
                <p className="text-xs text-muted-foreground">Disclaimer: This AI assessment is for informational purposes only and does not constitute financial advice.</p>
            </CardFooter>
        </Card>
      )}

    </div>
  );
}
