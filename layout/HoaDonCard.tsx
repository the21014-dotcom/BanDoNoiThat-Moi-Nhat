'use client';
import { useState } from 'react';
import { Button } from 'primereact/button';

export type ChiTietHoaDon = {
  id_sanpham: number;
  ten_sanpham: string;
  soluong: number;
  gia: number;
};

export type HoaDon = {
  id: number;
  hoten: string;
  sdt: string;
  diachi: string;
  tongtien: number;
  ngaylap: string;
  trangthai: string;
  chitiet: ChiTietHoaDon[];
};

type Props = {
  hoadon: HoaDon;
  onXacNhan: (id: number) => void;
};

export default function HoaDonCard({ hoadon, onXacNhan }: Props) {
  const [trangThai, setTrangThai] = useState(hoadon.trangthai);

  const handleXacNhan = () => {
    onXacNhan(hoadon.id);
    setTrangThai('Đã xác nhận');
  };

  const formatCurrency = (price: number) =>
    price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  return (
    <div className="hoa-don-card">
      <div className="hoa-don-row"><strong>Họ tên người nhận:</strong> {hoadon.hoten}</div>
      <div className="hoa-don-row"><strong>SĐT nhận hàng:</strong> {hoadon.sdt}</div>
      <div className="hoa-don-row"><strong>Địa chỉ nhận hàng:</strong> {hoadon.diachi}</div>
      <div className="hoa-don-row"><strong>Tổng thanh toán:</strong> {formatCurrency(hoadon.tongtien)}</div>
      <div className="hoa-don-row"><strong>Ngày lập:</strong> {new Date(hoadon.ngaylap).toLocaleDateString()}</div>
      <div className="hoa-don-row"><strong>Trạng thái:</strong> <span className={`status ${trangThai === 'Đã xác nhận' ? 'confirmed' : 'pending'}`}>{trangThai}</span></div>

      <div className="mt-4">
        <strong>Chi tiết sản phẩm:</strong>
        <ul className="mt-2 space-y-2">
          {hoadon.chitiet.map((ct, index) => (
            <li key={index} className="text-sm">
              <span className="font-semibold">{ct.ten_sanpham}</span> - Số lượng: {ct.soluong} - Thành tiền: {formatCurrency(ct.gia)}
            </li>
          ))}
        </ul>
      </div>

      {trangThai === 'Chờ xác nhận' && (
        <div className="btn-container">
          <Button style={{ backgroundColor: 'black', border: 'none', borderRadius: '0px' }} label="Xác nhận" icon="pi pi-check" className="p-button-success" onClick={handleXacNhan} />
        </div>
      )}

      <style jsx>{`
        .hoa-don-card {
          width: 600px;
          border: 1px solid #ddd;
          border-radius: 10px;
          padding: 16px;
          background: #fff;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
          margin-bottom: 16px;
        }

        .hoa-don-row {
          margin-bottom: 8px;
          font-size: 14px;
        }

        .status {
          font-weight: bold;
        }

        .status.pending {
          color: #f59e0b;
        }

        .status.confirmed {
          color: #10b981;
        }

        .btn-container {
          margin-top: 16px;
          text-align: right;
        }
      `}</style>
    </div>
  );
} 
