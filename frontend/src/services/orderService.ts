import type { OrderBillDetail, OrderBillSummary } from '../types/coffee';
import { requestJson } from './apiClient';

export interface CreateOrderPayload {
  customerName: string;
  orders: Array<{
    product: string;
    quantity: number;
  }>;
}

export const orderService = {
  async listBills(search = '', signal?: AbortSignal): Promise<OrderBillSummary[]> {
    const params = new URLSearchParams({ limit: '100', offset: '0' });
    if (search.trim()) {
      params.set('search', search.trim());
    }

    const res = await requestJson<{ data: OrderBillSummary[] }>(`/api/orders?${params.toString()}`, {
      signal,
    });
    return res.data;
  },

  async getBillDetail(orderListId: string, signal?: AbortSignal): Promise<OrderBillDetail> {
    const res = await requestJson<{ data: OrderBillDetail }>(
      `/api/orders/${encodeURIComponent(orderListId)}`,
      { signal }
    );
    return res.data;
  },

  async createBill(payload: CreateOrderPayload): Promise<OrderBillDetail> {
    const res = await requestJson<{ data: OrderBillDetail }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
