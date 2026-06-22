'use client';

import { useEffect, useState, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';

export default function OrderAdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);

  const printRef = useRef<HTMLDivElement>(null); 

  const [keyword, setKeyword] = useState('');
  const [customer, setCustomer] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  //////////////////////////////////////////////////
  // FETCH
  //////////////////////////////////////////////////
  const fetchOrders = async () => {
    const params = new URLSearchParams();

    if (keyword) params.append('orderId', keyword);
    if (customer) params.append('customer', customer);
    if (paymentFilter)
      params.append('paymentStatus', paymentFilter);
    if (statusFilter)
      params.append('status', statusFilter);

    const res = await fetch(
      '/api/orders?' + params.toString()
    );
    const data = await res.json();
    setOrders(data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  //////////////////////////////////////////////////
  // TEXT VN
  //////////////////////////////////////////////////
  const statusVN = (s: string) => {
    return {
      PENDING: 'Chờ xử lý',
      CONFIRMED: 'Đã xác nhận',
      SHIPPING: 'Đang giao',
      DELIVERED: 'Đã giao',
      CANCELLED: 'Đã huỷ',
    }[s] || s;
  };

  const paymentVN = (s: string) => {
    return {
      PENDING: 'Chưa thanh toán',
      PAID: 'Đã thanh toán',
      FAILED: 'Thất bại',
    }[s] || s;
  };

  //////////////////////////////////////////////////
  // PRINT (THÊM)
  //////////////////////////////////////////////////
  const handlePrint = () => {
    const printContents = printRef.current?.innerHTML;
    const win = window.open('', '', 'width=900,height=700');

    if (win && printContents) {
      win.document.write(`
        <html>
          <head>
            <title>Hóa đơn</title>
            <style>
              body { font-family: Arial; padding: 20px; }
              h2 { text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #000; padding: 8px; text-align: center; }
              .total { margin-top: 15px; text-align: right; }
            </style>
          </head>
          <body>${printContents}</body>
        </html>
      `);

      win.document.close();
      win.print();
    }
  };

  //////////////////////////////////////////////////
  // UPDATE STATUS
  //////////////////////////////////////////////////
  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: id, status }),
    });

    fetchOrders();
  };

  const updatePayment = async (id: string, paymentStatus: string) => {
    await fetch('/api/orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: id, paymentStatus }),
    });

    fetchOrders();
  };

//////////////////////////////////////////////////
// DELETE ORDER
//////////////////////////////////////////////////
const deleteOrder = async (id: string) => {
  const confirmDelete = confirm(
    'Bạn có chắc muốn xoá vĩnh viễn đơn hàng này?'
  );

  if (!confirmDelete) return;

  try {
    const res = await fetch('/api/orders', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId: id,
      }),
    });

    const data = await res.json();

    alert(data.message);

    // đóng modal nếu đang xem
    if (selected?.id === id) {
      setSelected(null);
    }

    fetchOrders();
  } catch (error) {
    console.error(error);
    alert('Lỗi khi xoá order');
  }
};

  //////////////////////////////////////////////////
  // VIEW DETAIL
  //////////////////////////////////////////////////
  const viewDetail = async (id: string) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: id }),
    });

    const data = await res.json();
    setSelected(data);
  };

  //////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////
  return (
    <div className="page">
      <div className="card">
        <h2>Quản lý hóa đơn</h2>

        {/* FILTER */}
        <div className="filter-bar">
          <InputText
            placeholder="Mã đơn..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <InputText
            placeholder="Tên khách..."
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
          />

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="">Thanh toán</option>
            <option value="PENDING">Chưa thanh toán</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="FAILED">Thất bại</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Trạng thái</option>
            <option value="PENDING">Chờ xử lý</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="SHIPPING">Đang giao</option>
            <option value="DELIVERED">Đã giao</option>
            <option value="CANCELLED">Đã huỷ</option>
          </select>

          <Button label="Lọc" onClick={fetchOrders} />
        </div>

        {/* TABLE */}
        <DataTable value={orders} paginator rows={6}>
          <Column header="Mã đơn" body={(row) => <b>#{row.id.slice(0, 8)}</b>} />
          <Column header="Khách" body={(row) => row.user?.fullName} />
          <Column header="Tổng tiền" body={(row) => row.totalAmount.toLocaleString() + ' VNĐ'} />

          <Column
            header="Thanh toán"
            body={(row) => (
              <select
                value={row.paymentStatus}
                onChange={(e) =>
                  updatePayment(row.id, e.target.value)
                }
              >
                <option value="PENDING">Chưa thanh toán</option>
                <option value="PAID">Đã thanh toán</option>
                <option value="FAILED">Thất bại</option>
              </select>
            )}
          />

          <Column header="Phương thức" body={(row) => row.payment?.method || '---'} />

          <Column
            header="Trạng thái"
            body={(row) => (
              <select
                value={row.status}
                onChange={(e) =>
                  updateStatus(row.id, e.target.value)
                }
              >
                <option value="PENDING">Chờ xử lý</option>
                <option value="CONFIRMED">Đã xác nhận</option>
                <option value="SHIPPING">Đang giao</option>
                <option value="DELIVERED">Đã giao</option>
                <option value="CANCELLED">Đã huỷ</option>
              </select>
            )}
          />

          <Column
  header="Hành động"
  body={(row) => (
    <div className="action-buttons">
      <Button
        label="Chi tiết"
        icon="pi pi-eye"
        className="p-button-info"
        onClick={() => viewDetail(row.id)}
      />

      <Button
        label="Xoá"
        icon="pi pi-trash"
        className="p-button-danger"
        onClick={() => deleteOrder(row.id)}
      />
    </div>
  )}
/>
        </DataTable>
      </div>

      {/* DETAIL MODAL */}
      {selected && (
        <div className="modal">
          <div className="modal-content">

            {/* 👇 VÙNG IN */}
            <div ref={printRef}>
              <h3>Hóa đơn #{selected.id}</h3>

              <div className="info-grid">
                <div><b>Khách:</b> {selected.user.fullName}</div>
                <div><b>Email:</b> {selected.user.email}</div>
                <div>
                  <b>Địa chỉ:</b> {selected.shipping.address},{' '}
                  {selected.shipping.city}
                </div>
                <div>
                  <b>Thanh toán:</b> {paymentVN(selected.paymentStatus)}
                </div>
              </div>

              <table className="table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên sản phẩm</th>
                    <th>SL</th>
                    <th>Giá</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>

                <tbody>
                  {selected.items.map((item: any, i: number) => (
                    <tr key={item.id}>
                      <td>{i + 1}</td>
                      <td>{item.product.name}</td>
                      <td>{item.quantity}</td>
                      <td>{item.price.toLocaleString()}</td>
                      <td>
                        {(item.price * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="total">
                <div>
                  Tạm tính:{' '}
                  {(selected.totalAmount + (selected.discount || 0)).toLocaleString()} VNĐ
                </div>

                {selected.discount > 0 && (
                  <div style={{ color: 'red' }}>
                    Giảm: -{selected.discount.toLocaleString()} VNĐ
                  </div>
                )}

                <div style={{ fontSize: 18, fontWeight: 700 }}>
                  Tổng: {selected.totalAmount.toLocaleString()} VNĐ
                </div>
              </div>
            </div>

            <Button label="In hóa đơn" onClick={handlePrint} />
            <Button label="Đóng" onClick={() => setSelected(null)} />

          </div>
        </div>
      )}
    
<style jsx>{`

  .page {
    padding: 24px;
    background: #f1f5f9;
    min-height: 100vh;
  }

  .card {
    background: #ffffff;
    padding: 24px;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  }

  h2 {
    margin-bottom: 20px;
    font-weight: 600;
  }

  /* FILTER */
  .filter-bar {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 12px;
    margin-bottom: 20px;
  }

  .filter-bar input,
  .filter-bar select {
    padding: 10px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    transition: 0.2s;
  }

  .filter-bar input:focus,
  .filter-bar select:focus {
    outline: none;
    border-color: #3b82f6;
    background: #fff;
  }

  /* TABLE */
  :global(.p-datatable) {
    border-radius: 12px;
    overflow: hidden;
  }

  :global(.p-datatable thead th) {
    background: #f8fafc;
    font-weight: 600;
  }

  :global(.p-datatable tbody tr:hover) {
    background: #f1f5f9;
  }

  /* SELECT */
  select {
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    cursor: pointer;
    transition: 0.2s;
  }

  select:hover {
    border-color: #3b82f6;
  }

  /* TAG (PAYMENT) */
  .tag {
    padding: 5px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    display: inline-block;
  }

  .PAID {
    background: #dcfce7;
    color: #166534;
  }

  .PENDING {
    background: #fef9c3;
    color: #854d0e;
  }

  .FAILED {
    background: #fee2e2;
    color: #991b1b;
  }

  /* BUTTON */
  :global(.p-button) {
    border-radius: 10px;
    padding: 8px 14px;
    margin-right: 5px;
  }

  /* MODAL */
  .modal {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
    backdrop-filter: blur(4px);
  }

  .modal-content {
    background: white;
    padding: 24px;
    border-radius: 16px;
    width: 700px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  }

  .modal-content h3 {
    margin-bottom: 16px;
  }

  /* INFO GRID */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 20px;
    background: #f8fafc;
    padding: 12px;
    border-radius: 10px;
  }

  /* TABLE DETAIL */
  .table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
  }

  .table th {
    background: #f1f5f9;
    font-weight: 600;
  }

  .table th,
  .table td {
    border: 1px solid #e5e7eb;
    padding: 10px;
  }

  .table img {
    width: 45px;
    height: 45px;
    border-radius: 8px;
    object-fit: cover;
  }

  /* TOTAL */
  .total {
    background: #f8fafc;
    padding: 12px;
    border-radius: 10px;
    margin-bottom: 12px;
  }

  .total div {
    margin-bottom: 4px;
  }

  /* SCROLLBAR (xịn hơn) */
  .modal-content::-webkit-scrollbar {
    width: 6px;
  }

  .modal-content::-webkit-scrollbar-thumb {
    background: #cbd5f5;
    border-radius: 10px;
  }
`}</style>
    </div>
  );
}