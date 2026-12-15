import type { Product, ProductCategory, ProductInput } from '../types/coffee';
import { requestJson } from './apiClient';

export interface ProductQueryOptions {
  search?: string;
  categories?: ProductCategory[];
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}

export const productService = {
  async list(options: ProductQueryOptions = {}): Promise<Product[]> {
    const params = new URLSearchParams({
      limit: String(options.limit ?? 100),
      offset: String(options.offset ?? 0),
    });

    if (options.search?.trim()) {
      params.set('search', options.search.trim());
    }
    if (options.categories?.length) {
      params.set('filterCategory', options.categories.join(','));
    }

    const res = await requestJson<{ data: Product[] }>(`/api/products?${params.toString()}`, {
      signal: options.signal,
    });
    return res.data;
  },

  async create(payload: ProductInput): Promise<Product> {
    const res = await requestJson<{ data: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateByName(originalName: string, payload: Partial<ProductInput>): Promise<Product> {
    const res = await requestJson<{ data: Product }>(
      `/api/products/${encodeURIComponent(originalName)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async removeByName(name: string): Promise<void> {
    await requestJson<void>(`/api/products/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
  },
};
