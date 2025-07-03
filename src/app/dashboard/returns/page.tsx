
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Undo2, PlusCircle } from 'lucide-react';
import Link from 'next/link';

const mockReturns = [
  // This array is intentionally empty to reflect a new user's dashboard.
  // Example structure:
  /*
  {
    id: 'RET-001',
    orderId: 'ORD-001',
    date: '2024-07-20',
    item: 'Handwoven Kente Scarf',
    amount: 3500,
    status: 'Refunded',
  },
  */
];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Pending: 'outline',
  Processing: 'secondary',
  Refunded: 'default',
  Rejected: 'destructive',
};

export default function ReturnsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Returns & Refunds</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Initiate New Return
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Return History</CardTitle>
          <CardDescription>Track the status of your return requests here.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Return ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Refund Amount</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockReturns.length > 0 ? (
                mockReturns.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.id}</TableCell>
                    <TableCell>{item.date}</TableCell>
                    <TableCell>{item.item}</TableCell>
                    <TableCell>KES {item.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={statusVariantMap[item.status] || 'default'}>{item.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Undo2 className="h-16 w-16 text-muted-foreground" />
                      <h3 className="text-xl font-semibold">No Returns Found</h3>
                      <p className="text-muted-foreground">You haven&apos;t initiated any returns yet.</p>
                       <Button variant="outline" asChild>
                         <Link href="/contact">Contact Support</Link>
                       </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
