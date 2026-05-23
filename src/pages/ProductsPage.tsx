import { useState } from "react";
import { api } from "../api/client";
import { Modal } from "../components/Modal";
import { useCrudList } from "../hooks/useCrudList";
import type { Product } from "../types";

type FormState = {
  code: string;
  name: string;
  description: string;
  unit: string;
};

const emptyForm = (): FormState => ({
  code: "",
  name: "",
  description: "",
  unit: "",
});

export function ProductsPage() {
  const { items, loading, error, reload, setError } = useCrudList(api.products.list);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(row: Product) {
    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      description: row.description ?? "",
      unit: row.unit,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const body = {
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim() || null,
        unit: form.unit.trim(),
      };
      if (editing) {
        await api.products.update(editing.id, body);
      } else {
        await api.products.create(body);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: Product) {
    if (!confirm(`Xóa vật tư "${row.name}"?`)) return;
    try {
      await api.products.remove(row.id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa");
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Vật tư / Hàng hóa</h2>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          Thêm mới
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div className="empty">Đang tải...</div>
          ) : items.length === 0 ? (
            <div className="empty">Chưa có dữ liệu</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên</th>
                  <th>ĐVT</th>
                  <th>Mô tả</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>{row.code}</td>
                    <td>{row.name}</td>
                    <td>{row.unit}</td>
                    <td>{row.description ?? "—"}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(row)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => void handleDelete(row)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <Modal
          title={editing ? "Sửa vật tư" : "Thêm vật tư"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Hủy
              </button>
              <button
                type="submit"
                form="prod-form"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </>
          }
        >
          <form id="prod-form" className="form-grid" onSubmit={(e) => void handleSubmit(e)}>
            <div className="form-grid form-grid-2">
              <div className="field">
                <label>Mã số *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Đơn vị tính *</label>
                <input
                  required
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Tên / Nhãn hiệu *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Quy cách / Mô tả</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
