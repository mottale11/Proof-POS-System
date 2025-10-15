"use client";

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts";
import { sales } from "@/lib/data";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount
  );

export default function ReportsPage() {
  const today = new Date().toISOString().split("T")[0];
  
  const dailySales = useMemo(() => {
    return sales.filter(sale => sale.date.startsWith(today));
  }, [today]);

  const reportData = useMemo(() => {
    return dailySales.reduce(
      (acc, sale) => {
        acc.totalSales += sale.total;
        acc.totalTax += sale.tax;
        acc.totalDiscounts += sale.discount;
        return acc;
      },
      { totalSales: 0, totalTax: 0, totalDiscounts: 0, transactionCount: dailySales.length }
    );
  }, [dailySales]);

  const salesByItem = useMemo(() => {
    const itemMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    dailySales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = itemMap.get(item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.quantity * item.price;
        } else {
          itemMap.set(item.productId, {
            name: item.productName,
            quantity: item.quantity,
            revenue: item.quantity * item.price,
          });
        }
      });
    });
    return Array.from(itemMap.values()).sort((a,b) => b.revenue - a.revenue);
  }, [dailySales]);

  const chartConfig = {
    revenue: {
      label: "Revenue",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
        <h1 className="text-2xl font-bold font-headline">Daily Sales Report</h1>
        <p className="text-muted-foreground">{new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Sales</CardTitle>
            <CardDescription>Total revenue for today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(reportData.totalSales)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>Total sales transactions today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{reportData.transactionCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Tax</CardTitle>
            <CardDescription>Total tax collected today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(reportData.totalTax)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Discounts</CardTitle>
            <CardDescription>Total discounts applied today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(reportData.totalDiscounts)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Top Selling Items</CardTitle>
            <CardDescription>Today's sales by item revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
              <BarChart accessibilityLayer data={salesByItem.slice(0, 5)} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value as number)} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Legend />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>A list of all sales transactions for today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto max-h-[300px]">
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sale ID</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailySales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id}</TableCell>
                      <TableCell className="text-xs">{sale.items.map(i => i.productName).join(', ')}</TableCell>
                      <TableCell className="text-right">{formatCurrency(sale.total)}</TableCell>
                    </TableRow>
                  ))}
                   {dailySales.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center">
                          No sales today.
                        </TableCell>
                      </TableRow>
                    )}
                </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
