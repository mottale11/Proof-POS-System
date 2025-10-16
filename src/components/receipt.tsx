
'use client';
import React from 'react';
import { Separator } from "@/components/ui/separator";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string;
  imageHint: string;
};

type CartItem = {
  product: Product;
  quantity: number;
};

type CompletedSale = {
    id: string;
    cart: CartItem[];
    subtotal: number;
    discountAmount: number;
    taxedAmount: number;
    total: number;
    date: string;
    paymentMethod: string;
    amountReceived?: number;
    changeDue?: number;
    cashierName: string;
}

export const Receipt = React.forwardRef<HTMLDivElement, { sale: CompletedSale }>(({ sale }, ref) => {
    return (
      <div ref={ref} className="bg-background text-foreground font-mono text-sm p-6 max-w-sm mx-auto shadow-lg rounded-lg border">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold font-sans">Proof POS</h1>
          <p className="text-xs text-muted-foreground">Sophistication in every sale.</p>
          <p className="text-xs text-muted-foreground">{sale.date}</p>
          <p className="text-xs text-muted-foreground">Cashier: {sale.cashierName}</p>
          <p className="text-xs text-muted-foreground">Receipt No: {sale.id}</p>
        </div>
        <Separator className="my-4" />
        <div>
          <div className="flex justify-between font-semibold mb-2">
              <span>QTY</span>
              <span className="flex-1 ml-4">ITEM</span>
              <span className="text-right">TOTAL</span>
          </div>
          {sale.cart.map((item) => (
            <div key={item.product.id} className="flex justify-between items-center my-1">
              <span>{item.quantity}x</span>
              <div className="flex-1 ml-4">
                <p>{item.product.name}</p>
                <p className="text-xs text-muted-foreground">@ Ksh {item.product.price.toFixed(2)}</p>
              </div>
              <span className="text-right">Ksh {(item.product.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <Separator className="my-4" />
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>Ksh {sale.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Discount</span>
            <span>-Ksh {sale.discountAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span>+Ksh {sale.taxedAmount.toFixed(2)}</span>
          </div>
        </div>
        <Separator className="my-4 border-dashed" />
        <div className="flex justify-between font-bold text-lg">
          <span>TOTAL</span>
          <span>Ksh {sale.total.toFixed(2)}</span>
        </div>
        <Separator className="my-4" />
        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment Method</span>
                <span>{sale.paymentMethod}</span>
            </div>
            {sale.paymentMethod === 'Cash' ? (
                <>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Amount Tendered</span>
                        <span>Ksh {sale.amountReceived?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Change</span>
                        <span>Ksh {sale.changeDue?.toFixed(2)}</span>
                    </div>
                </>
            ) : (
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Amount Paid</span>
                    <span>Ksh {sale.total.toFixed(2)}</span>
                </div>
            )}
        </div>
        <div className="text-center mt-6 text-xs text-muted-foreground">
          <p>Thank you for your purchase!</p>
        </div>
      </div>
    );
});

Receipt.displayName = 'Receipt';
