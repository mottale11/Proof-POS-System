
import { PlaceHolderImages } from './placeholder-images';

export type Product = {
  id: string;
  name: string;
  barcode: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string;
  imageHint: string;
  lowStockThreshold: number;
  batchNumber: string;
  expiryDate: string;
};

const productDetails = [
  { id: 'PROD001', name: 'Vintage Bourbon', barcode: '850006634017', category: 'Whiskey', price: 55.00, quantity: 12, lowStockThreshold: 10, batchNumber: 'B01A', expiryDate: '2028-12-31' },
  { id: 'PROD002', name: 'Craft IPA', barcode: '793573197028', category: 'Beer', price: 8.50, quantity: 48, lowStockThreshold: 24, batchNumber: 'B02C', expiryDate: '2025-06-30' },
  { id: 'PROD003', name: 'Cabernet Sauvignon', barcode: '085000015299', category: 'Wine', price: 25.00, quantity: 8, lowStockThreshold: 12, batchNumber: 'B03W', expiryDate: '2027-08-15' },
  { id: 'PROD004', name: 'Premium Vodka', barcode: '086000011234', category: 'Vodka', price: 35.00, quantity: 40, lowStockThreshold: 15, batchNumber: 'B04V', expiryDate: '2030-01-01' },
  { id: 'PROD005', name: 'London Dry Gin', barcode: '7290000306356', category: 'Gin', price: 32.00, quantity: 3, lowStockThreshold: 15, batchNumber: 'B05G', expiryDate: '2029-05-20' },
  { id: 'PROD006', name: 'Aged Tequila', barcode: '602573216824', category: 'Tequila', price: 45.00, quantity: 5, lowStockThreshold: 10, batchNumber: 'B06T', expiryDate: '2032-03-10' },
  { id: 'PROD007', name: 'Spiced Rum', barcode: '087000010419', category: 'Rum', price: 28.00, quantity: 50, lowStockThreshold: 20, batchNumber: 'B07R', expiryDate: '2026-11-01' },
  { id: 'PROD008', name: 'Sake Junmai', barcode: '842345100115', category: 'Sake', price: 22.00, quantity: 15, lowStockThreshold: 10, batchNumber: 'B08S', expiryDate: '2025-09-01' },
];

export const products: Product[] = productDetails.map((p, index) => {
  const placeholder = PlaceHolderImages[index] || PlaceHolderImages[0];
  return {
    ...p,
    imageUrl: placeholder.imageUrl,
    imageHint: placeholder.imageHint,
  };
});


export type SaleItem = {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
};

export type Sale = {
  id: string;
  cashierId: string;
  cashierName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  date: string;
};

const today = new Date();
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);
const threeDaysAgo = new Date();
threeDaysAgo.setDate(today.getDate() - 3);
const fiveDaysAgo = new Date();
fiveDaysAgo.setDate(today.getDate() - 5);


export const sales: Sale[] = [
  {
    id: "A123456",
    cashierId: "2",
    cashierName: "cashier1",
    date: today.toISOString(),
    items: [
      { productId: "PROD001", productName: "Vintage Bourbon", quantity: 2, price: 55.00 },
      { productId: "PROD002", productName: "Craft IPA", quantity: 6, price: 8.50 },
    ],
    subtotal: 161.00,
    discount: 16.10,
    tax: 11.59,
    total: 156.49,
  },
  {
    id: "B789012",
    cashierId: "2",
    cashierName: "cashier1",
    date: today.toISOString(),
    items: [
      { productId: "PROD003", productName: "Cabernet Sauvignon", quantity: 3, price: 25.00 },
    ],
    subtotal: 75.00,
    discount: 0,
    tax: 6.00,
    total: 81.00,
  },
  {
    id: "C345678",
    cashierId: "1",
    cashierName: "admin",
    date: yesterday.toISOString(),
    items: [
      { productId: "PROD004", productName: "Premium Vodka", quantity: 1, price: 35.00 },
      { productId: "PROD005", productName: "London Dry Gin", quantity: 1, price: 32.00 },
    ],
    subtotal: 67.00,
    discount: 5.00,
    tax: 4.96,
    total: 66.96,
  },
   {
    id: "D901234",
    cashierId: "2",
    cashierName: "cashier1",
    date: threeDaysAgo.toISOString(),
    items: [
      { productId: "PROD006", productName: "Aged Tequila", quantity: 2, price: 45.00 },
    ],
    subtotal: 90.00,
    discount: 10.00,
    tax: 6.40,
    total: 86.40,
  },
  {
    id: "E567890",
    cashierId: "1",
    cashierName: "admin",
    date: fiveDaysAgo.toISOString(),
    items: [
      { productId: "PROD007", productName: "Spiced Rum", quantity: 4, price: 28.00 },
      { productId: "PROD008", productName: "Sake Junmai", quantity: 2, price: 22.00 },
    ],
    subtotal: 156.00,
    discount: 0,
    tax: 12.48,
    total: 168.48,
  }
];
