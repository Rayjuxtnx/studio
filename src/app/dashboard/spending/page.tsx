'use client';

import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart as AreaChartIcon } from 'lucide-react';

const monthlySpending: any[] = []; // Empty data for new users
const categorySpending: any[] = []; // Empty data for new users

const chartConfig = {
  spending: {
    label: 'Spending (KES)',
    color: 'hsl(var(--primary))',
  },
  // Define categories here for charts if they were populated
};

export default function SpendingPage() {
  const hasData = monthlySpending.length > 0 || categorySpending.length > 0;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Spending Insights</h1>
      {!hasData ? (
         <Card className="flex flex-col items-center justify-center py-20 text-center">
            <CardHeader>
                <AreaChartIcon className="mx-auto h-24 w-24 text-muted-foreground" />
                <CardTitle className="mt-4 text-2xl font-headline">No Spending Data Yet</CardTitle>
                <CardDescription>
                    Your spending insights will appear here once you start making purchases.
                </CardDescription>
            </CardHeader>
         </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Spending</CardTitle>
              <CardDescription>Your spending overview for the last 6 months.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySpending} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                    <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Bar dataKey="spending" fill="var(--color-spending)" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>How your spending breaks down across categories.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Pie data={categorySpending} dataKey="value" nameKey="category" innerRadius={60}>
                      {categorySpending.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
