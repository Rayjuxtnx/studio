
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';

export default function CreateLendingPackagePage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Create Lending Package</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <PlusCircle className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  This section will allow you to create pre-defined loan packages for borrowers.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
