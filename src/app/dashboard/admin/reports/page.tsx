
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Eye, Gavel, Trash2, ShieldAlert, MessageCircle, User, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';

const mockReports = [
  {
    id: 'report_1',
    type: 'Listing',
    targetId: 'prod_1',
    targetName: 'Handwoven Kente Scarf',
    targetImage: 'https://placehold.co/600x400.png',
    reporterId: 'user_3',
    reporterName: 'Yirgacheffe Gold',
    reason: 'Misleading Description',
    date: '2024-08-05T11:00:00Z',
    status: 'Pending',
  },
  {
    id: 'report_2',
    type: 'User',
    targetId: 'user_6',
    targetName: 'Marrakech Souk',
    targetImage: 'https://placehold.co/100x100.png',
    reporterId: 'user_2',
    reporterName: 'Adjoa Creations',
    reason: 'Spamming',
    date: '2024-08-04T18:20:00Z',
    status: 'Pending',
  },
  {
    id: 'report_3',
    type: 'Message',
    targetId: 'msg_xyz',
    targetName: 'Conversation between user_A and user_B',
    targetImage: '',
    reporterId: 'user_A',
    reporterName: 'Test User A',
    reason: 'Harassment',
    date: '2024-08-03T09:00:00Z',
    status: 'Resolved',
  },
];

const statusVariantMap: { [key: string]: 'secondary' | 'default' } = {
  Pending: 'secondary',
  Resolved: 'default',
};

const typeIconMap: { [key: string]: React.ElementType } = {
  Listing: Package,
  User: User,
  Message: MessageCircle,
};

export default function AdminReportsPage() {
  const { toast } = useToast();
  const [reports, setReports] = React.useState(mockReports);

  const handleAction = (reportId: string, action: string) => {
    const report = reports.find((r) => r.id === reportId);
    if (report) {
      toast({
        title: `Report Action: ${action}`,
        description: `Report against "${report.targetName}" handled.`,
      });
      if (action === 'Dismiss' || action === 'Suspend') {
         setReports(reports.map(r => r.id === reportId ? {...r, status: 'Resolved'} : r));
      }
    }
  };

  const ReportsTable = ({ reportsToShow }: { reportsToShow: typeof mockReports }) => (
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
                    {report.targetImage ? (
                      <Avatar>
                        <AvatarImage src={report.targetImage} />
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
                      <p className="font-medium">{report.targetName}</p>
                      <p className="text-xs text-muted-foreground">{report.type}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{report.reason}</TableCell>
                <TableCell>{report.reporterName}</TableCell>
                <TableCell>{new Date(report.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={statusVariantMap[report.status]}>{report.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Moderation</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <Eye className="mr-2 h-4 w-4" /> View Item
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleAction(report.id, 'Warned')}>
                        <ShieldAlert className="mr-2 h-4 w-4" /> Warn User
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAction(report.id, 'Suspended')}>
                        <Gavel className="mr-2 h-4 w-4" /> Suspend {report.type}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => handleAction(report.id, 'Dismissed')}>
                        <Trash2 className="mr-2 h-4 w-4" /> Dismiss Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
                <TabsTrigger value="listings">Listings</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="all" className="mt-0">
              <ReportsTable reportsToShow={reports} />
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
