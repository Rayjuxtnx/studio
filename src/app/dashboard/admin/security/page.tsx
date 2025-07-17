
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ShieldAlert, Fingerprint, Clock, Ban, Monitor, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const mockLogs = [
    { event: 'Admin Login', user: 'Juma Mwangi', ip: '192.168.1.1', device: 'Chrome on macOS', time: '2m ago' },
    { event: 'Failed Login', user: 'unknown', ip: '105.160.12.34', device: 'Firefox on Windows', time: '10m ago' },
    { event: 'Withdrawal Request', user: 'Zola Nkosi', ip: '41.22.8.12', device: 'Safari on iOS', time: '1h ago' }
];
const mockBlockedIPs = [
    { ip: '105.160.12.34', reason: 'Multiple failed logins', time: '10m ago' }
];

export default function AdminSecurityPage() {
    const { toast } = useToast();
    const [ipToBlock, setIpToBlock] = React.useState('');

    const handleBlockIp = () => {
        if (ipToBlock) {
            toast({
                title: 'IP Blocked',
                description: `IP address ${ipToBlock} has been blocked from accessing the platform.`,
            });
            setIpToBlock('');
        }
    };
    
    const handleMaintenanceToggle = (isToggled: boolean) => {
        toast({
            title: isToggled ? 'Maintenance Mode Enabled' : 'Maintenance Mode Disabled',
            description: `The platform is now ${isToggled ? 'in maintenance mode' : 'live'}.`,
        });
    };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">Security & Logs</h1>
        <p className="text-muted-foreground">Monitor platform access, manage security settings, and review logs.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Fingerprint className="h-5 w-5" /> Access Logs</CardTitle>
                    <CardDescription>A real-time feed of important activities on the platform.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Event</TableHead>
                                <TableHead>User / IP</TableHead>
                                <TableHead>Device</TableHead>
                                <TableHead className="text-right">Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockLogs.length > 0 ? (
                                mockLogs.map((log, i) => (
                                <TableRow key={i}>
                                    <TableCell>
                                        <Badge variant={log.event === 'Failed Login' ? 'destructive' : 'secondary'}>
                                            {log.event}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{log.user}</div>
                                        <div className="text-xs text-muted-foreground">{log.ip}</div>
                                    </TableCell>
                                     <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Monitor className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-xs">{log.device}</span>
                                        </div>
                                     </TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground">{log.time}</TableCell>
                                </TableRow>
                            ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">No access logs found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Ban className="h-5 w-5" /> IP Management</CardTitle>
                    <CardDescription>View currently blocked IPs and manually block new ones.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="grid gap-4">
                        <div className="flex items-end gap-2">
                            <div className="flex-grow space-y-2">
                                <Label htmlFor="ip-block">IP Address to Block</Label>
                                <Input id="ip-block" value={ipToBlock} onChange={(e) => setIpToBlock(e.target.value)} placeholder="e.g., 192.168.1.100" />
                            </div>
                            <Button onClick={handleBlockIp} variant="destructive">Block IP</Button>
                        </div>
                        <Table>
                           <TableHeader>
                                <TableRow>
                                    <TableHead>Blocked IP</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Time</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockBlockedIPs.length > 0 ? (
                                    mockBlockedIPs.map((log, i) => (
                                    <TableRow key={i}>
                                        <TableCell className="font-mono">{log.ip}</TableCell>
                                        <TableCell>{log.reason}</TableCell>
                                        <TableCell>{log.time}</TableCell>
                                    </TableRow>
                                ))) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">No IPs are currently blocked.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                     </div>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5" /> Platform Status</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="flex items-center space-x-2">
                        <Switch id="maintenance-mode" onCheckedChange={handleMaintenanceToggle} />
                        <Label htmlFor="maintenance-mode">Enable Maintenance Mode</Label>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        This will take the platform offline for regular users but allow admins to access it.
                    </p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
