'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const statusMap: any = {
  PENDING: 'Chờ xử lý',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã huỷ'
};

export default function RevenueDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [type, setType] = useState('day');

  const [keyword, setKeyword] = useState(''); 
  const [preset, setPreset] = useState('');   

  const fetchData = () => {
    setLoading(true);

    let url = `/api/revenue?type=${type}`;

    if (from && to) {
      url += `&from=${from}&to=${to}`;
    }

    if (keyword) {
      url += `&keyword=${keyword}`;
    }

    if (preset) {
      url += `&preset=${preset}`;
    }

    fetch(url)
      .then(res => res.json())
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);
//////////////////////////////////////////////////
// EXPORT EXCEL
//////////////////////////////////////////////////

const exportExcel = () => {
  if (!data) return;

  //////////////////////////////////////////////////
  // SHEET 1 - SUMMARY
  //////////////////////////////////////////////////
  const summaryData = [
    {
      'Tổng doanh thu':
        data.summary?.totalRevenue || 0,

      'Tổng giảm giá':
        data.summary?.totalDiscount || 0,

      'Thực thu':
        data.summary?.finalRevenue || 0,

      'Tổng đơn':
        data.summary?.totalOrders || 0,
    },
  ];

  //////////////////////////////////////////////////
  // SHEET 2 - TOP PRODUCTS
  //////////////////////////////////////////////////
  const topProducts = (data.topProducts || []).map(
    (p: any, index: number) => ({
      STT: index + 1,
      'Tên sản phẩm': p.name,
      'Đã bán': p.quantity,
      'Doanh thu': p.revenue,
    })
  );

  //////////////////////////////////////////////////
  // SHEET 3 - CATEGORY
  //////////////////////////////////////////////////
  const categoryStats = (
    data.categoryStats || []
  ).map((c: any, index: number) => ({
    STT: index + 1,
    'Danh mục': c.name,
    'Doanh thu': c.revenue,
  }));

  //////////////////////////////////////////////////
  // SHEET 4 - STATUS
  //////////////////////////////////////////////////
  const statusStats = (
    data.statusStats || []
  ).map((s: any, index: number) => ({
    STT: index + 1,
    'Trạng thái':
      statusMap[s.status] || s.status,

    'Số lượng đơn': s._count,

    'Doanh thu':
      s._sum?.totalAmount || 0,
  }));

  //////////////////////////////////////////////////
  // CREATE WORKBOOK
  //////////////////////////////////////////////////
  const wb = XLSX.utils.book_new();

  //////////////////////////////////////////////////
  // SUMMARY
  //////////////////////////////////////////////////
  const wsSummary =
    XLSX.utils.json_to_sheet(summaryData);

  XLSX.utils.book_append_sheet(
    wb,
    wsSummary,
    'TongQuan'
  );

  //////////////////////////////////////////////////
  // PRODUCTS
  //////////////////////////////////////////////////
  const wsProducts =
    XLSX.utils.json_to_sheet(topProducts);

  XLSX.utils.book_append_sheet(
    wb,
    wsProducts,
    'TopSanPham'
  );

  //////////////////////////////////////////////////
  // CATEGORY
  //////////////////////////////////////////////////
  const wsCategory =
    XLSX.utils.json_to_sheet(categoryStats);

  XLSX.utils.book_append_sheet(
    wb,
    wsCategory,
    'DanhMuc'
  );

  //////////////////////////////////////////////////
  // STATUS
  //////////////////////////////////////////////////
  const wsStatus =
    XLSX.utils.json_to_sheet(statusStats);

  XLSX.utils.book_append_sheet(
    wb,
    wsStatus,
    'TrangThai'
  );

  //////////////////////////////////////////////////
  // EXPORT FILE
  //////////////////////////////////////////////////
  const excelBuffer = XLSX.write(wb, {
    bookType: 'xlsx',
    type: 'array',
  });

  const fileData = new Blob([excelBuffer], {
    type: 'application/octet-stream',
  });

  saveAs(
    fileData,
    `BaoCaoDoanhThu_${Date.now()}.xlsx`
  );
};
  if (loading) return <div className="loading">Đang tải dữ liệu...</div>;
  if (!data) return <div className="loading">Không có dữ liệu</div>;

  return (
    <div className="container">
      <h1>Dashboard Doanh Thu</h1>

      {/* FILTER */}
      <div className="filter">

        <input
          type="text"
          placeholder="Tìm sản phẩm..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
        />

        <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
        <input type="date" value={to} onChange={e => setTo(e.target.value)} />

        <select value={preset} onChange={e => setPreset(e.target.value)}>
          <option value="">-- Nhanh --</option>
          <option value="today">Hôm nay</option>
          <option value="month">Tháng này</option>
          <option value="year">Năm nay</option>
        </select>

        <button onClick={fetchData}>Lọc dữ liệu</button>
        <button
  className="excelBtn"
  onClick={exportExcel}
>
  Xuất Excel
</button>
      </div>

      {/* SUMMARY */}
      <div className="summary">
        <div className="card">
          <span>Tổng doanh thu</span>
          <h2>{data.summary?.totalRevenue?.toLocaleString()} VNĐ</h2>
        </div>
        <div className="card">
          <span>Giảm giá</span>
          <h2>{data.summary?.totalDiscount?.toLocaleString()} VNĐ</h2>
        </div>
        <div className="card">
          <span>Thực thu</span>
          <h2>{data.summary?.finalRevenue?.toLocaleString()} VNĐ</h2>
        </div>
        <div className="card">
          <span>Đơn hàng</span>
          <h2>{data.summary?.totalOrders}</h2>
        </div>
      </div>
{/* CHARTS */}
<div className="charts">

  {/* CATEGORY CHART */}
  <div className="chartCard">
    <h2>Doanh thu theo danh mục</h2>

    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data.categoryStats || []}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis dataKey="name" />

        <YAxis />

        <Tooltip
          formatter={(value: any) =>
            value.toLocaleString('vi-VN') + ' VNĐ'
          }
        />

        <Legend />

        <Bar
          dataKey="revenue"
          fill="#4f46e5"
          name="Doanh thu"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

  {/* ORDER STATUS PIE */}
  <div className="chartCard">
    <h2>Phân bố trạng thái đơn hàng</h2>

    <ResponsiveContainer width="100%" height={350}>
      <PieChart>
        <Pie
          data={data.statusStats || []}
          dataKey="_count"
          nameKey="status"
          outerRadius={120}
          label={(entry) =>
            statusMap[entry.status]
          }
        >
          {(data.statusStats || []).map(
            (_: any, index: number) => {
              const colors = [
                '#f97316',
                '#3b82f6',
                '#eab308',
                '#22c55e',
                '#ef4444',
              ];

              return (
                <Cell
                  key={index}
                  fill={
                    colors[
                      index % colors.length
                    ]
                  }
                />
              );
            }
          )}
        </Pie>

        <Tooltip />

        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>

  {/* TOP PRODUCTS */}
  <div className="chartCard">
    <h2>Top sản phẩm bán chạy</h2>

    <ResponsiveContainer width="100%" height={350}>
      <BarChart
        data={(data.topProducts || []).slice(
          0,
          5
        )}
        layout="vertical"
      >
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis type="number" />

        <YAxis
          type="category"
          dataKey="name"
          width={140}
        />

        <Tooltip />

        <Bar
          dataKey="quantity"
          fill="#16a34a"
          radius={[0, 8, 8, 0]}
          name="Đã bán"
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

</div>
      {/* TOP PRODUCTS */}
      <div className="tableBox">
        <h2>Top sản phẩm bán chạy</h2>
        <table>
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Đã bán</th>
              <th>Doanh thu</th>
            </tr>
          </thead>
          <tbody>
            {(data.topProducts || []).map((p: any, i: number) => (
              <tr key={i}>
                <td>
                  <img src={p.image || '/no-image.png'} />
                </td>
                <td>{p.name || 'Không rõ'}</td>
                <td>{p.quantity}</td>
                <td className="money">{p.revenue?.toLocaleString()} VNĐ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CATEGORY */}
      <div className="tableBox">
        <h2>Doanh thu theo danh mục</h2>
        <table>
          <thead>
            <tr>
              <th>Danh mục</th>
              <th>Doanh thu</th>
            </tr>
          </thead>
          <tbody>
            {(data.categoryStats || []).map((c: any, i: number) => (
              <tr key={i}>
                <td>{c.name}</td>
                <td className="money">{c.revenue?.toLocaleString()} VNĐ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* STATUS */}
      <div className="tableBox">
        <h2>Trạng thái đơn hàng</h2>
        <table>
          <thead>
            <tr>
              <th>Trạng thái</th>
              <th>Số lượng</th>
              <th>Doanh thu</th>
            </tr>
          </thead>
          <tbody>
            {(data.statusStats || []).map((s: any, i: number) => (
              <tr key={i}>
                <td>
                  <span className={`status ${s.status}`}>
                    {statusMap[s.status] || s.status}
                  </span>
                </td>
                <td>{s._count}</td>
                <td className="money">
                  {s._sum?.totalAmount?.toLocaleString()} VNĐ
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .container {
          padding: 30px;
          background: #f6f8fb;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }

        h1 {
          font-size: 26px;
          margin-bottom: 25px;
        }

        .filter {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 25px;
        }

        .filter input,
        .filter select {
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #ddd;
        }

        .filter input[type="text"] {
          min-width: 200px;
        }

        .filter button {
          background: #4f46e5;
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: 8px;
          cursor: pointer;
        }

        .summary {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }

        .card {
          background: white;
          padding: 20px;
          border-radius: 14px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
          height: 140px;
        }

        .money {
          color: #16a34a;
          font-weight: 600;
        }

        .tableBox {
          background: white;
          padding: 20px;
          border-radius: 14px;
          margin-bottom: 30px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th, td {
          padding: 12px;
          border-bottom: 1px solid #eee;
          text-align: left;
        }

        img {
          width: 50px;
          height: 50px;
          border-radius: 8px;
        }

        .status {
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 13px;
        }

        .PENDING { background: #fff7ed; color: #ea580c; }
        .CONFIRMED { background: #eff6ff; color: #2563eb; }
        .SHIPPING { background: #fef9c3; color: #ca8a04; }
        .DELIVERED { background: #dcfce7; color: #16a34a; }
        .CANCELLED { background: #fee2e2; color: #dc2626; }

        .loading {
          text-align: center;
          padding: 60px;
        }
      `}</style>
    </div>
  );
}