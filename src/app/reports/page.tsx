
"use client";

import React, { useMemo, useState, useRef } from "react";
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
import { Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis, Pie, PieChart, Cell } from "recharts";
import { sales as allSales, products as allProducts } from "@/lib/data";
import { DateRange } from "react-day-picker";
import { addDays, format } from "date-fns";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import { Printer, Search } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { DailySummary } from "@/components/daily-summary";
import { Input } from "@/components/ui/input";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount
  );

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -7),
    to: new Date(),
  });
  const [searchTerm, setSearchTerm] = useState("");
  
  const filteredSales = useMemo(() => {
    let sales = allSales;
    
    // Filter by date range
    if (dateRange && dateRange.from && dateRange.to) {
      sales = sales.filter(sale => {
        const saleDate = new Date(sale.date);
        // Set hours to 0 to compare dates only
        const fromDate = new Date(dateRange.from!);
        fromDate.setHours(0,0,0,0);
        const toDate = new Date(dateRange.to!);
        toDate.setHours(23,59,59,999);
        return saleDate >= fromDate && saleDate <= toDate;
      });
    }

    // Filter by search term
    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      sales = sales.filter(sale => 
        sale.id.toLowerCase().includes(lowercasedTerm) ||
        sale.cashierName.toLowerCase().includes(lowercasedTerm) ||
        new Date(sale.date).toLocaleString().toLowerCase().includes(lowercasedTerm) ||
        sale.items.some(item => item.productName.toLowerCase().includes(lowercasedTerm))
      );
    }

    return sales;
  }, [dateRange, searchTerm]);

  const reportData = useMemo(() => {
    return filteredSales.reduce(
      (acc, sale) => {
        acc.totalSales += sale.total;
        acc.totalTax += sale.tax;
        acc.totalDiscounts += sale.discount;
        return acc;
      },
      { totalSales: 0, totalTax: 0, totalDiscounts: 0, transactionCount: filteredSales.length }
    );
  }, [filteredSales]);

  const salesByItem = useMemo(() => {
    const itemMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    filteredSales.forEach(sale => {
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
  }, [filteredSales]);

  const lowStockProducts = useMemo(() => {
    return allProducts
        .filter(p => p.quantity <= p.lowStockThreshold)
        .sort((a,b) => a.quantity - b.quantity);
  }, []);

  const chartConfig = {
    revenue: {
      label: "Revenue",
      color: "hsl(var(--primary))",
    },
    quantity: {
        label: "Quantity",
        color: "hsl(var(--secondary))"
    }
  };

  const summaryRef = useRef<HTMLDivElement>(null);
  const printTriggerRef = useRef<HTMLButtonElement>(null);

  useReactToPrint({
      content: () => summaryRef.current,
      trigger: () => printTriggerRef.current,
  });

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <h1 className="text-2xl font-bold font-headline">Sales Report</h1>
          <div className="flex gap-2 items-center">
            <DateRangePicker dateRange={dateRange} onDateChange={setDateRange} />
            <Button ref={printTriggerRef} variant="outline">
                <Printer className="mr-2 h-4 w-4" />
                Print Daily Summary
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle>Total Sales</CardTitle>
              <CardDescription>Total revenue for selected period</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatCurrency(reportData.totalSales)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Transactions</CardTitle>
              <CardDescription>Total sales transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{reportData.transactionCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Total Tax</CardTitle>
              <CardDescription>Total tax collected</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatCurrency(reportData.totalTax)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Total Discounts</CardTitle>
              <CardDescription>Total discounts applied</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{formatCurrency(reportData.totalDiscounts)}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
            <Card>
            <CardHeader>
                <CardTitle>Low Stock Products</CardTitle>
                <CardDescription>Products at or below their reorder threshold.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                <BarChart accessibilityLayer data={lowStockProducts} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} className="text-xs" width={100}/>
                    <XAxis dataKey="quantity" type="number" hide />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="quantity" fill="var(--color-quantity)" radius={4}>
                         {lowStockProducts.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.quantity < entry.lowStockThreshold / 2 ? "hsl(var(--destructive))" : "hsl(var(--primary))"} />
                        ))}
                    </Bar>
                </BarChart>
                </ChartContainer>
            </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle>Top Selling Items</CardTitle>
                <CardDescription>Sales by item revenue for the selected period.</CardDescription>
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
        </div>
        
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>All Transactions</CardTitle>
                        <CardDescription>A list of all sales transactions for the selected period.</CardDescription>
                    </div>
                    <div className="w-full max-w-xs relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                         <Input
                           placeholder="Search by ID, cashier, product..."
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                           className="pl-10"
                         />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
            <div className="overflow-auto max-h-[400px]">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Sale ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Cashier</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredSales.map((sale) => (
                    <TableRow key={sale.id}>
                        <TableCell className="font-mono text-xs">{sale.id}</TableCell>
                        <TableCell>{new Date(sale.date).toLocaleString()}</TableCell>
                        <TableCell>{sale.cashierName}</TableCell>
                        <TableCell className="text-xs">{sale.items.map(i => i.productName).join(', ')}</TableCell>
                        <TableCell className="text-right">{formatCurrency(sale.total)}</TableCell>
                    </TableRow>
                    ))}
                    {filteredSales.length === 0 && (
                        <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No sales found for the current filter.
                        </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
            </CardContent>
        </Card>
      </div>
      <div className="hidden">
        <DailySummary data={reportData} range={dateRange} ref={summaryRef} />
      </div>
    </>
  );
}
