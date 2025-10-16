
"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import {
  PlusCircle,
  MinusCircle,
  X,
  CreditCard,
  Percent,
  AlertTriangle,
  UserCheck,
  Printer,
  Wallet,
  Landmark,
  ScanLine,
  Search
} from "lucide-react";
import { products as allProducts, type Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Receipt } from "@/components/receipt";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";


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
    cashierId: string;
    cashierName: string;
}

const TAX_RATE = 0.08; // 8%

export default function SalesPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const [isAgeVerified, setIsAgeVerified] = useState(false);

  const [completedSale, setCompletedSale] = useState<CompletedSale | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [amountReceived, setAmountReceived] = useState<string>("");
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [isManualSearch, setIsManualSearch] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = () => {
    setIsPrinting(true);
    document.body.classList.add('printing');
    setTimeout(() => {
        window.print();
        document.body.classList.remove('printing');
        setIsPrinting(false);
    }, 100);
  };

  useEffect(() => {
    if (!isManualSearch && barcodeInputRef.current) {
        barcodeInputRef.current.focus();
    }
  }, [isManualSearch]);


  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.product.id === product.id
      );
      if (existingItem) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.product.id !== productId)
    );
  };

  const subtotal = useMemo(() => {
    return cart.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    );
  }, [cart]);

  const discountAmount = useMemo(() => {
    return (subtotal * discount) / 100;
  }, [subtotal, discount]);

  const taxedAmount = useMemo(() => {
    return (subtotal - discountAmount) * TAX_RATE;
  }, [subtotal, discountAmount]);

  const total = useMemo(() => {
    return subtotal - discountAmount + taxedAmount;
  }, [subtotal, discountAmount, taxedAmount]);

  const filteredProducts = useMemo(() => {
    if (!isManualSearch) return [];
    return allProducts.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, isManualSearch]);

  const handleBarcodeScan = (barcode: string) => {
    if (!barcode) return;

    let product = allProducts.find(p => p.barcode === barcode);
    if (!product) {
        product = allProducts.find(p => p.barcode.endsWith(barcode));
    }

    if (product) {
      addToCart(product);
      toast({
        title: "Item Added",
        description: `${product.name} added to cart.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Product Not Found",
        description: `No product found with barcode: ${barcode}`,
      });
    }
    setScannedBarcode(''); // Clear the input after processing
  }

  const handleCompleteSale = (paymentMethod: string) => {
    if (cart.length === 0) {
      toast({
        variant: "destructive",
        title: "Empty Cart",
        description: "Cannot complete sale with an empty cart.",
      });
      return;
    }

    const cashierId = localStorage.getItem('user_id') || '0';
    const cashierName = localStorage.getItem('user_name') || 'Unknown';

    // Generate a 7-character sale ID: 1 letter + 6 numbers
    const saleId = `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String(Math.floor(100000 + Math.random() * 900000))}`;

    const saleData: CompletedSale = {
        id: saleId,
        cart,
        subtotal,
        discountAmount,
        taxedAmount,
        total,
        date: new Date().toLocaleString(),
        paymentMethod,
        cashierId,
        cashierName,
    };
    
    if (paymentMethod === 'Cash') {
        const received = parseFloat(amountReceived);
        if (!isNaN(received)) {
            saleData.amountReceived = received;
            saleData.changeDue = received > total ? received - total : 0;
        }
    }

    setCompletedSale(saleData);
    setIsPaymentDialogOpen(false);
    setIsReceiptOpen(true);
    
    toast({
      title: "Sale Complete!",
      description: `Total: Ksh ${total.toFixed(2)}. Paid with ${paymentMethod}.`,
    });

    // Reset for next sale
    setCart([]);
    setDiscount(0);
    setIsAgeVerified(false);
    setAmountReceived("");
    barcodeInputRef.current?.focus();
  };

  return (
    <>
      <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-theme(spacing.14)-theme(spacing.12))] non-printable">
        <div className="md:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader>
               <div className="flex gap-2">
                 <div className="flex-1 relative">
                    <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        ref={barcodeInputRef}
                        id="checkout-barcode-scanner"
                        name="checkout-barcode-scanner"
                        placeholder="Scan Barcode to Checkout..."
                        value={scannedBarcode}
                        onChange={(e) => setScannedBarcode(e.target.value)}
                        onKeyDown={(e) => {
                           if (e.key === 'Enter') {
                             e.preventDefault();
                             handleBarcodeScan(e.currentTarget.value);
                           }
                        }}
                        onFocus={() => setIsManualSearch(false)}
                        className="pl-10"
                        autoComplete="off"
                    />
                 </div>
                 <Button variant="outline" onClick={() => setIsManualSearch(prev => !prev)}>
                   <Search className="mr-2 h-4 w-4" />
                   Manual Search
                 </Button>
              </div>

            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4">
              { isManualSearch && (
                <Input
                  id="product-search"
                  name="product-search"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm mb-4"
                  autoComplete="off"
                  autoFocus
                />
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                { isManualSearch ? (
                    filteredProducts.map((product) => (
                      <Card
                        key={product.id}
                        className="overflow-hidden cursor-pointer hover:border-primary transition-colors group"
                        onClick={() => addToCart(product)}
                      >
                        <div className="relative aspect-square w-full">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                            data-ai-hint={product.imageHint}
                          />
                        </div>
                        <div className="p-3">
                          <h3 className="font-semibold text-sm truncate">
                            {product.name}
                          </h3>
                          <p className="text-muted-foreground text-xs">
                            Ksh {product.price.toFixed(2)}
                          </p>
                        </div>
                      </Card>
                    ))
                ) : (
                    <div className="col-span-full h-full flex flex-col items-center justify-center text-muted-foreground">
                        <ScanLine className="h-16 w-16 mb-4" />
                        <h2 className="text-lg font-semibold">Ready to Scan</h2>
                        <p>Scan a product's barcode to add it to the cart.</p>
                    </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-1">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Current Sale</CardTitle>
                <AgeVerificationDialog
                  onVerify={() => setIsAgeVerified(true)}
                  isVerified={isAgeVerified}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-muted-foreground text-center pt-10">
                  Cart is empty
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-4"
                  >
                    <Image
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      width={48}
                      height={48}
                      className="rounded-md object-cover"
                      data-ai-hint={item.product.imageHint}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Ksh {item.product.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                      >
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                      <span>{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                      >
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 !p-4 border-t">
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Ksh {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Label htmlFor="discount-percent">Discount <Percent className="h-4 w-4" /></Label>
                  </span>
                  <Input
                    type="number"
                    id="discount-percent"
                    name="discount-percent"
                    value={discount}
                    onChange={(e) =>
                      setDiscount(
                        Math.max(0, Math.min(100, Number(e.target.value)))
                      )
                    }
                    className="h-8 w-20 text-right"
                    placeholder="0"
                  />
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Discount Amount</span>
                    <span>-Ksh {discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax ({(TAX_RATE * 100).toFixed(0)}%)</span>
                  <span>+Ksh {taxedAmount.toFixed(2)}</span>
                </div>
              </div>
              <Separator />
              <div className="w-full flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span>Ksh {total.toFixed(2)}</span>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={() => setIsPaymentDialogOpen(true)}
                disabled={cart.some(item => item.product.category === 'Beer' || item.product.category === 'Wine' || item.product.category === 'Spirits') && !isAgeVerified || cart.length === 0}
              >
                Proceed to Payment
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <PaymentDialog
        isOpen={isPaymentDialogOpen}
        onOpenChange={setIsPaymentDialogOpen}
        total={total}
        amountReceived={amountReceived}
        setAmountReceived={setAmountReceived}
        onCompleteSale={handleCompleteSale}
      />

      {isPrinting && completedSale && (
        <div className="printable-area">
          <Receipt sale={completedSale} ref={receiptRef} />
        </div>
      )}

      {!isPrinting && (
        <ReceiptDialog
            isOpen={isReceiptOpen}
            onOpenChange={setIsReceiptOpen}
            sale={completedSale}
            handlePrint={handlePrint}
            ref={receiptRef}
        />
      )}
    </>
  );
}

function AgeVerificationDialog({
  onVerify,
  isVerified,
}: {
  onVerify: () => void;
  isVerified: boolean;
}) {
  if (isVerified) {
    return (
      <Badge
        variant="secondary"
        className="border-green-400/30 bg-green-500/20 text-green-400"
      >
        <UserCheck className="mr-1 h-4 w-4" /> Verified
      </Badge>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <AlertTriangle className="mr-2 h-4 w-4" /> Verify Age
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Age Verification Required</AlertDialogTitle>
          <AlertDialogDescription>
            Please verify the customer's age using a valid ID. By clicking
            "Verify", you confirm the customer is of legal drinking age.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onVerify}
            className="bg-primary hover:bg-primary/90"
          >
            Verify
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function PaymentDialog({
    isOpen,
    onOpenChange,
    total,
    amountReceived,
    setAmountReceived,
    onCompleteSale,
} : {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    total: number;
    amountReceived: string;
    setAmountReceived: (value: string) => void;
    onCompleteSale: (paymentMethod: string) => void;
}) {
    const changeDue = useMemo(() => {
        const received = parseFloat(amountReceived);
        if (!isNaN(received) && received > total) {
            return received - total;
        }
        return 0;
    }, [amountReceived, total]);

    const isCashPaymentValid = useMemo(() => {
        const received = parseFloat(amountReceived);
        return !isNaN(received) && received >= total;
    }, [amountReceived, total]);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="non-printable">
                <DialogHeader>
                    <DialogTitle>Payment</DialogTitle>
                    <DialogDescription>
                        Select a payment method to complete the sale. Total: Ksh {total.toFixed(2)}
                    </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="card" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="card"><CreditCard className="mr-2"/>Card</TabsTrigger>
                        <TabsTrigger value="cash"><Wallet className="mr-2"/>Cash</TabsTrigger>
                        <TabsTrigger value="mpesa"><Landmark className="mr-2"/>Mpesa</TabsTrigger>
                    </TabsList>
                    <TabsContent value="card" className="py-4">
                         <Button size="lg" className="w-full" onClick={() => onCompleteSale('Card')}>
                            Complete Sale
                        </Button>
                    </TabsContent>
                    <TabsContent value="cash" className="py-4 space-y-4">
                        <div className="space-y-2">
                           <Label htmlFor="amount-received">Amount Received</Label>
                           <Input
                             id="amount-received"
                             name="amount-received"
                             type="number"
                             value={amountReceived}
                             onChange={(e) => setAmountReceived(e.target.value)}
                             placeholder="e.g., 20.00"
                           />
                        </div>
                        {amountReceived && <div className="text-sm">
                            <p>Total: <span className="font-medium">Ksh {total.toFixed(2)}</span></p>
                            <p>Change Due: <span className="font-medium text-primary">Ksh {changeDue.toFixed(2)}</span></p>
                        </div>}
                        <Button size="lg" className="w-full" onClick={() => onCompleteSale('Cash')} disabled={!isCashPaymentValid}>
                            Complete Sale
                        </Button>
                    </TabsContent>
                    <TabsContent value="mpesa" className="py-4">
                         <Button size="lg" className="w-full" onClick={() => onCompleteSale('Mpesa')}>
                            Complete Sale
                        </Button>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}

const ReceiptDialog = React.forwardRef<HTMLDivElement, {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    sale: CompletedSale | null;
    handlePrint: () => void;
}>(({ isOpen, onOpenChange, sale, handlePrint }, ref) => {
    if (!sale) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md non-printable">
                <DialogHeader>
                    <DialogTitle>Sale Receipt</DialogTitle>
                    <DialogDescription>
                        Transaction completed successfully.
                    </DialogDescription>
                </DialogHeader>
                <div className="printable-area-container">
                  <ScrollArea className="h-96 w-full">
                    <div className="p-4 pr-6">
                        <Receipt sale={sale} ref={ref} />
                    </div>
                  </ScrollArea>
                </div>
                <DialogFooter className="pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                    <Button onClick={handlePrint}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print Receipt
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
});
ReceiptDialog.displayName = "ReceiptDialog";
