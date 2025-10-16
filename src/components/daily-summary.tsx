
'use client';
import React from 'react';
import { Separator } from "@/components/ui/separator";
import { DateRange } from 'react-day-picker';

const formatCurrency = (amount: number) =>
  `Ksh ${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;

type SummaryData = {
    totalSales: number;
    totalTax: number;
    totalDiscounts: number;
    transactionCount: number;
}

export const DailySummary = React.forwardRef<HTMLDivElement, { data: SummaryData, range?: DateRange }>((props, ref) => {
    const { data, range } = props;

    const formatDate = (date: Date | undefined) => {
        return date ? new Date(date).toLocaleDateString() : 'N/A';
    }

    return (
      <div ref={ref} className="bg-white text-black font-mono text-sm p-8 max-w-2xl mx-auto shadow-lg rounded-lg border">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold font-sans">Daily Sales Summary</h1>
          <p className="text-xs text-gray-600">Proof POS</p>
          <p className="text-xs text-gray-600">
            Report for: {formatDate(range?.from)} - {formatDate(range?.to)}
          </p>
          <p className="text-xs text-gray-600">Printed on: {new Date().toLocaleString()}</p>
        </div>
        <Separator className="my-4 bg-gray-300" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <div className="font-semibold">Total Sales Revenue:</div>
            <div className="text-right">{formatCurrency(data.totalSales)}</div>

            <div className="font-semibold">Total Transactions:</div>
            <div className="text-right">{data.transactionCount}</div>

            <div className="font-semibold">Total Tax Collected:</div>
            <div className="text-right">{formatCurrency(data.totalTax)}</div>

            <div className="font-semibold">Total Discounts Given:</div>
            <div className="text-right">{formatCurrency(data.totalDiscounts)}</div>
        </div>
        <Separator className="my-6 border-dashed bg-gray-300" />
        <div className="text-center mt-6 text-xs text-gray-500">
          <p>End of Day Report</p>
        </div>
      </div>
    );
});
DailySummary.displayName = 'DailySummary';
