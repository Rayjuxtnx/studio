import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Banknote, Percent, TrendingUp, HandCoins } from 'lucide-react';

const activeLoans = [
  { id: 'LOAN001', borrower: 'John Doe', principal: 'KES 5,000', interest: '10%', due: '2023-11-15' },
  { id: 'LOAN002', borrower: 'Jane Smith', principal: 'KES 10,000', interest: '12%', due: '2023-12-01' },
  { id: 'LOAN003', borrower: 'Peter Jones', principal: 'KES 2,500', interest: '15%', due: '2023-11-20' },
];

export default function ShylockPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Lending Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Principal Lent</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 175,000</div>
            <p className="text-xs text-muted-foreground">Across 15 loans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interest Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 21,500</div>
            <p className="text-xs text-muted-foreground">+KES 1,200 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Interest Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12.5%</div>
            <p className="text-xs text-muted-foreground">Current average APR</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available to Lend</CardTitle>
            <HandCoins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 50,000</div>
            <p className="text-xs text-muted-foreground">Your lending capital</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Issue a New Loan</CardTitle>
          <CardDescription>Enter the details to create a new loan for a user.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="borrower-id">Borrower User ID</Label>
              <Input id="borrower-id" placeholder="e.g., user_12345" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="principal">Principal (KES)</Label>
              <Input id="principal" type="number" placeholder="e.g., 5000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interest-rate">Interest Rate (%)</Label>
              <Input id="interest-rate" type="number" placeholder="e.g., 10" />
            </div>
            <Button className="w-full">Create Loan</Button>
          </form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Active Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeLoans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>{loan.id}</TableCell>
                  <TableCell>{loan.borrower}</TableCell>
                  <TableCell>{loan.principal}</TableCell>
                  <TableCell>{loan.interest}</TableCell>
                  <TableCell>{loan.due}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">Manage</Button>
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
