
'use client';

import * as React from 'react';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Order, User, Product } from '@/lib/types';
import { ArrowLeft, User as UserIcon, Package, MessageCircle, ShieldAlert, Undo2, Gavel, Trash2, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


// Define a unified report type
type Report = {
  id: string;
  type: 'Order' | 'Listing' | 'User' | 'Message';
  reason: string;
  date: string;
  status: 'Pending' | 'Resolved';
  
  reporterId: string;
  reporterName: string;
  
  targetId: string;
  targetName: string;
  targetImage?: string;

  // Extra data depending on type
  order?: Order;
  product?: Product;
  reportedUserId?: string;
  reporter?: User;
  reportedUser?: User;
};


export default function ReportDetailsPage({ params }: { params: Promise<{ reportId: string }> }) {
    const { reportId } = React.use(params);
    const [report, setReport] = React.useState<Report | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const { toast } = useToast();

    React.useEffect(() => {
        if (!reportId) return;
        try {
            const allReports: Report[] = JSON.parse(localStorage.getItem('reports') || '[]');
            const currentReport = allReports.find(r => r.id === reportId);
            
            if (currentReport) {
                const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
                const allOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
                
                const reporter = allUsers.find(u => u.id === currentReport.reporterId);
                let reportedUser: User | undefined;
                let order: Order | undefined;

                if (currentReport.type === 'Order') {
                    order = allOrders.find(o => o.id === currentReport.targetId);
                    if (order) {
                       const sellerId = order.items[0]?.product.sellerId;
                       reportedUser = allUsers.find(u => u.id === sellerId);
                    }
                }
                
                setReport({
                    ...currentReport,
                    reporter,
                    reportedUser,
                    order,
                });
            } else {
                 setReport(null);
            }

        } catch (e) {
            console.error("Failed to load report data", e);
            setReport(null);
        } finally {
            setIsLoading(false);
        }
    }, [reportId]);
    
    const handleAction = (action: 'Resolve' | 'Refund' | 'Suspend' | 'Dismiss') => {
        // Placeholder for actions
        toast({ title: `Action: ${action}`, description: `Report ${report?.id} has been processed.`});
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-8">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                    <div className="lg:col-span-1 space-y-8">
                        <Skeleton className="h-96 w-full" />
                    </div>
                </div>
            </div>
        );
    }
    
    if (!report) {
        notFound();
    }
    
    const UserCard = ({ user, title }: { user?: User, title: string }) => (
        <Card>
            <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
            <CardContent>
                {user ? (
                    <div className="flex items-center gap-4">
                        <Avatar>
                            <AvatarImage src={user.image} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <Badge variant={user.kyc?.status === 'verified' ? 'default' : 'secondary'} className="mt-2">
                                {user.kyc?.status === 'verified' ? <CheckCircle className="h-3 w-3 mr-1"/> : <Clock className="h-3 w-3 mr-1"/>}
                                {user.kyc?.status || 'Unverified'}
                            </Badge>
                        </div>
                    </div>
                ) : <p className="text-sm text-muted-foreground">User data not found.</p>}
            </CardContent>
        </Card>
    );

  return (
    <div className="space-y-6">
        <div>
            <Button variant="ghost" asChild>
                <Link href="/dashboard/admin/reports">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to all reports
                </Link>
            </Button>
            <h1 className="text-2xl font-bold font-headline mt-2">Investigate Report: #{report.id}</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3 items-start">
            <div className="lg:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ShieldAlert /> Report Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold">Status:</span> 
                                <Badge variant={report.status === 'Resolved' ? 'default' : 'secondary'}>{report.status}</Badge>
                            </div>
                            <p><strong>Date:</strong> {new Date(report.date).toLocaleString()}</p>
                            <p><strong>Type:</strong> {report.type}</p>
                            <p><strong>Reported Item ID:</strong> <span className="font-mono">{report.targetId}</span></p>
                        </div>
                        <Separator />
                        <div>
                            <h4 className="font-semibold mb-2">Reason for Report:</h4>
                            <p className="text-muted-foreground p-3 bg-muted rounded-md">{report.reason}</p>
                        </div>
                    </CardContent>
                </Card>

                {report.order && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Package /> Order Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {report.order.items.map(item => (
                                <div key={item.product.id} className="flex items-center gap-4">
                                    <Image src={item.product.image} alt={item.product.name} width={64} height={64} className="rounded-md" />
                                    <div className="flex-grow">
                                        <p className="font-semibold">{item.product.name}</p>
                                        <p className="text-sm text-muted-foreground">Qty: {item.quantity} x KES {item.product.price.toLocaleString()}</p>
                                    </div>
                                    <p className="font-semibold">KES {(item.product.price * item.quantity).toLocaleString()}</p>
                                </div>
                            ))}
                             <Separator className="my-4" />
                             <div className="flex justify-end font-bold text-lg">
                                Total: KES {report.order.subtotal.toLocaleString()}
                            </div>
                        </CardContent>
                    </Card>
                )}

                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><MessageCircle /> Communication History</CardTitle>
                         <CardDescription>A log of messages between the involved parties.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <p className="text-center text-sm text-muted-foreground py-8">Message history is not available for this interaction.</p>
                    </CardContent>
                </Card>

            </div>
             <div className="lg:col-span-1 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                       <AlertDialog>
                          <AlertDialogTrigger asChild><Button className="w-full" variant="secondary"><Undo2 className="mr-2"/> Refund Order</Button></AlertDialogTrigger>
                          <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Confirm Refund</AlertDialogTitle><AlertDialogDescription>This will cancel the order and refund KES {report.order?.subtotal.toLocaleString()} to the buyer's wallet. Are you sure?</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleAction('Refund')}>Confirm Refund</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                       </AlertDialog>
                       <AlertDialog>
                          <AlertDialogTrigger asChild><Button className="w-full" variant="destructive"><Gavel className="mr-2"/> Suspend User</Button></AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Confirm Suspension</AlertDialogTitle><AlertDialogDescription>This will temporarily freeze the reported user's account, preventing them from logging in or making transactions. Are you sure?</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleAction('Suspend')}>Confirm Suspension</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                       </AlertDialog>
                       <AlertDialog>
                          <AlertDialogTrigger asChild><Button className="w-full" variant="outline"><Trash2 className="mr-2"/> Dismiss Report</Button></AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Confirm Dismissal</AlertDialogTitle><AlertDialogDescription>This will mark the report as resolved without taking any further action. This cannot be undone. Are you sure?</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleAction('Dismiss')}>Confirm Dismissal</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                       </AlertDialog>
                    </CardContent>
                </Card>
                <UserCard user={report.reporter} title="Reporter" />
                <UserCard user={report.reportedUser} title="Reported User" />
             </div>
        </div>
    </div>
  );
}
