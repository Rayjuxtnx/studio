
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

export default function ShylockMessagesPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Inbox</h1>
       <Card className="flex flex-col items-center justify-center py-20 text-center">
          <CardHeader>
              <MessageSquare className="mx-auto h-24 w-24 text-muted-foreground" />
              <CardTitle className="mt-4 text-2xl font-headline">Coming Soon</CardTitle>
              <CardDescription>
                  Your message center for communicating with borrowers will be here.
              </CardDescription>
          </CardHeader>
       </Card>
    </div>
  );
}
