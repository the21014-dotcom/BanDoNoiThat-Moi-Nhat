'use client';

import { useEffect, useState } from 'react';

///////////////////////////////////////////////
// SAFE JSON
///////////////////////////////////////////////
async function safeJson(res: Response) {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export default function CheckoutPage() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);
  const subtotal = total;

const BASE_SHIPPING_FEE = 30000;
const shippingFee = subtotal > 500000 ? 0 : BASE_SHIPPING_FEE;

// giảm voucher tiền hàng
const productDiscount = discount;

// giảm phí ship (chỉ khi free ship)
const shippingDiscount = shippingFee === 0 ? BASE_SHIPPING_FEE : 0;

// tổng giảm
const totalDiscount = productDiscount + shippingDiscount;

// tổng cuối
const finalPayment = subtotal + 30000 - totalDiscount;
  const [voucherId, setVoucherId] = useState<string | null>(null);

  const [address, setAddress] = useState('');
  const [voucher, setVoucher] = useState('');

  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  const [provinceCode, setProvinceCode] = useState('');
  const [districtCode, setDistrictCode] = useState('');
  const [wardCode, setWardCode] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('COD');

  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

  /////////////////////////////////////////////////
  // FETCH
  /////////////////////////////////////////////////
  const fetchCheckout = async () => {
    try {
      const res = await fetch('/api/checkout', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await safeJson(res);

      if (!res.ok) return;

      setItems(data?.items || []);
      setTotal(data?.total || 0);
      setFinalTotal(data?.total || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCheckout();

    fetch('https://provinces.open-api.vn/api/?depth=3')
      .then(res => res.json())
      .then(setProvinces);
  }, []);

  const handleProvince = (code: string) => {
    setProvinceCode(code);
    const p = provinces.find(p => p.code == code);
    setDistricts(p?.districts || []);
    setDistrictCode('');
    setWards([]);
  };

  const handleDistrict = (code: string) => {
    setDistrictCode(code);
    const d = districts.find(d => d.code == code);
    setWards(d?.wards || []);
    setWardCode('');
  };

  /////////////////////////////////////////////////
  // VOUCHER
  /////////////////////////////////////////////////
  const applyVoucher = async () => {
    if (!voucher) return alert('Nhập mã voucher');

    setApplying(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: voucher }),
      });

      const data = await safeJson(res);

      if (res.ok) {
        setDiscount(data?.discount || 0);
        setFinalTotal(data?.finalTotal || 0);
        setVoucherId(data?.voucherId || null);
      } else {
        alert(data?.message || 'Voucher lỗi');
      }
    } catch (err) {
      alert('Lỗi voucher');
    }

    setApplying(false);
  };

  /////////////////////////////////////////////////
  // ORDER
  /////////////////////////////////////////////////
  const handleOrder = async () => {
  if (!address || !provinceCode || !districtCode || !wardCode) {
    alert('Vui lòng nhập đầy đủ địa chỉ');
    return;
  }

  setLoading(true);

  try {
    const province = provinces.find(p => p.code == provinceCode)?.name;
    const district = districts.find(d => d.code == districtCode)?.name;
    const ward = wards.find(w => w.code == wardCode)?.name;

    const city = `${ward}, ${district}, ${province}`;

    /////////////////////////////////////////////////
    // 🧾 TẠO ORDER (API sẽ tự check stock)
    /////////////////////////////////////////////////
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        address,
        city,
        voucherId,
      }),
    });

    const data = await safeJson(res);

    /////////////////////////////////////////////////
    // ❌ Nếu lỗi (hết hàng, lỗi server...)
    /////////////////////////////////////////////////
    if (!res.ok) {
      alert(data?.message || 'Sản phẩm không đủ hàng');
      setLoading(false);
      return;
    }

    const orderId = data?.order?.id;
    if (paymentMethod === 'BANK') {
      await fetch('/api/checkout', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId,
        method: 'BANK',
      }),
    });
      window.location.href = `/landing/payment?orderId=${orderId}`;
      return;
    }
    await fetch('/api/checkout', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId,
        method: 'COD',
      }),
    });

    alert('Đặt hàng thành công');
    window.location.href = '/landing/home';

  } catch (err) {
    alert('Lỗi đặt hàng');
  }

  setLoading(false);
};

  /////////////////////////////////////////////////
  // UI
  /////////////////////////////////////////////////
  return (
    <div className="container">
      <h1>Thanh toán</h1>

      <div className="layout">
        {/* LEFT */}
        <div className="card">
          <h2>Địa chỉ giao hàng</h2>

          <input
            placeholder="Số nhà, tên đường..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          {/* SELECT 3 CỘT */}
          <div className="selectRow">
            <select onChange={(e) => handleProvince(e.target.value)}>
              <option>Tỉnh/Thành</option>
              {provinces.map(p => (
                <option key={p.code} value={p.code}>{p.name}</option>
              ))}
            </select>

            <select onChange={(e) => handleDistrict(e.target.value)}>
              <option>Quận/Huyện</option>
              {districts.map(d => (
                <option key={d.code} value={d.code}>{d.name}</option>
              ))}
            </select>

            <select onChange={(e) => setWardCode(e.target.value)}>
              <option>Phường/Xã</option>
              {wards.map(w => (
                <option key={w.code} value={w.code}>{w.name}</option>
              ))}
            </select>
          </div>

          <h2>Mã giảm giá</h2>

          <div className="voucherBox">
            <input
              placeholder="Nhập mã"
              value={voucher}
              onChange={(e) => setVoucher(e.target.value)}
            />
            <button onClick={applyVoucher}>
              {applying ? '...' : 'Áp dụng'}
            </button>
          </div>

          {discount > 0 && (
            <div className="voucherSuccess">
              Giảm {discount.toLocaleString()}đ
            </div>
          )}
<br />
          <h2>Phương thức thanh toán</h2>

          <div className="payment">
  <label className="radioItem">
    <div className="radioItem2">
      <input
      type="radio"
      name="payment"
      checked={paymentMethod === 'COD'}
      onChange={() => setPaymentMethod('COD')}
    />
    <div>Thanh toán khi nhận hàng</div>
    </div>
  </label>

  <label className="radioItem">
    <div className="radioItem2">
      <input
      type="radio"
      name="payment"
      checked={paymentMethod === 'BANK'}
      onChange={() => setPaymentMethod('BANK')}
    />
    <div>Chuyển khoản</div>
    </div>
  </label>
</div>
        </div>

        {/* RIGHT */}
        <div className="card">
          <h2>Đơn hàng</h2>

          {items.map(item => (
            <div className="item" key={item.id}>
              <div>{item.product.name}</div>
              <div>x{item.quantity}</div>
              <div>{item.subtotal.toLocaleString()} VNĐ</div>
            </div>
          ))}

          <div className="summary">
            <div>
  <span>Tạm tính</span>
  <span>{subtotal.toLocaleString()} VNĐ</span>
</div>

<div>
  <span>Phí vận chuyển</span>
  <span>
    30,000 VNĐ
  </span>
</div>

<div>
  <span>Giảm</span>
  <span>-{totalDiscount.toLocaleString()} VNĐ</span>
</div>

<div className="total">
  <span>Tổng Thanh Toán</span>
  <span>{finalPayment.toLocaleString()} VNĐ</span>
</div>
          </div>

          <button className="orderBtn" onClick={handleOrder}>
            {loading ? 'Đang xử lý...' : 'Đặt hàng'}
          </button>
        </div>
      </div>

      <style jsx>{`
        .container {
          font-weight: 300;
          max-width: 100%;
          margin: auto;
          padding: 30px;
          font-family: 'Inter', sans-serif;
          color: #4b3f2f;
          background: #fdfaf6;
        }

        h1 {
          font-size: 28px;
          margin-bottom: 20px;
        }

        h2 {
          margin: 20px 0 10px;
          font-size: 18px;
        }

        .layout {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        .card {
          background: #fffaf3;
          padding: 20px;
          border-radius: 14px;
          box-shadow: 0 6px 20px rgba(0,0,0,0.05);
        }

        input, select {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #e5d9c7;
          background: white;
          margin-bottom: 12px;
        }
input:focus {
    border-color: #c8b6a6;
    box-shadow: 0 0 0 2px rgba(200, 182, 166, 0.3);
  }

select:focus {
    border-color: #c8b6a6;
    box-shadow: 0 0 0 2px rgba(200, 182, 166, 0.3);
  }
        .selectRow {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .voucherBox {
          display: flex;
          gap: 10px;
        }

        .voucherBox button {
          background: #8b6f47;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: 0.2s;
          width: 100px;
          height: 40px;
        }

        button {
          background: #8b6f47;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: 0.2s;
          width: 100px;
          height: 50px;
        }

        button:hover {
          background: #6f5636;
        }

        .voucherSuccess {
          background: #f1e6d6;
          padding: 10px;
          border-radius: 8px;
        }
.payment {
  margin-top: 10px;
}

.radioItem {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 0;
  cursor: pointer;
}

.radioItem input {
  width: 18px;
  height: 18px;
  accent-color: #8b6f47;
}

.radioItem2 {
display: flex;
}

.radioItem2 div{
padding-top: 4px;
margin-left: 5px;
}
        .payment label {
          display: block;
          margin: 10px 0;
        }

        .item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }
.summary{
margin-top: 10px;
border-top: 2px solid #d5c4a9;
}
        .summary div {
          display: flex;
          justify-content: space-between;
          margin-top: 10px;
        }

        .total {
          font-weight: bold;
          font-size: 18px;
        }

        .orderBtn {
          width: 100%;
          margin-top: 200px;
          padding: 14px;
          font-weight: bold;
          font-size: 16px;
        }

        @media (max-width: 768px) {
          .layout {
            grid-template-columns: 1fr;
          }

          .selectRow {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}