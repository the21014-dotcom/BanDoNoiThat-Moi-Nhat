'use client';

import { useSearchParams } from 'next/navigation';

export default function PaymentSuccessPage() {
  const params = useSearchParams();
  const orderId = params.get('orderId');

  return (
    <div className="container">
      <div className="card">
        {/* ICON SUCCESS */}
        <div className="icon">✓</div>

        <h1>Thanh toán thành công</h1>

        <p className="desc">
          Cảm ơn bạn đã mua hàng! Đơn hàng của bạn đã được thanh toán thành công.
        </p>

        {orderId && (
          <div className="orderId">
            Mã đơn hàng: <b>{orderId}</b>
          </div>
        )}

        <button onClick={() => (window.location.href = '/landing/home')}>
          Quay về trang chủ
        </button>
      </div>

      <style jsx>{`
        .container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          background: #fdfaf6;
          font-family: 'Inter', sans-serif;
        }

        .card {
          background: white;
          padding: 40px;
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          max-width: 400px;
          width: 100%;
        }

        .icon {
          width: 70px;
          height: 70px;
          background: #4caf50;
          color: white;
          font-size: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          margin: 0 auto 20px;
        }

        h1 {
          margin-bottom: 10px;
          color: #4caf50;
        }

        .desc {
          color: #666;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .orderId {
          background: #f1f1f1;
          padding: 10px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        button {
          width: 100%;
          padding: 12px;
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