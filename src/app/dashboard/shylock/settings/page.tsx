
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function ShylockSettingsPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Lending Settings</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <Settings className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  Manage your lending rates, terms, and limits here.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
