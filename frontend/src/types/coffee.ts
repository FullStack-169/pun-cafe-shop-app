export type ProductCategory = 'beverage';

export interface Product {
  id: string;
  name: string;
  thaiName: string;
  description: string;
  category: ProductCategory;
  price: number;
}

export interface ProductInput {
  name: string;
  thaiName: string;
  description: string;
  category: ProductCategory;
  price: number;
}

export interface CartEntry {
  product: Product;
  quantity: number;
}

export interface OrderBillSummary {
  id: string;
  customerName: string;
  createdAt: string;
}

export interface OrderLineItem {
  id: string;
  orderList: string;
  product: Product | null;
  price: number;
  quantity: number;
}

export interface OrderBillDetail extends OrderBillSummary {
  orders: OrderLineItem[];
}
