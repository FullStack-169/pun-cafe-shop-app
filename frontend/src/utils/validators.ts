import type { ProductCategory } from '../types/coffee';

export interface ProductFormFields {
  name: string;
  thaiName: string;
  description: string;
  category: ProductCategory;
  price: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormFields, string>>;

export function validateProductForm(values: ProductFormFields): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'กรุณากรอกชื่อเมนูภาษาอังกฤษ';
  }
  if (!values.thaiName.trim()) {
    errors.thaiName = 'กรุณากรอกชื่อเมนูภาษาไทย';
  }
  if (!values.description.trim()) {
    errors.description = 'กรุณากรอกคำอธิบายสินค้า';
  }
  if (values.category !== 'beverage') {
    errors.category = 'กรุณาเลือกหมวดหมู่ให้ถูกต้อง';
  }

  const parsedPrice = Number(values.price);
  if (values.price.trim() === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
    errors.price = 'ราคาต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  }

  return errors;
}

export function validateCustomerName(name: string): string | null {
  if (!name.trim()) {
    return 'กรุณากรอกชื่อลูกค้าก่อนยืนยันคำสั่งซื้อ';
  }
  return null;
}
