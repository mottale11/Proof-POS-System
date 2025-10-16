
"use client";

import { useState } from "react";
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
import { Pencil, PlusCircle, Bot, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { checkStockVariance } from "@/ai/flows/intelligent-stock-alerts";
import { Card, CardContent } from "@/components/ui/card";

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  quantity: z.coerce.number().int().min(0, "Quantity must be a non-negative integer"),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", category: "", price: 0, quantity: 0 },
  });

  const openDialog = (product: Product | null) => {
    setEditingProduct(product);
    if (product) {
      form.reset(product);
    } else {
      form.reset({ name: "", category: "", price: 0, quantity: 0 });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (values: ProductFormValues) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === editingProduct.id ? { ...p, ...values } : p));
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
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-headline">Inventory Management</h1>
        <div className="flex gap-2">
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
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl><Input {...field} autoComplete="product-name" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl><Input {...field} autoComplete="category" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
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
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="w-[100px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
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
                    <TableCell>{product.category}</TableCell>
                    <TableCell className="text-right">${product.price.toFixed(2)}</TableCell>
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
        varianceThreshold: 10,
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
          Check Stock Variance
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Intelligent Stock Alert</DialogTitle>
          <DialogDescription>
            Enter the expected and actual quantities for an item to check for significant variance (e.g., due to miscounting or theft).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input placeholder="Product Name" value={productName} onChange={(e) => setProductName(e.target.value)} autoComplete="product-name" />
          <Input placeholder="Expected Quantity (from system)" type="number" value={expectedQuantity} onChange={(e) => setExpectedQuantity(e.target.value)} />
          <Input placeholder="Actual (Counted) Quantity" type="number" value={actualQuantity} onChange={(e) => setActualQuantity(e.target.value)} />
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
