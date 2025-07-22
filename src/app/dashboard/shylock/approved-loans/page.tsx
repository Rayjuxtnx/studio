
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileCheck2 } from 'lucide-react';

export default function ApprovedLoansPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Approved Loans</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <FileCheck2 className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  A history of all your approved loans will be displayed here.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
