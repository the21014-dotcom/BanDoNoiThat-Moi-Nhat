'use client';

import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';

export default function VoucherPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    discountType: 'PERCENT',
    isActive: true,
  });

  ////////////////////// FETCH //////////////////////
  const fetchVouchers = async () => {
    const res = await fetch('/api/vouchers');
    const data = await res.json();
    setVouchers(data);
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  ////////////////////// SUBMIT //////////////////////
  const handleSubmit = async () => {
    const payload = {
      ...form,
      discountValue: Number(form.discountValue),
      minOrderValue: form.minOrderValue
        ? Number(form.minOrderValue)
        : null,
      maxDiscount: form.maxDiscount
        ? Number(form.maxDiscount)
        : null,
    };

    await fetch('/api/vouchers', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        editingId
          ? { id: editingId, ...payload }
          : { action: 'create', ...payload }
      ),
    });

    resetForm();
    fetchVouchers();
  };

  const resetForm = () => {
    setForm({
      discountType: 'PERCENT',
      isActive: true,
    });
    setEditingId(null);
  };

  ////////////////////// DELETE //////////////////////
  const handleDelete = async (id: string) => {
    await fetch('/api/vouchers', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    fetchVouchers();
  };

  ////////////////////// UI //////////////////////
  return (
    <div className="page">

      {/* ================= FORM ================= */}
      <div className="card">
        <h2>
          {editingId ? 'Cập nhật voucher' : 'Tạo voucher'}
        </h2>

        <div className="grid-2">
          <InputText
            placeholder="Mã voucher"
            value={form.code || ''}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value })
            }
          />

          <select
            value={form.discountType}
            onChange={(e) =>
              setForm({
                ...form,
                discountType: e.target.value,
              })
            }
          >
            <option value="PERCENT">Giảm %</option>
            <option value="FIXED">Giảm tiền</option>
          </select>
        </div>

        <div className="grid-2">
          <InputNumber
            placeholder="Giá trị giảm"
            value={form.discountValue || null}
            onValueChange={(e) =>
              setForm({
                ...form,
                discountValue: e.value,
              })
            }
          />

          <InputNumber
            placeholder="Đơn tối thiểu"
            value={form.minOrderValue || null}
            onValueChange={(e) =>
              setForm({
                ...form,
                minOrderValue: e.value,
              })
            }
          />
        </div>

        {form.discountType === 'PERCENT' && (
          <div className="grid-2">
            <InputNumber
              placeholder="Giảm tối đa"
              value={form.maxDiscount || null}
              onValueChange={(e) =>
                setForm({
                  ...form,
                  maxDiscount: e.value,
                })
              }
            />
          </div>
        )}

        <div className="grid-2">
          <InputText
            type="date"
            value={form.startDate || ''}
            onChange={(e) =>
              setForm({
                ...form,
                startDate: e.target.value,
              })
            }
          />

          <InputText
            type="date"
            value={form.endDate || ''}
            onChange={(e) =>
              setForm({
                ...form,
                endDate: e.target.value,
              })
            }
          />
        </div>

        <div className="grid-2">
          <InputNumber
            placeholder="Số lượt dùng"
            value={form.usageLimit || null}
            onValueChange={(e) =>
              setForm({
                ...form,
                usageLimit: e.value,
              })
            }
          />

          <select
            value={form.isActive ? 'true' : 'false'}
            onChange={(e) =>
              setForm({
                ...form,
                isActive: e.target.value === 'true',
              })
            }
          >
            <option value="true">Hoạt động</option>
            <option value="false">Tắt</option>
          </select>
        </div>

        <div className="actions">
          <Button label="Lưu" onClick={handleSubmit} />

          {editingId && (
            <Button
              label="Huỷ"
              severity="secondary"
              onClick={resetForm}
            />
          )}
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="card">
        <h2>Danh sách voucher</h2>

        <DataTable value={vouchers} paginator rows={5}>
          <Column field="code" header="Mã" />

          <Column
            header="Loại"
            body={(row: any) =>
              row.discountType === 'PERCENT'
                ? `${row.discountValue}%`
                : `${row.discountValue.toLocaleString()}đ`
            }
          />

          <Column
            header="Điều kiện"
            body={(row: any) => (
              <div>
                Đơn tối thiểu: {row.minOrderValue || 0} <br />
                Giảm tối đa: {row.maxDiscount || row.discoutValue}
              </div>
            )}
          />

          <Column
  header="Lượt dùng"
  body={(row: any) => (
    <span>
      {row.usedCount || 0} / {row.usageLimit || '∞'}
    </span>
  )}
/>
          
          <Column
            header="Thời gian"
            body={(row: any) => (
              <div>
                {new Date(
                  row.startDate
                ).toLocaleDateString()}
                <br />
                →
                <br />
                {new Date(
                  row.endDate
                ).toLocaleDateString()}
              </div>
            )}
          />

          <Column
            header="Trạng thái"
            body={(row: any) => (
              <span
                className={
                  row.isActive ? 'active' : 'inactive'
                }
              >
                {row.isActive ? 'Hoạt động' : 'Tắt'}
              </span>
            )}
          />

          <Column
            header="Hành động"
            body={(row: any) => (
              <div className="action-btns">
                <Button
                  label="Sửa"
                  onClick={() => {
  setForm({
    code: row.code,
    description: row.description,
    discountType: row.discountType,
    discountValue: row.discountValue,
    minOrderValue: row.minOrderValue || '',
    maxDiscount: row.maxDiscount || '',
    usageLimit: row.usageLimit || '',
    startDate: row.startDate
      ? row.startDate.slice(0, 10)
      : '',
    endDate: row.endDate
      ? row.endDate.slice(0, 10)
      : '',
    isActive: row.isActive,
  });

  setEditingId(row.id);
}}
                />
              </div>
            )}
          />
        </DataTable>
      </div>

      {/* STYLE */}
      <style jsx>{`
        .page {
          grid-template-columns: 1fr 1.2fr;
          gap: 20px;
          padding: 20px;
          background: #f4f6f9;
        }

        .card {
          background: #fff;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.05);
        }

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }

        .actions {
          display: flex;
          gap: 10px;
        }

        .action-btns {
          display: flex;
          gap: 8px;
        }

        .active {
          color: green;
          font-weight: 600;
        }

        .inactive {
          color: red;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .page {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}