
"use client";

import { useState, useRef, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import { products as initialProducts, type Product } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Pencil, PlusCircle, Bot, Loader2, Lightbulb, AlertTriangle, ScanLine } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { checkStockVariance } from "@/ai/flows/intelligent-stock-alerts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  barcode: z.string().min(1, "Barcode is required"),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  quantity: z.coerce.number().int().min(0, "Quantity must be a non-negative integer"),
  lowStockThreshold: z.coerce.number().int().min(0, "Threshold must be a non-negative integer"),
  batchNumber: z.string().min(1, "Batch number is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();
  const [scannedBarcode, setScannedBarcode] = useState('');
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      barcode: "",
      category: "",
      price: 0,
      quantity: 0,
      lowStockThreshold: 10,
      batchNumber: "",
      expiryDate: "",
    },
  });

  useEffect(() => {
    if (barcodeInputRef.current) {
        barcodeInputRef.current.focus();
    }
  }, []);

  const openDialog = (product: Product | null, barcode?: string) => {
    setEditingProduct(product);
    if (product) {
      form.reset(product);
    } else {
      form.reset({
        name: "",
        barcode: barcode || "",
        category: "",
        price: 0,
        quantity: 0,
        lowStockThreshold: 10,
        batchNumber: "",
        expiryDate: "",
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (values: ProductFormValues) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...p, ...values } as Product : p));
      toast({ title: "Product Updated", description: `${values.name} has been updated.` });
    } else {
      const placeholder = PlaceHolderImages[products.length % PlaceHolderImages.length] || PlaceHolderImages[0];
      const newProduct: Product = {
        id: `PROD${String(products.length + 1).padStart(3, '0')}`,
        imageUrl: placeholder.imageUrl,
        imageHint: placeholder.imageHint,
        ...values
      };
      setProducts([...products, newProduct]);
      toast({ title: "Product Added", description: `${values.name} has been added.` });
    }
    setIsDialogOpen(false);
    setEditingProduct(null);
    setScannedBarcode('');
    barcodeInputRef.current?.focus();
  };

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const barcode = e.currentTarget.value;
        if (!barcode) return;

        let existingProduct = products.find(p => p.barcode === barcode);
        if (!existingProduct) {
            existingProduct = products.find(p => p.barcode.endsWith(barcode));
        }

        if (existingProduct) {
            toast({
                title: "Product Found",
                description: `${existingProduct.name} is already in the inventory.`,
            });
            // Optional: highlight the row
            const row = document.getElementById(`product-row-${existingProduct.id}`);
            row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            row?.classList.add('animate-pulse', 'bg-primary/20');
            setTimeout(() => row?.classList.remove('animate-pulse', 'bg-primary/20'), 3000);

        } else {
            toast({
                title: "New Barcode Scanned",
                description: `Add details for new product with barcode: ${barcode}`,
            });
            openDialog(null, barcode);
        }
        setScannedBarcode(''); // Clear the input after processing
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-2xl font-bold font-headline">Inventory</h1>
        <div className="flex-1 max-w-sm relative">
          <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            ref={barcodeInputRef}
            id="barcode-scanner"
            name="barcode-scanner"
            placeholder="Scan Barcode to Add/Find..."
            value={scannedBarcode}
            onChange={(e) => setScannedBarcode(e.target.value)}
            onKeyDown={handleBarcodeScan}
            className="pl-10"
            autoComplete="off"
          />
        </div>
        <div className="flex gap-2">
            <ReorderSuggestions products={products} />
            <StockAlert />
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openDialog(null)}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                  <DialogDescription>
                    {editingProduct ? 'Update the details for this product.' : 'Add the details for the newly scanned product.'}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <FormField control={form.control} name="barcode" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Barcode</FormLabel>
                        <FormControl><Input {...field} autoComplete="off" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl><Input {...field} autoComplete="product-name" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                     <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="batchNumber" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Batch #</FormLabel>
                            <FormControl><Input {...field} autoComplete="off" /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="expiryDate" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Date</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                    </div>
                    <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl><Input {...field} autoComplete="category" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-3 gap-4">
                      <FormField control={form.control} name="price" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price</FormLabel>
                          <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="quantity" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="lowStockThreshold" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Low Stock At</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <DialogFooter>
                      <Button type="submit">Save Changes</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
        </div>
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px] hidden sm:table-cell">Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Barcode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Batch #</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="w-[100px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow id={`product-row-${product.id}`} key={product.id} className={`transition-colors ${product.quantity <= product.lowStockThreshold ? 'bg-destructive/10' : ''}`}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="rounded-md"
                        data-ai-hint={product.imageHint}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="font-mono text-xs">{product.barcode}</TableCell>
                    <TableCell>
                      {product.quantity <= product.lowStockThreshold ? (
                        <Badge variant="destructive">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="secondary">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{product.batchNumber}</TableCell>
                    <TableCell>{new Date(product.expiryDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">Ksh {product.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{product.quantity}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openDialog(product)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StockAlert() {
  const [open, setOpen] = useState(false);
  const [productName, setProductName] = useState('');
  const [expectedQuantity, setExpectedQuantity] = useState('');
  const [actualQuantity, setActualQuantity] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCheckVariance = async () => {
    setIsLoading(true);
    try {
      const result = await checkStockVariance({
        itemName: productName,
        expectedQuantity: parseInt(expectedQuantity),
        actualQuantity: parseInt(actualQuantity),
        varianceThreshold: 10, // Example threshold
      });

      if (result.hasVariance && result.alertMessage) {
        toast({
          variant: "destructive",
          title: "Intelligent Stock Alert",
          description: <p className="font-mono text-xs">{result.alertMessage}</p>,
          duration: 9000,
        });
      } else {
        toast({
          title: "Stock Check Complete",
          description: `No significant variance detected for ${productName}.`,
        });
      }
      setOpen(false);
      setProductName('');
      setExpectedQuantity('');
      setActualQuantity('');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to check stock variance.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Bot className="mr-2 h-4 w-4" />
          Check Variance
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Intelligent Stock Variance Check</DialogTitle>
          <DialogDescription>
            Manually check for discrepancies between expected (system) and actual (counted) stock quantities.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input name="productName" id="productName" placeholder="Product Name" value={productName} onChange={(e) => setProductName(e.target.value)} autoComplete="product-name" />
          <Input name="expectedQuantity" id="expectedQuantity" placeholder="Expected Quantity (from system)" type="number" value={expectedQuantity} onChange={(e) => setExpectedQuantity(e.target.value)} />
          <Input name="actualQuantity" id="actualQuantity" placeholder="Actual (Counted) Quantity" type="number" value={actualQuantity} onChange={(e) => setActualQuantity(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCheckVariance} disabled={isLoading || !productName || !expectedQuantity || !actualQuantity}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Checking...' : 'Check Variance'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReorderSuggestions({ products }: { products: Product[]}) {
    const [open, setOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const getSuggestions = async () => {
        setIsLoading(true);
        setSuggestions([]);
        try {
            const lowStockProducts = products
                .filter(p => p.quantity <= p.lowStockThreshold)
                .map(p => ({ name: p.name, quantity: p.quantity, threshold: p.lowStockThreshold }));
            
            // This is a mock implementation. In a real app, you would call a Genkit flow
            // that analyzes sales data and provides more intelligent suggestions.
            setTimeout(() => {
                if (lowStockProducts.length > 0) {
                    const suggestedItems = lowStockProducts.map(p => `Restock ${p.name} (Current: ${p.quantity}, Threshold: ${p.threshold})`);
                    setSuggestions(suggestedItems);
                } else {
                    setSuggestions(["All products are well-stocked."]);
                }
                setIsLoading(false);
            }, 1000);

        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to generate reorder suggestions.",
            });
            setIsLoading(false);
        }
    }

    const handleOpen = (isOpen: boolean) => {
        setOpen(isOpen);
        if(isOpen) {
            getSuggestions();
        }
    }

    return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Lightbulb className="mr-2 h-4 w-4" />
          Reorder Suggestions
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Reorder Suggestions</DialogTitle>
          <DialogDescription>
            Based on current stock levels and low stock thresholds, here are some suggested products to reorder.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
                <Loader2 className="mr-2 h-8 w-8 animate-spin" />
                <span>Analyzing sales data...</span>
            </div>
          ) : (
            <ul className="space-y-2 list-disc pl-5">
              {suggestions.map((suggestion, index) => (
                  <li key={index} className="text-sm">{suggestion}</li>
              ))}
            </ul>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    

    
