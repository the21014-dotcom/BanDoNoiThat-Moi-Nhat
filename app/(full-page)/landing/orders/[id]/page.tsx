'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

  useEffect(() => {
    fetch(`/api/orders/user/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => setOrder(data.order));
  }, [id]);

  const statusMap: any = {
    PENDING: 'Chờ xử lý',
    CONFIRMED: 'Đã xác nhận',
    SHIPPING: 'Đang giao',
    DELIVERED: 'Đã giao',
    CANCELLED: 'Đã huỷ'
  };

  const paymentMap: any = {
    PENDING: 'Chưa thanh toán',
    PAID: 'Đã thanh toán',
    FAILED: 'Thất bại'
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return '#c8a97e';
      case 'CONFIRMED': return '#a67c52';
      case 'SHIPPING': return '#8d6e63';
      case 'DELIVERED': return '#6d4c41';
      case 'CANCELLED': return '#b71c1c';
      default: return '#999';
    }
  };

  const handleCancel = async () => {
    if (!confirm('Bạn có chắc muốn huỷ đơn?')) return;

    const res = await fetch('/api/orders/user/cancel', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId: order.id,
        action: 'CANCEL',
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert('Huỷ đơn thành công');
      window.location.reload();
    } else {
      alert(data.message);
    }
  };

  const handleComplete = async () => {
    if (!confirm('Xác nhận đã nhận hàng?')) return;

    const res = await fetch('/api/orders/user/complete', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId: order.id,
        action: 'COMPLETE',
      }),
    });

    const data = await res.json();

    if (res.ok) {
      alert('Cảm ơn bạn đã mua hàng');
      window.location.reload();
    } else {
      alert(data.message);
    }
  };

  if (!order) return <div className="loading">Đang tải...</div>;

  return (
  <div className="bg">
    <div className="container">
      <h1>Chi tiết đơn hàng</h1>

      {/* HEADER */}
      <div className="card headerCard">
        <div>
          <p className="orderId">Đơn hàng #{order.id.slice(0, 8)}</p>
          <p className="date">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div
          className="status"
          style={{
            color: statusColor(order.status),
            borderColor: statusColor(order.status),
          }}
        >
          {statusMap[order.status]}
        </div>
      </div>

      {/* NGƯỜI NHẬN */}
      <div className="card">
        <h2>Thông tin nhận hàng</h2>

        <div className="receiverBox">
          <div>
            <b>{order.customer?.name}</b>
            <p>{order.customer?.phone}</p>
          </div>

          <div className="address">
            {order.shippingInfo?.fullAddress}
          </div>
        </div>
      </div>

      {/* SẢN PHẨM */}
      <div className="card">
        <h2>Sản phẩm</h2>

        {order.items.map((item: any) => (
          <div className="item" key={item.id}>
            <img
              src={item.product.images?.[0]?.url || '/no-image.png'}
              alt=""
            />

            <div className="info">
              <b>{item.product.name}</b>
              <span>{item.variant?.name || ''}</span>
              <span>x{item.quantity}</span>

              {order.status === 'DELIVERED' && (
                <button
                  className="reviewBtn"
                  onClick={() =>
                    (window.location.href = `/landing/review/${item.product.id}`)
                  }
                >
                  Đánh giá
                </button>
              )}
            </div>

            <div className="price">
              {(item.price * item.quantity).toLocaleString()} VNĐ
            </div>
          </div>
        ))}
      </div>

      {/* THANH TOÁN */}
      <div className="card totalCard">
        <h2>Thanh toán</h2>

        <div className="row">
          <span>Tạm tính</span>
          <span>{(order.totalAmount + (order.discount || 0)).toLocaleString()} VNĐ</span>
        </div>

        {order.discount > 0 && (
          <div className="row discount">
            <span>Giảm giá</span>
            <span>-{(order.discount+30000).toLocaleString()} VNĐ</span>
          </div>
        )}

        <div className="final">
          Tổng: {order.totalAmount.toLocaleString()} VNĐ
        </div>

        <div className="payment">
          {paymentMap[order.paymentStatus]}
        </div>
      </div>

      {/* ACTION */}
      <div className="actions">
        {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
          <button className="cancelBtn" onClick={handleCancel}>
            Huỷ đơn
          </button>
        )}

        {order.status === 'SHIPPING' && (
          <button className="confirmBtn" onClick={handleComplete}>
            Đã nhận hàng
          </button>
        )}
      </div>
    </div>

    {/* STYLE */}
    <style jsx>{`
      .bg {
        background: #f5f1eb;
        min-height: 100vh;
      }

      .container {
        max-width: 900px;
        margin: auto;
        padding: 40px 20px;
      }

      h1 {
        margin-bottom: 25px;
        color: #5d4037;
      }

      .card {
        background: white;
        padding: 20px;
        border-radius: 18px;
        margin-bottom: 18px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.05);
      }

      .headerCard {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .orderId {
        font-weight: bold;
        font-size: 18px;
      }

      .date {
        font-size: 13px;
        color: #999;
      }

      .status {
        padding: 6px 14px;
        border: 1px solid;
        border-radius: 20px;
        font-weight: 600;
        font-size: 13px;
      }

      .receiverBox {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #faf7f3;
        padding: 15px;
        border-radius: 12px;
      }

      .address {
        max-width: 60%;
        text-align: right;
        color: #6d4c41;
      }

      .item {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 12px 0;
        border-bottom: 1px solid #eee;
      }

      .item img {
        width: 70px;
        height: 70px;
        object-fit: cover;
        border-radius: 10px;
      }

      .info {
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      .info span {
        font-size: 13px;
        color: #888;
      }

      .price {
        font-weight: bold;
        color: #5d4037;
      }

      .reviewBtn {
        margin-top: 6px;
        padding: 5px 10px;
        border-radius: 8px;
        border: 1px solid #8d6e63;
        background: white;
        cursor: pointer;
        width: 90px;
      }

      .reviewBtn:hover {
        
        border: 1px solid #ffffff;
        background: #d1aea1;
        color: white;
      }

      .totalCard .row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
      }

      .final {
        margin-top: 10px;
        font-size: 18px;
        font-weight: bold;
        color: #d84315;
      }

      .payment {
        margin-top: 8px;
        font-size: 13px;
        color: #888;
      }

      .actions {
        display: flex;
        gap: 10px;
      }

      .cancelBtn {
        flex: 1;
        padding: 12px;
        background: #ff5252;
        color: white;
        border: none;
        border-radius: 12px;
        cursor: pointer;
      }

      .confirmBtn {
        flex: 1;
        padding: 12px;
        background: #6d4c41;
        color: white;
        border: none;
        border-radius: 12px;
        cursor: pointer;
      }
    `}</style>
  </div>
);
}