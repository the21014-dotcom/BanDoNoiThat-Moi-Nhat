'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface Voucher {
  id: string;
  code: string;
  description?: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  endDate: string;
}

export default function VoucherPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        const res = await fetch('/api/vouchers'); 
        const data = await res.json();
        setVouchers(data);
      } catch (err) {
        toast.error('Lỗi tải voucher');
      } finally {
        setLoading(false);
      }
    };

    fetchVouchers();
  }, []);

  const handleCopy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    toast.success('Đã copy mã!');
  };

  if (loading) {
    return <p className="loading">Đang tải voucher...</p>;
  }
  
  return (
    <div className="page">
    <div className="voucher-page">
      <h1>Khuyến mãi của bạn</h1>

      <div className="voucher-list">
        {vouchers.map((v) => {
  const isExpired =
    new Date(v.endDate).getTime() < new Date().getTime();

  return (
    <div key={v.id} className="voucher-card">
      {/* LEFT */}
      <div className="left">
        <span className="discount">
          {v.discountType === 'PERCENT'
            ? `-${v.discountValue}%`
            : `-${v.discountValue.toLocaleString()}đ`}
        </span>
      </div>

      {/* CONTENT */}
      <div className="content">
        <div className="top">
          <h3>{v.code}</h3>

          <span className={`expire ${isExpired ? 'expired' : ''}`}>
            {isExpired
              ? 'Hết hạn'
              : `HSD: ${new Date(v.endDate).toLocaleDateString()}`}
          </span>
        </div>

        <p className="desc">
          {v.description || 'Áp dụng toàn bộ sản phẩm'}
        </p>

        <div className="conditions">
          {v.minOrderValue && (
            <span>
              Đơn tối thiểu: {v.minOrderValue.toLocaleString()} VNĐ
            </span>
          )}

          {v.maxDiscount && v.discountType === 'PERCENT' && (
            <span>
              Giảm tối đa: {v.maxDiscount.toLocaleString()} VNĐ
            </span>
          )}
        </div>

        <div className="actions">
          <button
            className="copy"
            disabled={isExpired}
            onClick={() => handleCopy(v.code)}
          >
            {isExpired ? 'Hết hạn' : 'Copy mã'}
          </button>
        </div>
      </div>
    </div>
  );
})}
      </div>
      </div>
      <style jsx>{`
      .page {
          max-width: 100%;
          background: #f9f5f0;
        }
        .voucher-page {
          padding: 30px;
          background: #f9f5f0;
          min-height: 100vh;
          max-width: 80%;
          margin: auto;
        }

        h1 {
          text-align: center;
          color: #4b3f35;
          margin-bottom: 30px;
        }

        /* 🔥 LIST DỌC */
        .voucher-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .voucher-card {
          display: flex;
          width: 100%;
          border-radius: 20px;
          overflow: hidden;
          background: #f5efe6;
          box-shadow: 0 6px 16px rgba(0,0,0,0.05);
          transition: all 0.3s ease;
        }

        .voucher-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.08);
        }

        .left {
          width: 100px;
          background: linear-gradient(135deg, #d6bfa9, #c8b6a6);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .discount {
          color: white;
          font-weight: bold;
          font-size: 18px;
        }

        .content {
          flex: 1;
          padding: 14px 16px;
        }

        .top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        h3 {
          margin: 0;
          font-size: 15px;
          color: #4b3f35;
        }

        .expire {
          font-size: 12px;
          color: #a68a75;
        }

        .desc {
          font-size: 13px;
          color: #7c6f64;
          margin: 6px 0;
        }

        .conditions {
          display: flex;
          gap: 12px;
          font-size: 12px;
          color: #b08968;
          font-weight: bold;
        }

        .actions {
          margin-top: 10px;
        }

        .copy {
          padding: 7px 14px;
          border-radius: 10px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
          transition: all 0.3s;
        }

        .copy:hover {
          background: #a68a75;
        }

        .loading {
          text-align: center;
          margin-top: 50px;
          color: #7c6f64;
        }
      `}</style>
    </div>
  );
}