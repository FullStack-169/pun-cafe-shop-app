import { useCallback, useEffect, useRef, useState } from 'react';
import StatusBanner from '../components/StatusBanner';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import type { CartEntry, Product, ProductCategory } from '../types/coffee';
import { formatBaht, getCategoryLabel, getCategoryUnit } from '../utils/formatters';
import { validateCustomerName } from '../utils/validators';

const ALL_CATEGORIES: ProductCategory[] = ['beverage'];

export default function MenuOrderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>(ALL_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const abortRef = useRef<AbortController | null>(null);

  const fetchMenu = useCallback(async (search: string, categories: ProductCategory[]) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (categories.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const list = await productService.list({
        search,
        categories,
        signal: controller.signal,
      });
      setProducts(list);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error('Failed to load menu:', error);
      setFeedback({ type: 'error', message: 'ไม่สามารถโหลดรายการเมนูได้ กรุณาลองใหม่อีกครั้ง' });
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchMenu(searchTerm, selectedCategories);
    return () => abortRef.current?.abort();
  }, [fetchMenu, searchTerm, selectedCategories]);

  const toggleCategory = (category: ProductCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category]
    );
  };

  const addToCart = (product: Product) => {
    setFeedback(null);
    setCart((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const totalAmount = cart.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateCustomerName(customerName);
    if (validationError) {
      setNameError(validationError);
      return;
    }
    if (cart.length === 0) {
      setFeedback({ type: 'error', message: 'กรุณาเลือกสินค้าอย่างน้อย 1 รายการ' });
      return;
    }

    setNameError(null);
    setSubmitting(true);
    setFeedback(null);

    try {
      await orderService.createBill({
        customerName: customerName.trim(),
        orders: cart.map((entry) => ({
          product: entry.product.id,
          quantity: entry.quantity,
        })),
      });
      setCart([]);
      setCustomerName('');
      setFeedback({ type: 'success', message: 'บันทึกคำสั่งซื้อเรียบร้อยแล้ว!' });
    } catch (error) {
      console.error('Checkout failed:', error);
      setFeedback({ type: 'error', message: 'ไม่สามารถบันทึกคำสั่งซื้อได้ กรุณาลองใหม่' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="menu-heading">
      <div className="hero-banner">
        <h1 id="menu-heading">ยินดีต้อนรับสู่ Lanna Brew Coffee</h1>
        <p>เลือกเครื่องดื่มสดใหม่ พร้อมส่งออเดอร์เข้าครัวทันที</p>
      </div>

      {feedback && <StatusBanner type={feedback.type} message={feedback.message} />}

      <div className="toolbar">
        <div className="search-form">
          <label htmlFor="menu-search" className="skip-link">
            ค้นหาเมนู
          </label>
          <input
            id="menu-search"
            type="search"
            className="input"
            placeholder="ค้นหาชื่อเมนู (ไทย / อังกฤษ)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group" role="group" aria-label="กรองตามหมวดหมู่">
          {ALL_CATEGORIES.map((category) => {
            const active = selectedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                className={`btn btn-chip ${active ? 'selected' : ''}`}
                onClick={() => toggleCategory(category)}
              >
                {getCategoryLabel(category)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pos-layout">
        <div>
          {loading ? (
            <p role="status">กำลังโหลดรายการเมนู...</p>
          ) : products.length === 0 ? (
            <div className="card">
              <p>ไม่พบเมนูที่ตรงกับเงื่อนไขการค้นหา</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article key={product.id} className="card">
                  <div>
                    <span className="badge">{getCategoryLabel(product.category)}</span>
                    <h2 style={{ margin: '0.5rem 0 0.15rem', fontSize: '1.1rem' }}>
                      {product.thaiName}
                    </h2>
                    <p style={{ margin: '0 0 0.4rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {product.name}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.92rem' }}>{product.description}</p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '0.5rem',
                    }}
                  >
                    <span className="price-tag">{formatBaht(product.price)}</span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => addToCart(product)}
                    >
                      + เพิ่มลงตะกร้า
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="cart-panel" aria-labelledby="cart-heading">
          <h2 id="cart-heading" style={{ marginTop: 0 }}>
            ตะกร้าสินค้า ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </h2>

          {cart.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>ยังไม่มีรายการในตะกร้า</p>
          ) : (
            <ul className="cart-list">
              {cart.map((entry) => (
                <li key={entry.product.id} className="cart-item">
                  <div>
                    <strong>{entry.product.thaiName}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {formatBaht(entry.product.price)} / {getCategoryUnit(entry.product.category)}
                    </div>
                  </div>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      aria-label={`ลดจำนวน ${entry.product.thaiName}`}
                      onClick={() => updateCartQuantity(entry.product.id, -1)}
                    >
                      -
                    </button>
                    <span>{entry.quantity}</span>
                    <button
                      type="button"
                      aria-label={`เพิ่มจำนวน ${entry.product.thaiName}`}
                      onClick={() => updateCartQuantity(entry.product.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: '1.1rem',
              marginBlock: '1rem',
            }}
          >
            <span>ยอดรวม</span>
            <span>{formatBaht(totalAmount)}</span>
          </div>

          <form onSubmit={handleCheckout} noValidate>
            <div className="form-field">
              <label htmlFor="customer-name">ชื่อลูกค้า</label>
              <input
                id="customer-name"
                type="text"
                className="input"
                placeholder="เช่น คุณสมชาย"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                disabled={submitting}
                aria-invalid={Boolean(nameError)}
              />
              {nameError && <span className="field-error">{nameError}</span>}
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || cart.length === 0}
            >
              {submitting ? 'กำลังส่งคำสั่งซื้อ...' : 'ยืนยันคำสั่งซื้อ'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
