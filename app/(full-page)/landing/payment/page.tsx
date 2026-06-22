'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function PaymentPage() {
  const params = useSearchParams();
  const orderId = params.get('orderId');

  const [order, setOrder] = useState<any>(null);
  const [method, setMethod] = useState<'VNPAY' | 'CARD'>('VNPAY');
  const [loading, setLoading] = useState(false);

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

  /////////////////////////////////////////////
  // LOAD ORDER
  /////////////////////////////////////////////
  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/payment?orderId=${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(setOrder);
  }, [orderId]);
const banks = [
  {
    name: 'BIDV',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-bidv.jpg',
  },
  {
    name: 'BacABank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-bacabank.jpg',
  },
  {
    name: 'ANZ Bank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-anz-bank.jpg',
  },
  {
    name: 'ACB',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-acb.jpg',
  },
  {
    name: 'Agribank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-agribank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-abbank.jpg',
  },

  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-eximbank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-hdbank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-hsbc.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-indovina.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-mbbank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-msb.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-ncb.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-public-bank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-scb.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-techcombank.jpg',
  },

  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-tpbank.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-vib.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-vietcombank-1.jpg',
  },
  {
    name: 'ABBank',
    logo: 'https://diadiembank.com/wp-content/uploads/2024/09/logo-vietinbank.jpg',
  },
];
  /////////////////////////////////////////////
  // HANDLE PAYMENT
  /////////////////////////////////////////////
  const handlePay = async () => {
  if (!orderId) return;
  setLoading(true);
  try {
    alert('Thanh toán thành công');

    window.location.href = `/landing/payment/result?orderId=${orderId}`;
  } catch (err) {
    alert('Lỗi thanh toán');
  }

  setLoading(false);
};

  if (!order) return <div>Đang tải...</div>;

  /////////////////////////////////////////////
  // UI
  /////////////////////////////////////////////
  return (
    <div className="container">
  <h1>Thanh toán đơn hàng</h1>

  <div className="layout">
    {/* LEFT */}
    <div className="card">
      <h2>Phương thức thanh toán</h2>

      {/* VNPAY */}
      <div
        className={`paymentItem ${method === 'VNPAY' ? 'active' : ''}`}
        onClick={() => setMethod('VNPAY')}
      >
        <input type="radio" checked={method === 'VNPAY'} readOnly />
        <div>
          <b>Thanh toán QR VNPay</b>
          <p>Quét mã QR bằng app ngân hàng</p>
        </div>
      </div>

      {/* CARD */}
      <div
        className={`paymentItem ${method === 'CARD' ? 'active' : ''}`}
        onClick={() => setMethod('CARD')}
      >
        <input type="radio" checked={method === 'CARD'} readOnly />
        <div>
          <b>Thẻ ATM / Visa / MasterCard</b>
          <p>Thanh toán trực tiếp bằng thẻ</p>
        </div>
      </div>

      {/* PREVIEW */}
      {method === 'VNPAY' && (
        <div className="preview">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=ORDER_${order.id}`}
          />
          <p>Quét QR bằng app ngân hàng để thanh toán</p>
        </div>
      )}

      {method === 'CARD' && (
        <div className="preview">
          <input placeholder="Ngân hàng" />
          <input placeholder="Số thẻ" />
          <input placeholder="Tên chủ thẻ" />
          <div className="row">
            <input placeholder="MM/YY" />
            <input placeholder="CVV" />
          </div>
        </div>
      )}

      {/* BANK LIST */}
      <div className="bankSection">
        <h3>Ngân hàng được hỗ trợ thanh toán</h3>

        <div className="bankGrid">
  {banks.map((bank) => (
    <div className="bankItem" key={bank.name}>
      <img src={bank.logo} alt={bank.name} />
    </div>
  ))}
</div>
      </div>
    </div>

    {/* RIGHT */}
    <div className="card">
  <h2>Chi tiết đơn hàng</h2>

  <div className="orderList">
    {order.items.map((item: any) => (
      <div className="orderItem" key={item.id}>
        <div className="info">
          <div className="name">{item.product.name}</div>

          {item.variant && (
            <div className="variant">
              {item.variant.name}
            </div>
          )}

          <div className="qty">Số lượng: x{item.quantity}</div>
        </div>

        <div className="priceBox">
          <div className="price">
            {item.price.toLocaleString()}đ
          </div>
          <div className="subtotal">
            {(item.price * item.quantity).toLocaleString()}đ
          </div>
        </div>
      </div>
    ))}
  </div>

  <div className="divider"></div>

  <div className="summary">
    <div>
      <span>Tạm tính</span>
      <span>{order.total.toLocaleString()} VNĐ</span>
    </div>

    {order.discount > 0 && (
      <div className="discount">
        <span>Giảm giá</span>
        <span>-{order.discount.toLocaleString()} VNĐ</span>
      </div>
    )}

    <div className="total">
      <span>Tổng thanh toán</span>
      <span>{order.total.toLocaleString()} VNĐ</span>
    </div>
  </div>

  <button onClick={handlePay}>
    {loading ? 'Đang xử lý...' : 'Thanh toán ngay'}
  </button>
</div>
  </div>
  <style jsx>{`
        .container {
  max-width: 1100px;
  margin: auto;
  padding: 30px;
  font-family: 'Inter', sans-serif;
}

.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.card {
  background: #fff;
  padding: 20px;
  border-radius: 14px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.05);
}

.paymentItem {
  display: flex;
  gap: 12px;
  padding: 14px;
  border: 1px solid #eee;
  border-radius: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: 0.2s;
}
.orderList {
  margin-top: 10px;
}

.orderItem {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}

.productImg {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  object-fit: cover;
  border: 1px solid #eee;
}

.info {
  flex: 1;
}

.name {
  font-weight: 500;
  margin-bottom: 4px;
}

.variant {
  font-size: 13px;
  color: #888;
}

.qty {
  font-size: 13px;
  color: #666;
}

.priceBox {
  text-align: right;
}

.price {
  font-size: 13px;
  color: #888;
}

.subtotal {
  font-weight: 600;
  color: #8b6f47;
}

.divider {
  height: 1px;
  background: #ddd;
  margin: 15px 0;
}

.summary div {
  display: flex;
  justify-content: space-between;
  margin: 8px 0;
}

.discount {
  color: #d9534f;
}

.total {
  font-size: 18px;
  font-weight: bold;
  margin-top: 10px;
}
.paymentItem:hover {
  border-color: #8b6f47;
}

.paymentItem.active {
  border: 2px solid #8b6f47;
  background: #f9f6f1;
}

.preview {
  margin-top: 15px;
  text-align: center;
}

.preview img {
  border: 1px solid #eee;
  padding: 10px;
  border-radius: 12px;
}

.preview input {
  width: 100%;
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.row {
  display: flex;
  gap: 10px;
}

.bankSection {
  margin-top: 20px;
}

.bankGrid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 10px;
}

.bankItem {
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 10px;
  background: #fff;
  transition: 0.2s;
}

.bankItem:hover {
  transform: scale(1.05);
  border-color: #8b6f47;
}

.bankItem img {
  width: 100%;
  height: 60px;
  object-fit: contain;
}

.item {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
}

.sub {
  font-size: 13px;
  color: #777;
}

.summary {
  margin-top: 15px;
  border-top: 1px solid #ddd;
  padding-top: 10px;
}

.total {
  font-weight: bold;
  font-size: 18px;
}

button {
  width: 100%;
  margin-top: 20px;
  padding: 14px;
  background: #8b6f47;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 16px;
}

button:hover {
  background: #6f5636;
}
      `}</style>
  </div>
  );
}