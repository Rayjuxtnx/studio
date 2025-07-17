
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
  { event: 'User Login', user: 'Adjoa Creations', ip: '192.168.1.1', time: '2 mins ago', device: 'Chrome on macOS' },
  { event: 'Failed Login', user: 'guest_user', ip: '105.12.5.88', time: '5 mins ago', device: 'Safari on iOS' },
  { event: 'Withdrawal Request', user: 'Yirgacheffe Gold', ip: '41.200.1.34', time: '1 hour ago', device: 'Android App' },
  { event: 'Password Change', user: 'Marrakech Souk', ip: '132.45.6.7', time: '3 hours ago', device: 'Firefox on Windows' },
];

const mockBlockedIPs = [
    { ip: '105.12.5.88', reason: 'Multiple failed logins', time: '5 mins ago' },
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
                            {mockLogs.map((log, i) => (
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
                            ))}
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
                                {mockBlockedIPs.map((log, i) => (
                                    <TableRow key={i}>
                                        <TableCell className="font-mono">{log.ip}</TableCell>
                                        <TableCell>{log.reason}</TableCell>
                                        <TableCell>{log.time}</TableCell>
                                    </TableRow>
                                ))}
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
