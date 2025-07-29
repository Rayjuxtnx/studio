
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Eye, Gavel, Trash2, ShieldAlert, MessageCircle, User, Package, Undo2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Report } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

const statusVariantMap: { [key: string]: 'secondary' | 'default' } = {
  Pending: 'secondary',
  Resolved: 'default',
};

const typeIconMap: { [key: string]: React.ElementType } = {
  Listing: Package,
  User: User,
  Message: MessageCircle,
  Order: Package,
};

export default function AdminReportsPage() {
  const { toast } = useToast();
  const supabase = createClient();
  const [reports, setReports] = React.useState<Report[]>([]);

  const loadReports = React.useCallback(async () => {
    try {
      const { data, error } = await supabase.from('reports').select('*').order('date', { ascending: false });
      if (error) throw error;
      setReports(data as Report[]);
    } catch (error) {
      console.error("Failed to load reports", error);
      toast({ title: "Error", description: "Could not fetch reports."});
    }
  }, [supabase, toast]);

  React.useEffect(() => {
    loadReports();
  }, [loadReports]);


  const ReportsTable = ({ reportsToShow }: { reportsToShow: any[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Reported Item</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Reporter</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reportsToShow.length > 0 ? (
          reportsToShow.map((report) => {
            const Icon = typeIconMap[report.type] || ShieldAlert;
            return (
              <TableRow key={report.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {report.target_image ? (
                      <Avatar>
                        <AvatarImage src={report.target_image} />
                        <AvatarFallback>
                          <Icon className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className="flex items-center justify-center h-10 w-10 bg-muted rounded-full">
                         <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{report.target_name}</p>
                      <p className="text-xs text-muted-foreground">{report.type}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{report.reason}</TableCell>
                <TableCell>{report.reporter_name}</TableCell>
                <TableCell>{new Date(report.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={statusVariantMap[report.status]}>{report.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/admin/reports/${report.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            Investigate
                        </Link>
                    </Button>
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableRow>
            <TableCell colSpan={6} className="h-24 text-center">
              No reports in this category.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline">Reports & Flags</h1>
          <p className="text-muted-foreground">Review and act on user-submitted reports to maintain platform safety.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="all">
            <div className="p-6">
              <TabsList>
                <TabsTrigger value="all">
                    All Reports 
                    <Badge className="ml-2">{reports.filter(r => r.status === 'Pending').length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="orders">Orders</TabsTrigger>
                <TabsTrigger value="listings">Listings</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="all" className="mt-0">
              <ReportsTable reportsToShow={reports} />
            </TabsContent>
            <TabsContent value="orders" className="mt-0">
              <ReportsTable reportsToShow={reports.filter(r => r.type === 'Order')} />
            </TabsContent>
            <TabsContent value="listings" className="mt-0">
              <ReportsTable reportsToShow={reports.filter(r => r.type === 'Listing')} />
            </TabsContent>
            <TabsContent value="users" className="mt-0">
              <ReportsTable reportsToShow={reports.filter(r => r.type === 'User')} />
            </TabsContent>
            <TabsContent value="messages" className="mt-0">
              <ReportsTable reportsToShow={reports.filter(r => r.type === 'Message')} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
