'use client';

import { useState } from 'react';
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

export default function VoucherCard({
  voucher,
  onApply,
}: {
  voucher: Voucher;
  onApply?: (code: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(voucher.code);
    setCopied(true);
    toast.success('Đã copy mã!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApply = () => {
    if (onApply) {
      onApply(voucher.code);
      toast.success('Đã áp dụng mã!');
    }
  };

  return (
    <div className="voucher-card">
      {/* LEFT */}
      <div className="left">
        <div className="discount">
          {voucher.discountType === 'PERCENT'
            ? `${voucher.discountValue}%`
            : `${voucher.discountValue.toLocaleString()}đ`}
        </div>
        <span>OFF</span>
      </div>

      {/* RIGHT */}
      <div className="content">
        <div className="top">
          <h3>{voucher.code}</h3>
          <span className="expire">
            {new Date(voucher.endDate).toLocaleDateString()}
          </span>
        </div>

        <p className="desc">
          {voucher.description || 'Áp dụng toàn bộ sản phẩm'}
        </p>

        <div className="conditions">
          {voucher.minOrderValue && (
            <span>
              Min: {voucher.minOrderValue.toLocaleString()}đ
            </span>
          )}

          {voucher.maxDiscount &&
            voucher.discountType === 'PERCENT' && (
              <span>
                Max: {voucher.maxDiscount.toLocaleString()}đ
              </span>
            )}
        </div>

        <div className="actions">
          <button className="copy" onClick={handleCopy}>
            {copied ? 'Đã copy' : 'Copy'}
          </button>

          <button className="apply" onClick={handleApply}>
            Áp dụng
          </button>
        </div>
      </div>

      <style jsx>{`
        .voucher-card {
          display: flex;
          width: 100%;
          border-radius: 20px;
          overflow: hidden;
          background: #f5efe6;
          box-shadow: 0 8px 20px rgba(0,0,0,0.05);
          transition: all 0.3s ease;
          position: relative;
        }

        .voucher-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 14px 28px rgba(0,0,0,0.08);
        }

        /* 🎟️ hiệu ứng ticket */
        .voucher-card::before,
        .voucher-card::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 18px;
          height: 18px;
          background: #f9f5f0;
          border-radius: 50%;
          transform: translateY(-50%);
          z-index: 2;
        }

        .voucher-card::before {
          left: 82px;
        }

        .voucher-card::after {
          right: -9px;
        }

        .left {
          width: 90px;
          background: linear-gradient(135deg, #d6bfa9, #c8b6a6);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
        }

        .discount {
          font-size: 20px;
        }

        .left span {
          font-size: 12px;
          opacity: 0.9;
        }

        .content {
          flex: 1;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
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
          gap: 10px;
          font-size: 12px;
          color: #b08968;
        }

        .actions {
          display: flex;
          gap: 10px;
          margin-top: 8px;
        }

        button {
          flex: 1;
          padding: 7px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          transition: all 0.25s ease;
        }

        .copy {
          background: #e8ded2;
          color: #4b3f35;
        }

        .copy:hover {
          background: #d6bfa9;
          color: white;
        }

        .apply {
          background: #c8b6a6;
          color: white;
        }

        .apply:hover {
          background: #a68a75;
        }
      `}</style>
    </div>
  );
}