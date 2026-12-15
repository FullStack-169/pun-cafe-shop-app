import { useCallback, useEffect, useRef, useState } from 'react';
import StatusBanner from '../components/StatusBanner';
import { orderService } from '../services/orderService';
import type { OrderBillDetail, OrderBillSummary } from '../types/coffee';
import { formatBaht, formatThaiDateTime } from '../utils/formatters';

export default function OrderHistoryPage() {
  const [bills, setBills] = useState<OrderBillSummary[]>([]);
  const [detailsMap, setDetailsMap] = useState<Record<string, OrderBillDetail>>({});
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [loadingDetailIds, setLoadingDetailIds] = useState<Record<string, boolean>>({});
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const listAbortRef = useRef<AbortController | null>(null);

  const loadBills = useCallback(async (search = '') => {
    listAbortRef.current?.abort();
    const controller = new AbortController();
    listAbortRef.current = controller;

    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await orderService.listBills(search, controller.signal);
      setBills(data);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error('Failed to fetch order bills:', error);
      setErrorMessage('ไม่สามารถโหลดรายการบิลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadBills();
    return () => listAbortRef.current?.abort();
  }, [loadBills]);

  const toggleBill = async (billId: string) => {
    const nextOpen = !expandedIds[billId];
    setExpandedIds((prev) => ({ ...prev, [billId]: nextOpen }));

    if (nextOpen && !detailsMap[billId] && !loadingDetailIds[billId]) {
      setLoadingDetailIds((prev) => ({ ...prev, [billId]: true }));
      try {
        const detail = await orderService.getBillDetail(billId);
        setDetailsMap((prev) => ({ ...prev, [billId]: detail }));
      } catch (error) {
        console.error('Failed to fetch bill detail:', error);
      } finally {
        setLoadingDetailIds((prev) => ({ ...prev, [billId]: false }));
      }
    }
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadBills(searchInput.trim());
  };

  return (
    <section aria-labelledby="orders-heading">
      <h1 id="orders-heading" style={{ marginTop: 0 }}>
        รายการบิลสั่งซื้อ
      </h1>

      {errorMessage && <StatusBanner type="error" message={errorMessage} />}

      <div className="toolbar">
        <form className="search-form" onSubmit={handleSearchSubmit}>
          <label htmlFor="order-search" className="skip-link">
            ค้นหาตามชื่อลูกค้า
          </label>
          <input
            id="order-search"
            type="search"
            className="input"
            placeholder="ค้นหาตามชื่อลูกค้า..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            ค้นหา
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchInput('');
              void loadBills('');
            }}
          >
            ล้างค่า
          </button>
        </form>
      </div>

      {loading ? (
        <p role="status">กำลังโหลดรายการบิล...</p>
      ) : bills.length === 0 ? (
        <div className="card">
          <p>ยังไม่มีรายการคำสั่งซื้อ</p>
        </div>
      ) : (
        <div>
          {bills.map((bill) => {
            const isExpanded = Boolean(expandedIds[bill.id]);
            const detail = detailsMap[bill.id];
            const isLoadingDetail = Boolean(loadingDetailIds[bill.id]);
            const billTotal = detail
              ? detail.orders.reduce((sum, item) => sum + item.price * item.quantity, 0)
              : 0;

            return (
              <article key={bill.id} className="bill-card">
                <button
                  type="button"
                  className="bill-summary-btn"
                  aria-expanded={isExpanded}
                  onClick={() => void toggleBill(bill.id)}
                >
                  <div>
                    <strong>ลูกค้า: {bill.customerName}</strong>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {formatThaiDateTime(bill.createdAt)}
                    </div>
                  </div>
                  <span aria-hidden="true">{isExpanded ? '▲ ซ่อนรายละเอียด' : '▼ ดูรายการ'}</span>
                </button>

                {isExpanded && (
                  <div className="bill-details">
                    {isLoadingDetail ? (
                      <p>กำลังโหลดรายละเอียดบิล...</p>
                    ) : !detail ? (
                      <p style={{ color: 'var(--danger)' }}>โหลดรายละเอียดไม่สำเร็จ</p>
                    ) : (
                      <>
                        <table className="data-table" style={{ marginTop: '0.5rem' }}>
                          <thead>
                            <tr>
                              <th>เมนู</th>
                              <th>ราคาต่อหน่วย</th>
                              <th>จำนวน</th>
                              <th>รวม</th>
                            </tr>
                          </thead>
                          <tbody>
                            {detail.orders.map((item) => (
                              <tr key={item.id}>
                                <td>
                                  {item.product
                                    ? `${item.product.thaiName} (${item.product.name})`
                                    : 'สินค้าถูกลบออกจากเมนูแล้ว'}
                                </td>
                                <td>{formatBaht(item.price)}</td>
                                <td>{item.quantity}</td>
                                <td>{formatBaht(item.price * item.quantity)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <p style={{ textAlign: 'right', fontWeight: 700, marginBottom: 0 }}>
                          ยอดสุทธิ: {formatBaht(billTotal)}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
