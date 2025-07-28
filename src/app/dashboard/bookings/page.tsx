
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calendar, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { mockBookings } from '@/lib/placeholder-data';


const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Upcoming: 'default',
  Completed: 'secondary',
  Cancelled: 'destructive',
};

export default function BookingsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">My Bookings</h1>
        <Button asChild>
          <Link href="/services">
            <PlusCircle className="mr-2 h-4 w-4" />
            Book a New Service
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Booking History</CardTitle>
          <CardDescription>View and manage your service appointments.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockBookings.length > 0 ? (
                mockBookings.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.service}</TableCell>
                    <TableCell>{item.provider}</TableCell>
                    <TableCell>{item.dateTime}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariantMap[item.status] || 'default'}>{item.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Calendar className="h-16 w-16 text-muted-foreground" />
                      <h3 className="text-xl font-semibold">No Bookings Found</h3>
                      <p className="text-muted-foreground">You haven't booked any services yet.</p>
                       <Button variant="outline" asChild>
                         <Link href="/services">Browse Services</Link>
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
