
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, BarChart as BarChartIcon, Download, Calendar } from 'lucide-react';
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid, Area, AreaChart as RechartsAreaChart } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Button } from '@/components/ui/button';

const earningsData: any[] = [];
const loanStatusData: any[] = [];

const earningsChartConfig = {
    earnings: { label: "Earnings", color: "hsl(var(--primary))" },
};

const loanStatusChartConfig = {
    active: { label: "Active", color: "hsl(var(--chart-2))" },
    paid: { label: "Paid", color: "hsl(var(--chart-1))" },
};

export default function ShylockReportsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <h1 className="text-3xl font-bold font-headline">Reports & Earnings</h1>
         <Button disabled={earningsData.length === 0}>
            <Download className="mr-2 h-4 w-4"/>
            Download Reports
         </Button>
      </div>
      
       <div className="grid gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Earnings Over Time</CardTitle>
                    <CardDescription>Total interest earned from loans per month.</CardDescription>
                </CardHeader>
                <CardContent>
                    {earningsData.length > 0 ? (
                        <ChartContainer config={earningsChartConfig} className="h-64 w-full">
                            <RechartsAreaChart data={earningsData}>
                                <defs>
                                    <linearGradient id="fillEarnings" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--color-earnings)" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="var(--color-earnings)" stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `KES ${value / 1000}k`} />
                                <RechartsTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                                <Area dataKey="earnings" type="natural" fill="url(#fillEarnings)" fillOpacity={0.4} stroke="var(--color-earnings)" stackId="a" />
                            </RechartsAreaChart>
                        </ChartContainer>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-center">
                            <AreaChart className="h-16 w-16 text-muted-foreground" />
                            <p className="mt-4 font-semibold">No Earnings Data</p>
                            <p className="text-sm text-muted-foreground">Your earnings chart will appear here as you close loans.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Loan Status Breakdown</CardTitle>
                    <CardDescription>A summary of your loan portfolio status.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loanStatusData.length > 0 ? (
                        <ChartContainer config={loanStatusChartConfig} className="h-64 w-full">
                            <BarChart accessibilityLayer data={loanStatusData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                                <YAxis tickLine={false} axisLine={false} />
                                <RechartsTooltip content={<ChartTooltipContent indicator="dot" />} />
                                <Bar dataKey="active" fill="var(--color-active)" radius={4} />
                                <Bar dataKey="paid" fill="var(--color-paid)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                     ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-center">
                            <BarChartIcon className="h-16 w-16 text-muted-foreground" />
                            <p className="mt-4 font-semibold">No Loan Data</p>
                            <p className="text-sm text-muted-foreground">Your loan portfolio will be visualized here.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
       </div>
    </div>
  );
}
