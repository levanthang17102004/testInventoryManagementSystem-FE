import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import type {
  Department,
  Product,
  ReceiptFormInput,
  ReceiptItemInput,
  Warehouse,
} from "../types";

const today = () => new Date().toISOString().slice(0, 10);

const emptyItem = (): ReceiptItemInput => ({
  product_id: 0,
  document_quantity: 0,
  actual_quantity: 1,
  unit_price: 0,
});

const emptyForm = (): ReceiptFormInput => ({
  receipt_date: today(),
  department_id: null,
  warehouse_id: null,
  delivered_by: "",
  received_by: "",
  accountant: "",
  warehouse_keeper: "",
  reference_document: "",
  debit_account: "",
  credit_account: "",
  total_amount_text: "",
  attached_documents_count: 0,
  note: "",
  items: [emptyItem()],
});

export function ReceiptFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<ReceiptFormInput>(emptyForm());
  const [departments, setDepartments] = useState<Department[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receiptNo, setReceiptNo] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    if (isEdit) return;
    setPreviewLoading(true);
    void api.receipts
      .previewNumber(form.receipt_date)
      .then((r) => setReceiptNo(r.receipt_no))
      .catch(() => setReceiptNo("—"))
      .finally(() => setPreviewLoading(false));
  }, [form.receipt_date, isEdit]);

  useEffect(() => {
    void (async () => {
      try {
        const [d, w, p] = await Promise.all([
          api.departments.list(),
          api.warehouses.list(),
          api.products.list(),
        ]);
        setDepartments(d);
        setWarehouses(w);
        setProducts(p);

        if (id) {
          const receipt = await api.receipts.get(Number(id));
          setReceiptNo(receipt.receipt_no);
          setForm({
            receipt_date: receipt.receipt_date.slice(0, 10),
            department_id: receipt.department_id,
            warehouse_id: receipt.warehouse_id,
            delivered_by: receipt.delivered_by ?? "",
            received_by: receipt.received_by ?? "",
            accountant: receipt.accountant ?? "",
            warehouse_keeper: receipt.warehouse_keeper ?? "",
            reference_document: receipt.reference_document ?? "",
            debit_account: receipt.debit_account ?? "",
            credit_account: receipt.credit_account ?? "",
            total_amount_text: receipt.total_amount_text ?? "",
            attached_documents_count: receipt.attached_documents_count,
            note: receipt.note ?? "",
            items: (receipt.items ?? []).map((item) => ({
              product_id: item.product_id,
              document_quantity: Number(item.document_quantity),
              actual_quantity: Number(item.actual_quantity),
              unit_price: Number(item.unit_price),
            })),
          });
        } else if (p.length > 0) {
          setForm((f) => ({
            ...f,
            items: [{ ...emptyItem(), product_id: p[0].id }],
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function updateItem(index: number, patch: Partial<ReceiptItemInput>) {
    setForm((f) => ({
      ...f,
      items: f.items.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function addItem() {
    const firstProduct = products[0]?.id ?? 0;
    setForm((f) => ({
      ...f,
      items: [...f.items, { ...emptyItem(), product_id: firstProduct }],
    }));
  }

  function removeItem(index: number) {
    if (form.items.length <= 1) return;
    setForm((f) => ({
      ...f,
      items: f.items.filter((_, i) => i !== index),
    }));
  }

  function buildPayload(): ReceiptFormInput {
    const trim = (s: string) => s.trim();
    return {
      receipt_date: form.receipt_date,
      department_id: form.department_id,
      warehouse_id: form.warehouse_id,
      delivered_by: trim(form.delivered_by),
      received_by: trim(form.received_by),
      accountant: trim(form.accountant),
      warehouse_keeper: trim(form.warehouse_keeper),
      reference_document: trim(form.reference_document),
      debit_account: trim(form.debit_account),
      credit_account: trim(form.credit_account),
      total_amount_text: trim(form.total_amount_text),
      attached_documents_count: form.attached_documents_count,
      note: trim(form.note),
      items: form.items.map((item) => ({
        product_id: Number(item.product_id),
        document_quantity: Number(item.document_quantity) || 0,
        actual_quantity: Number(item.actual_quantity),
        unit_price: Number(item.unit_price),
      })),
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (products.length === 0) {
      setError("Cần tạo ít nhất một vật tư trước khi lập phiếu");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = buildPayload();
      if (isEdit && id) {
        await api.receipts.update(Number(id), payload);
      } else {
        await api.receipts.create(payload);
      }
      navigate("/receipts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu phiếu");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="empty">Đang tải...</div>;
  }

  return (
    <>
      <div className="page-header">
        <h2>{isEdit ? "Sửa phiếu nhập" : "Lập phiếu nhập kho"}</h2>
        <Link to="/receipts" className="btn btn-secondary">
          Quay lại
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {products.length === 0 && (
        <div className="alert alert-error">
          Chưa có vật tư. Vui lòng thêm vật tư trước khi lập phiếu.{" "}
          <Link to="/products">Đến danh mục vật tư</Link>
        </div>
      )}

      <form className="card" style={{ padding: "1.25rem" }} onSubmit={(e) => void handleSubmit(e)}>
        <div className="form-grid form-grid-2" style={{ marginBottom: "1rem" }}>
          <div className="field">
            <label>Số phiếu</label>
            <input
              readOnly
              value={
                isEdit
                  ? receiptNo
                  : previewLoading
                    ? "Đang tạo mã..."
                    : receiptNo || "Tự động khi lưu"
              }
              className="input-readonly"
            />
            {!isEdit && (
              <small className="field-hint">
                Mã dự kiến theo ngày lập (PNK-YYYYMMDD-xxx), chốt khi lưu phiếu
              </small>
            )}
          </div>
          <div className="field">
            <label>Ngày lập phiếu *</label>
            <input
              required
              type="date"
              value={form.receipt_date}
              onChange={(e) => setForm({ ...form, receipt_date: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Đơn vị / Bộ phận</label>
            <select
              value={form.department_id ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  department_id: e.target.value ? Number(e.target.value) : null,
                })
              }
            >
              <option value="">— Chọn —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Kho nhập</label>
            <select
              value={form.warehouse_id ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  warehouse_id: e.target.value ? Number(e.target.value) : null,
                })
              }
            >
              <option value="">— Chọn —</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Người giao hàng</label>
            <input
              value={form.delivered_by}
              onChange={(e) => setForm({ ...form, delivered_by: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Người nhận / Lập phiếu</label>
            <input
              value={form.received_by}
              onChange={(e) => setForm({ ...form, received_by: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Kế toán trưởng</label>
            <input
              value={form.accountant}
              onChange={(e) => setForm({ ...form, accountant: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Thủ kho</label>
            <input
              value={form.warehouse_keeper}
              onChange={(e) =>
                setForm({ ...form, warehouse_keeper: e.target.value })
              }
            />
          </div>
        </div>

        <div className="page-header" style={{ marginTop: "0.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Chi tiết hàng hóa</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
            Thêm dòng
          </button>
        </div>

        <div className="table-wrap items-table" style={{ marginBottom: "1rem" }}>
          <table>
            <thead>
              <tr>
                <th>Vật tư *</th>
                <th>SL chứng từ</th>
                <th>SL thực nhập *</th>
                <th>Đơn giá *</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {form.items.map((item, index) => (
                <tr key={index}>
                  <td>
                    <select
                      required
                      value={item.product_id || ""}
                      onChange={(e) =>
                        updateItem(index, { product_id: Number(e.target.value) })
                      }
                    >
                      <option value="" disabled>
                        Chọn vật tư
                      </option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} — {p.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.document_quantity}
                      onChange={(e) =>
                        updateItem(index, {
                          document_quantity: Number(e.target.value),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0.01}
                      step="any"
                      required
                      value={item.actual_quantity}
                      onChange={(e) =>
                        updateItem(index, {
                          actual_quantity: Number(e.target.value),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      required
                      value={item.unit_price}
                      onChange={(e) =>
                        updateItem(index, { unit_price: Number(e.target.value) })
                      }
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeItem(index)}
                      disabled={form.items.length <= 1}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="field" style={{ marginBottom: "1rem" }}>
          <label>Ghi chú</label>
          <textarea
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || products.length === 0}
          >
            {saving ? "Đang lưu..." : "Lưu phiếu"}
          </button>
          <Link to="/receipts" className="btn btn-secondary">
            Hủy
          </Link>
        </div>
      </form>
    </>
  );
}
