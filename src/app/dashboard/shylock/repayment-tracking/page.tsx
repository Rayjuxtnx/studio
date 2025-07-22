
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock } from 'lucide-react';

export default function RepaymentTrackingPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Repayment Tracking</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <Clock className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  Track the status of loan repayments here.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
