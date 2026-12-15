import { useCallback, useEffect, useRef, useState } from 'react';
import StatusBanner from '../components/StatusBanner';
import { ApiClientError } from '../services/apiClient';
import { productService } from '../services/productService';
import type { Product, ProductCategory } from '../types/coffee';
import { formatBaht, getCategoryLabel } from '../utils/formatters';
import {
  validateProductForm,
  type ProductFormErrors,
  type ProductFormFields,
} from '../utils/validators';

const INITIAL_FORM: ProductFormFields = {
  name: '',
  thaiName: '',
  description: '',
  category: 'beverage',
  price: '',
};

export default function MenuAdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formValues, setFormValues] = useState<ProductFormFields>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<ProductFormErrors>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const loadProducts = useCallback(async (search = '') => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const data = await productService.list({ search, signal: controller.signal });
      setProducts(data);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error('Failed to load products:', error);
      setFeedback({ type: 'error', message: 'ไม่สามารถโหลดข้อมูลสินค้าได้' });
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    return () => abortRef.current?.abort();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormValues(INITIAL_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormValues({
      name: product.name,
      thaiName: product.thaiName,
      description: product.description,
      category: product.category,
      price: String(product.price),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSaveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateProductForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSaving(true);
    setFeedback(null);
    const payload = {
      name: formValues.name.trim(),
      thaiName: formValues.thaiName.trim(),
      description: formValues.description.trim(),
      category: formValues.category,
      price: Number(formValues.price),
    };

    try {
      if (editingProduct) {
        await productService.updateByName(editingProduct.name, payload);
        setFeedback({ type: 'success', message: `แก้ไขเมนู "${payload.thaiName}" เรียบร้อยแล้ว` });
      } else {
        await productService.create(payload);
        setFeedback({ type: 'success', message: `เพิ่มเมนู "${payload.thaiName}" เรียบร้อยแล้ว` });
      }
      setModalOpen(false);
      await loadProducts(searchInput.trim());
    } catch (error) {
      const msg =
        error instanceof ApiClientError && error.status === 409
          ? 'ชื่อเมนูภาษาอังกฤษหรือภาษาไทยซ้ำกับที่มีอยู่แล้ว'
          : 'บันทึกข้อมูลไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองใหม่';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await productService.removeByName(deleteTarget.name);
      setFeedback({ type: 'success', message: `ลบเมนู "${deleteTarget.thaiName}" เรียบร้อยแล้ว` });
      setDeleteTarget(null);
      await loadProducts(searchInput.trim());
    } catch (error) {
      console.error('Delete failed:', error);
      setFeedback({ type: 'error', message: 'ไม่สามารถลบเมนูได้ กรุณาลองใหม่' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section aria-labelledby="admin-heading">
      <div className="toolbar">
        <h1 id="admin-heading" style={{ margin: 0 }}>
          จัดการเมนูสินค้า
        </h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + เพิ่มเมนูใหม่
        </button>
      </div>

      {feedback && <StatusBanner type={feedback.type} message={feedback.message} />}

      <div className="toolbar">
        <form
          className="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            void loadProducts(searchInput.trim());
          }}
        >
          <label htmlFor="admin-search" className="skip-link">
            ค้นหาสินค้า
          </label>
          <input
            id="admin-search"
            type="search"
            className="input"
            placeholder="ค้นหาชื่อเมนู (ไทย / อังกฤษ)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            ค้นหา
          </button>
        </form>
      </div>

      {loading ? (
        <p role="status">กำลังโหลดรายการสินค้า...</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ชื่อไทย</th>
                <th>ชื่ออังกฤษ</th>
                <th>หมวดหมู่</th>
                <th>ราคา</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    ไม่พบรายการสินค้า
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.thaiName}</strong>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {product.description}
                      </div>
                    </td>
                    <td>{product.name}</td>
                    <td>
                      <span className="badge">{getCategoryLabel(product.category)}</span>
                    </td>
                    <td>{formatBaht(product.price)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => openEditModal(product)}
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => setDeleteTarget(product)}
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
          <div className="modal-dialog">
            <h2 id="form-modal-title" style={{ marginTop: 0 }}>
              {editingProduct ? `แก้ไขเมนู: ${editingProduct.thaiName}` : 'เพิ่มเมนูใหม่'}
            </h2>
            <form onSubmit={handleSaveProduct} noValidate>
              <div className="form-field">
                <label htmlFor="prod-name">ชื่อภาษาอังกฤษ</label>
                <input
                  id="prod-name"
                  className="input"
                  value={formValues.name}
                  onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
                />
                {formErrors.name && <span className="field-error">{formErrors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="prod-thai">ชื่อภาษาไทย</label>
                <input
                  id="prod-thai"
                  className="input"
                  value={formValues.thaiName}
                  onChange={(e) => setFormValues({ ...formValues, thaiName: e.target.value })}
                />
                {formErrors.thaiName && <span className="field-error">{formErrors.thaiName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="prod-desc">คำอธิบาย</label>
                <textarea
                  id="prod-desc"
                  className="textarea"
                  rows={2}
                  value={formValues.description}
                  onChange={(e) => setFormValues({ ...formValues, description: e.target.value })}
                />
                {formErrors.description && (
                  <span className="field-error">{formErrors.description}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="prod-category">หมวดหมู่</label>
                <select
                  id="prod-category"
                  className="select"
                  value={formValues.category}
                  onChange={(e) =>
                    setFormValues({ ...formValues, category: e.target.value as ProductCategory })
                  }
                >
                  <option value="beverage">เครื่องดื่ม (beverage)</option>
                </select>
                {formErrors.category && <span className="field-error">{formErrors.category}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="prod-price">ราคา (บาท)</label>
                <input
                  id="prod-price"
                  type="number"
                  min="0"
                  step="1"
                  className="input"
                  value={formValues.price}
                  onChange={(e) => setFormValues({ ...formValues, price: e.target.value })}
                />
                {formErrors.price && <span className="field-error">{formErrors.price}</span>}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-dialog">
            <h2 id="delete-modal-title" style={{ marginTop: 0 }}>
              ยืนยันการลบเมนู
            </h2>
            <p>
              ต้องการลบเมนู <strong>{deleteTarget.thaiName}</strong> ({deleteTarget.name}) ใช่หรือไม่?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
              >
                {deleting ? 'กำลังลบ...' : 'ลบเมนู'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
