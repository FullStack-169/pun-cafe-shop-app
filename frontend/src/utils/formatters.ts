import type { ProductCategory } from '../types/coffee';

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`;
}

export function formatThaiDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function getCategoryLabel(category: ProductCategory | string): string {
  if (category === 'beverage') return 'เครื่องดื่ม';
  return category;
}

export function getCategoryUnit(category: ProductCategory | string): string {
  if (category === 'beverage') return 'แก้ว';
  return 'รายการ';
}
