'use client';

import { useEffect, useState } from 'react';
import CartProduct from '../components/CartProduct';
import { useRouter } from 'next/navigation';

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: { url: string }[];
  };
  variant?: {
    id: string;
    name: string;
    value?: string;
    price?: number;
  } | null;
};

type Cart = {
  id: string;
  items: CartItem[];
};

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [agree, setAgree] = useState(false); // ✅ NEW

  const router = useRouter();

  const subtotal =
    cart?.items.reduce((sum, item) => {
      const price = item.variant?.price || item.product.price;
      return sum + price * item.quantity;
    }, 0) || 0;

  const BASE_SHIPPING_FEE = 30000;

  const shippingFee = subtotal > 500000 ? 0 : BASE_SHIPPING_FEE;
  const total = subtotal + shippingFee;

  useEffect(() => {
    const userStr = localStorage.getItem('user');

    if (userStr) {
      const user = JSON.parse(userStr);
      setUserId(user.id);
    }

    setLoading(false);
  }, []);

  const fetchCart = async (uid: string) => {
    const res = await fetch(`/api/cart?userId=${uid}`);
    const data = await res.json();
    setCart(data);
  };

  useEffect(() => {
    if (userId) fetchCart(userId);
  }, [userId]);
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <p>Đang tải giỏ hàng...</p>

        <style jsx>{`
          .loading {
            height: 60vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: 'Poppins', sans-serif;
            color: #7a6a58;
            background: #f7f1e7;
          }

          .spinner {
            width: 34px;
            height: 34px;
            border: 3px solid #e7dccb;
            border-top: 3px solid #8b6f47;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin-bottom: 10px;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="empty">
        <div className="box">
          <h2>Chưa đăng nhập</h2>
          <p>Vui lòng đăng nhập để xem giỏ hàng</p>
          <button onClick={() => router.push('/login')}>Đăng nhập</button>
        </div>

        <style jsx>{`
          .empty {
            height: 60vh;
            display: flex;
            justify-content: center;
            align-items: center;
            font-family: 'Poppins', sans-serif;
            background: #f7f1e7;
          }

          .box {
            background: #fffaf3;
            padding: 30px;
            border-radius: 16px;
            border: 1px solid #eadfce;
            text-align: center;
            box-shadow: 0 10px 30px rgba(90, 60, 40, 0.08);
          }

          button {
            margin-top: 12px;
            padding: 10px 18px;
            border-radius: 999px;
            border: none;
            background: #8b6f47;
            color: #fff;
            cursor: pointer;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="title">Giỏ hàng của bạn</h1>

      {!cart || cart.items.length === 0 ? (
        <div className="emptyBox">
          <h3>Giỏ hàng trống</h3>
          <p>Hãy thêm sản phẩm để bắt đầu mua sắm</p>
          <button onClick={() => router.push('/landing/home')}>
            Mua ngay
          </button>
        </div>
      ) : (
        <div className="layout">
          {/* PRODUCTS */}
          <div className="products">
            {cart.items.map((item) => (
              <CartProduct
                key={item.id}
                item={item}
                onRefresh={() => userId && fetchCart(userId)}
              />
            ))}
          </div>

          {/* SUMMARY */}
          <div className="summary">
            <h2>Tóm tắt đơn hàng</h2>

            <div className="row">
              <span>Tạm tính</span>
              <span>{subtotal.toLocaleString()} VNĐ</span>
            </div>

            <div className="row">
              <span>Phí vận chuyển</span>
              <span>
  {shippingFee === 0 ? 'Miễn phí' : `${shippingFee.toLocaleString()} VNĐ`}
</span>
            </div>

            <hr />

            <div className="row total">
              <span>Tổng cộng</span>
              <span>{total.toLocaleString()} VNĐ</span>
            </div>

            {/* CHECKBOX */}
            <label className="checkbox">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              <span>
                Tôi đồng ý với <b>điều khoản & chính sách</b>
              </span>
            </label>

            {/* CHECKOUT */}
            <button
              className={`checkout ${!agree ? 'disabled' : ''}`}
              disabled={!agree}
              onClick={() => {
                if (!agree) return;
                router.push('/landing/checkout');
              }}
            >
              Thanh toán
            </button>

            {/* CONTINUE */}
            <button
              className="continue"
              onClick={() => router.push('/landing/home')}
            >
              Tiếp tục mua hàng
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .page {
          max-width: 100%;
          margin: auto;
          padding: 40px 20px;
          font-family: 'Poppins', sans-serif;
          background: linear-gradient(180deg, #fffaf1 0%, #f4eee5 100%);
          min-height: 100vh;
          color: #3b2f2a;
        }

        .title {
          font-size: 26px;
          font-weight: 600;
          margin-bottom: 20px;
          color: #4a3b2f;
        }

        .layout {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        .products {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .summary {
          background: #fffaf3;
          border: 1px solid #eadfce;
          border-radius: 18px;
          padding: 20px;
          height: fit-content;
          box-shadow: 0 10px 25px rgba(90, 60, 40, 0.08);
          position: sticky;
          top: 20px;
        }

        .summary h2 {
          font-size: 18px;
          margin-bottom: 16px;
          color: #4a3b2f;
        }

        .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 14px;
          color: #6f5a48;
        }

        .total {
          font-size: 16px;
          font-weight: 600;
          color: #4a3b2f;
        }

        hr {
          border: none;
          border-top: 1px solid #eadfce;
          margin: 12px 0;
        }

        .checkbox {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #5a4632;
          margin-top: 12px;
        }

        .checkout {
          width: 100%;
          margin-top: 16px;
          padding: 12px;
          border-radius: 999px;
          border: none;
          background: #8b6f47;
          color: #fff;
          font-size: 15px;
          cursor: pointer;
          transition: 0.25s;
        }

        .checkout.disabled {
          background: #cbbba5;
          cursor: not-allowed;
        }

        .continue {
          margin-top: 10px;
          width: 100%;
          padding: 10px;
          border-radius: 999px;
          border: 1px solid #e6d7c3;
          background: #fff;
          color: #6b4f3a;
          cursor: pointer;
        }

        .continue:hover {
          background: #f3e2cc;
        }

        .emptyBox {
          text-align: center;
          margin-top: 60px;
          background: #fffaf3;
          padding: 40px;
          border-radius: 16px;
          border: 1px solid #eadfce;
        }
        .emptyBox button {
          background: #a48354;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          width: 100px;
          height: 40px;
        }
        .emptyBox button:hover {
          background: #997b51;
        }
        @media (max-width: 768px) {
          .layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}