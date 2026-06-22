'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const router = useRouter();

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

  useEffect(() => {
    fetch('/api/orders/user', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => setOrders(data.orders || []));
  }, []);

  // 🎨 màu nội thất (be + nâu)
  const statusMap: any = {
    PENDING: 'Chờ xử lý',
    CONFIRMED: 'Đã xác nhận',
    SHIPPING: 'Đang giao',
    DELIVERED: 'Đã giao',
    CANCELLED: 'Đã huỷ'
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

  return (
    <div className="bg">
    <div className="container">
      <h1>Đơn hàng của tôi</h1>

      {orders.length === 0 && (
        <div className="empty">
          <p>Chưa có đơn hàng</p>
        </div>
      )}

      {orders.map(order => (
        <div
          key={order.id}
          className="orderCard"
          onClick={() => router.push(`/landing/orders/${order.id}`)}
        >
          <div className="top">
            <div className="orderId">
              Mã đơn
              <span>#{order.id.slice(0, 8)}</span>
            </div>

            <span
              className="status"
              style={{
                color: statusColor(order.status),
                borderColor: statusColor(order.status)
              }}
            >
              {statusMap[order.status]}
            </span>
          </div>

          <div className="divider" />

          <div className="middle">
            {order.items.slice(0, 2).map((item: any) => (
              <div key={item.id} className="item">
                <span className="name">Sản phẩm: {item.product.name} - {item.variant.name}</span>
                <span className="qty">x{item.quantity}</span>
              </div>
            ))}
            {order.items.length > 2 && (
              <div className="more">+{order.items.length - 2} sản phẩm</div>
            )}
          </div>

          <div className="bottom">
            <span className="date">
              {new Date(order.createdAt).toLocaleDateString()}
            </span>
            <b className="price">
              {order.totalAmount.toLocaleString()} VNĐ
            </b>
          </div>
        </div>
      ))}
</div>
      <style jsx>{`
        .container {
          max-width: 80%;
          margin: auto;
          padding: 40px 20px;
          background: #f5f1eb;
          min-height: 100vh;
        }
        .bg {
          background: #f5f1eb;
          width: 100%;
        }
        h1 {
          margin-bottom: 25px;
          color: #5d4037;
          font-size: 28px;
          font-weight: 600;
        }

        .empty {
          text-align: center;
          padding: 40px;
          background: #fffaf5;
          border-radius: 12px;
          color: #8d6e63;
        }

        .orderCard {
          background: #fffaf5;
          padding: 18px;
          border-radius: 16px;
          margin-bottom: 18px;
          cursor: pointer;
          border: 1px solid #eee0d6;
          transition: all 0.25s ease;
        }

        .orderCard:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(93, 64, 55, 0.1);
        }

        .top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .orderId {
          font-size: 13px;
          color: #8d6e63;
        }

        .orderId span {
          display: block;
          font-weight: bold;
          font-size: 16px;
          color: #4e342e;
        }

        .status {
          font-size: 13px;
          font-weight: 600;
          padding: 6px 12px;
          border: 1px solid;
          border-radius: 20px;
          background: #fff;
        }

        .divider {
          height: 1px;
          background: #eee0d6;
          margin: 12px 0;
        }

        .middle {
          font-size: 14px;
          color: #6d4c41;
        }

        .item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 6px;
        }

        .name {
          max-width: 70%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .qty {
          color: #a1887f;
        }

        .more {
          font-size: 13px;
          color: #a1887f;
          margin-top: 4px;
        }

        .bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 12px;
        }

        .date {
          font-size: 13px;
          color: #a1887f;
        }

        .price {
          color: #4e342e;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
}