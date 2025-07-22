
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart } from 'lucide-react';

export default function ShylockReportsPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Reports & Earnings</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <AreaChart className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  Detailed reports on your lending performance and earnings will be available here.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
