'use client';

import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';

interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: string;
}

export default function UserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<any>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  const roleOptions = [
    { label: 'Customer', value: 'CUSTOMER' },
    { label: 'Admin', value: 'ADMIN' },
  ];

  //////////////////////////////////////////////////
  // FETCH
  //////////////////////////////////////////////////
  const fetchUsers = async (keyword = '') => {
    const res = await fetch(`/api/user?keyword=${keyword}`);
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  //////////////////////////////////////////////////
  // SUBMIT
  //////////////////////////////////////////////////
  const handleSubmit = async () => {
    if (!form.email || !form.fullName) {
      alert('Thiếu dữ liệu');
      return;
    }

    if (!editingId && !form.password) {
      alert('Phải nhập password');
      return;
    }

    if (editingId) {
      await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          ...form,
        }),
      });
    } else {
      await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }

    setForm({});
    setEditingId(null);
    fetchUsers();
  };

  //////////////////////////////////////////////////
  // EDIT
  //////////////////////////////////////////////////
  const handleEdit = (user: User) => {
    setForm({
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
    });
    setEditingId(user.id);
  };

  //////////////////////////////////////////////////
  // DELETE
  //////////////////////////////////////////////////
  const handleDelete = async (id: string) => {
    if (!confirm('Xoá user?')) return;

    await fetch(`/api/user?id=${id}`, {
      method: 'DELETE',
    });

    fetchUsers();
  };

  //////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////
  return (
    <div className="p-4">
      <h2>Quản lý người dùng</h2>

      {/* FORM */}
      <div className="grid gap-2 mb-4">
        <InputText
          placeholder="Email"
          value={form.email || ''}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <InputText
          placeholder="Họ tên"
          value={form.fullName || ''}
          onChange={(e) =>
            setForm({ ...form, fullName: e.target.value })
          }
        />

        <InputText
          placeholder="Số điện thoại"
          value={form.phone || ''}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />

        {/* PASSWORD */}
        <InputText
          type="password"
          placeholder={
            editingId ? 'Đổi mật khẩu (optional)' : 'Mật khẩu'
          }
          value={form.password || ''}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        {/* ROLE */}
        <Dropdown
          value={form.role || 'CUSTOMER'}
          options={roleOptions}
          onChange={(e) =>
            setForm({ ...form, role: e.value })
          }
          placeholder="Chọn role"
        />

        <Button
          label={editingId ? 'Cập nhật' : 'Thêm'}
          onClick={handleSubmit}
        />

        {editingId && (
          <Button
            label="Hủy"
            severity="secondary"
            onClick={() => {
              setForm({});
              setEditingId(null);
            }}
          />
        )}
      </div>

      {/* SEARCH */}
      <InputText
        placeholder="Tìm user..."
        className="mb-3"
        onChange={(e) => fetchUsers(e.target.value)}
      />

      {/* TABLE */}
      <DataTable value={users} paginator rows={5}>
        <Column field="email" header="Email" />
        <Column field="fullName" header="Họ tên" />
        <Column field="phone" header="SĐT" />
        <Column field="role" header="Role" />

        <Column
          header="Hành động"
          body={(row: User) => (
            <div className="flex gap-2">
              <Button
                label="Sửa"
                onClick={() => handleEdit(row)}
              />
              <Button
                label="Xóa"
                severity="danger"
                onClick={() => handleDelete(row.id)}
              />
            </div>
          )}
        />
      </DataTable>
    </div>
  );
}