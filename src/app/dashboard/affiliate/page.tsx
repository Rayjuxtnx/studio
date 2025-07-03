import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, Link as LinkIcon, Users } from 'lucide-react';

const recentReferrals = [
  { id: 'REF001', date: '2023-10-26', amount: 'KES 250', status: 'Converted' },
  { id: 'REF002', date: '2023-10-25', amount: 'KES 0', status: 'Clicked' },
  { id: 'REF003', date: '2023-10-24', amount: 'KES 1,200', status: 'Converted' },
  { id: 'REF004', date: '2023-10-22', amount: 'KES 500', status: 'Converted' },
];

export default function AffiliatePage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Affiliate Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 15,230.50</div>
            <p className="text-xs text-muted-foreground">+KES 2,100 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Referral Clicks</CardTitle>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">852</div>
            <p className="text-xs text-muted-foreground">+120 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
            <p className="text-xs text-muted-foreground">5.3% conversion rate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Your Referral Link</CardTitle>
            <CardDescription>Share this link to earn commission on sales.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Input readOnly value="https://shopza.africa/ref/your-unique-id" />
              <Button>Copy Link</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Generate Product Link</CardTitle>
            <CardDescription>Create a referral link for a specific product.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="product-url">Product URL</Label>
              <div className="flex items-center space-x-2">
                <Input id="product-url" placeholder="https://shopza.africa/products/..." />
                <Button>Generate</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Recent Referrals</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referral ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentReferrals.map((referral) => (
                <TableRow key={referral.id}>
                  <TableCell>{referral.id}</TableCell>
                  <TableCell>{referral.date}</TableCell>
                  <TableCell>{referral.amount}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs rounded-full ${referral.status === 'Converted' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                      {referral.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
