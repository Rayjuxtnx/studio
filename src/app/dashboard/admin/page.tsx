
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart2, Briefcase, FileCheck2, ShieldAlert, Users, Wallet } from 'lucide-react';
import Link from 'next/link';

const overviewCards = [
  { title: "Active Users", value: "0", icon: Users, description: "Total registered users" },
  { title: "Platform Revenue", value: "KES 0", icon: Wallet, description: "This month's earnings" },
  { title: "Pending Listings", value: "0", icon: FileCheck2, description: "Awaiting approval" },
  { title: "Open Disputes", value: "0", icon: ShieldAlert, description: "Needing resolution" },
];

const mockRecentUsers = [
  // This will be populated with real data later
];

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Admin Control Panel</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent User Signups</CardTitle>
            <CardDescription>A list of the newest members of the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockRecentUsers.length > 0 ? (
                  mockRecentUsers.map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell className="capitalize">{user.role}</TableCell>
                      <TableCell>{user.date}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">View</Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No recent users.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Access key management areas.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button asChild variant="outline">
              <Link href="#">
                <Users className="mr-2 h-4 w-4" /> Manage Users
              </Link>
            </Button>
            <Button asChild variant="outline">
               <Link href="#">
                <Briefcase className="mr-2 h-4 w-4" /> Manage Listings
              </Link>
            </Button>
            <Button asChild variant="outline">
               <Link href="#">
                <BarChart2 className="mr-2 h-4 w-4" /> View Financials
              </Link>
            </Button>
             <Button asChild variant="outline">
               <Link href="#">
                <ShieldAlert className="mr-2 h-4 w-4" /> Handle Disputes
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
