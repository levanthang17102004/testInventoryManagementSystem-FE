import { useState } from "react";
import { api } from "../api/client";
import { Modal } from "../components/Modal";
import { useCrudList } from "../hooks/useCrudList";
import type { Department } from "../types";

type FormState = { name: string; address: string };

const emptyForm = (): FormState => ({ name: "", address: "" });

export function DepartmentsPage() {
  const { items, loading, error, reload, setError } = useCrudList(
    api.departments.list,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEdit(row: Department) {
    setEditing(row);
    setForm({ name: row.name, address: row.address ?? "" });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const body = {
        name: form.name.trim(),
        address: form.address.trim() || null,
      };
      if (editing) {
        await api.departments.update(editing.id, body);
      } else {
        await api.departments.create(body);
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi lưu");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row: Department) {
    if (!confirm(`Xóa đơn vị "${row.name}"?`)) return;
    try {
      await api.departments.remove(row.id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa");
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Đơn vị / Bộ phận</h2>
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
                  <th>ID</th>
                  <th>Tên</th>
                  <th>Địa chỉ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.address ?? "—"}</td>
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
          title={editing ? "Sửa đơn vị" : "Thêm đơn vị"}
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
                form="dept-form"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </>
          }
        >
          <form id="dept-form" className="form-grid" onSubmit={(e) => void handleSubmit(e)}>
            <div className="field">
              <label>Tên *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Địa chỉ</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
