import { useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, formatMoney } from "../api/client";
import { Modal } from "../components/Modal";
import { useCrudList } from "../hooks/useCrudList";
import type { InventoryReceipt } from "../types";

export function ReceiptsPage() {
  const { items, loading, error, reload, setError } = useCrudList(api.receipts.list);
  const [viewing, setViewing] = useState<InventoryReceipt | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  async function openDetail(id: number) {
    setDetailLoading(true);
    try {
      const data = await api.receipts.get(id);
      setViewing(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải phiếu");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleDelete(row: InventoryReceipt) {
    if (!confirm(`Xóa phiếu "${row.receipt_no}"?`)) return;
    try {
      await api.receipts.remove(row.id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi xóa");
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Phiếu nhập kho</h2>
        <Link to="/receipts/new" className="btn btn-primary">
          Lập phiếu mới
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div className="empty">Đang tải...</div>
          ) : items.length === 0 ? (
            <div className="empty">Chưa có phiếu nhập</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Số phiếu</th>
                  <th>Ngày</th>
                  <th>Đơn vị</th>
                  <th>Kho</th>
                  <th>Tổng tiền</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>{row.receipt_no}</td>
                    <td>{formatDate(row.receipt_date)}</td>
                    <td>{row.department_name ?? "—"}</td>
                    <td>{row.warehouse_name ?? "—"}</td>
                    <td>{formatMoney(row.total_amount)}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => void openDetail(row.id)}
                        >
                          Xem
                        </button>
                        <Link
                          to={`/receipts/${row.id}/edit`}
                          className="btn btn-secondary btn-sm"
                        >
                          Sửa
                        </Link>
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

      {viewing && (
        <Modal
          title={`Phiếu ${viewing.receipt_no}`}
          onClose={() => setViewing(null)}
          large
        >
          {detailLoading ? (
            <div className="empty">Đang tải...</div>
          ) : (
            <>
              <div className="receipt-detail form-grid form-grid-2">
                <div>
                  <span>Ngày lập: </span>
                  {formatDate(viewing.receipt_date)}
                </div>
                <div>
                  <span>Đơn vị: </span>
                  {viewing.department_name ?? "—"}
                </div>
                <div>
                  <span>Kho: </span>
                  {viewing.warehouse_name ?? "—"}
                </div>
                <div>
                  <span>Người giao: </span>
                  {viewing.delivered_by ?? "—"}
                </div>
                <div>
                  <span>Người nhận: </span>
                  {viewing.received_by ?? "—"}
                </div>
                <div>
                  <span>Tổng tiền: </span>
                  <strong>{formatMoney(viewing.total_amount)}</strong>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Mã VT</th>
                      <th>Tên</th>
                      <th>SL chứng từ</th>
                      <th>SL thực nhập</th>
                      <th>Đơn giá</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewing.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td>{item.product_code}</td>
                        <td>{item.product_name}</td>
                        <td>{item.document_quantity}</td>
                        <td>{item.actual_quantity}</td>
                        <td>{formatMoney(item.unit_price)}</td>
                        <td>{formatMoney(item.total_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
