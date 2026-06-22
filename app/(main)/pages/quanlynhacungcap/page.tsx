'use client';

import { useEffect, useState } from 'react';

import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';

interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
 description?: string;

  _count?: {
    products: number;
    purchaseOrders: number;
  };
}

export default function SupplierPage() {
  //////////////////////////////////////////////////
  // STATE
  //////////////////////////////////////////////////
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    description: '',
  });

  const [editingId, setEditingId] = useState<string | null>(
    null
  );

  const [loading, setLoading] = useState(false);

  //////////////////////////////////////////////////
  // FETCH SUPPLIERS
  //////////////////////////////////////////////////
  const fetchSuppliers = async (keyword = '') => {
    try {
      setLoading(true);

      const res = await fetch(
        `/api/supplier?keyword=${keyword}`
      );

      const data = await res.json();

      setSuppliers(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  //////////////////////////////////////////////////
  // SUBMIT
  //////////////////////////////////////////////////
  const handleSubmit = async () => {
    try {
      //////////////////////////////////////////////////
      // VALIDATE
      //////////////////////////////////////////////////
      if (!form.name) {
        alert('Tên nhà cung cấp không được để trống');
        return;
      }

      //////////////////////////////////////////////////
      // UPDATE
      //////////////////////////////////////////////////
      if (editingId) {
        const res = await fetch('/api/supplier', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: editingId,
            ...form,
          }),
        });

        const data = await res.json();

        alert(data.message);
      }

      //////////////////////////////////////////////////
      // CREATE
      //////////////////////////////////////////////////
      else {
        const res = await fetch('/api/supplier', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(form),
        });

        const data = await res.json();

        alert(data.message);
      }

      //////////////////////////////////////////////////
      // RESET
      //////////////////////////////////////////////////
      setForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        description: '',
      });

      setEditingId(null);

      fetchSuppliers();
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // EDIT
  //////////////////////////////////////////////////
  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier.id);

    setForm({
      name: supplier.name || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      description: supplier.description || '',
    });
  };

  //////////////////////////////////////////////////
  // DELETE
  //////////////////////////////////////////////////
  const handleDelete = async (id: string) => {
    try {
      const confirmDelete = confirm(
        'Bạn có chắc muốn xóa nhà cung cấp này?'
      );

      if (!confirmDelete) return;

      const res = await fetch(
        `/api/supplier?id=${id}`,
        {
          method: 'DELETE',
        }
      );

      const data = await res.json();

      alert(data.message);

      fetchSuppliers();
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // CANCEL EDIT
  //////////////////////////////////////////////////
  const handleCancel = () => {
    setEditingId(null);

    setForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      description: '',
    });
  };

  //////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">
        Quản lý nhà cung cấp
      </h2>

   
      <div className="grid mb-4">
        <div className="col-12 md:col-6">
          <InputText
            placeholder="Tên nhà cung cấp"
            className="w-full mb-3"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
              })
            }
          />

          <InputText
            placeholder="Email"
            className="w-full mb-3"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />

          <InputText
            placeholder="Số điện thoại"
            className="w-full mb-3"
            value={form.phone}
            onChange={(e) =>
              setForm({
                ...form,
                phone: e.target.value,
              })
            }
          />

          <InputText
            placeholder="Địa chỉ"
            className="w-full mb-3"
            value={form.address}
            onChange={(e) =>
              setForm({
                ...form,
                address: e.target.value,
              })
            }
          />

          <InputTextarea
            placeholder="Mô tả"
            rows={4}
            className="w-full mb-3"
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />

          <div className="flex gap-2">
            <Button
              label={
                editingId
                  ? 'Cập nhật'
                  : 'Thêm mới'
              }
              icon={
                editingId
                  ? 'pi pi-check'
                  : 'pi pi-plus'
              }
              onClick={handleSubmit}
            />

            {editingId && (
              <Button
                label="Hủy"
                severity="secondary"
                icon="pi pi-times"
                onClick={handleCancel}
              />
            )}
          </div>
        </div>
      </div>

      <div className="mb-3">
        <InputText
          placeholder="Tìm kiếm nhà cung cấp..."
          className="w-full md:w-20rem"
          onChange={(e) =>
            fetchSuppliers(e.target.value)
          }
        />
      </div>

      <DataTable
  value={suppliers}
  paginator
  rows={3}
  loading={loading}
  responsiveLayout="scroll"
  emptyMessage="Không có nhà cung cấp"
>
  <Column
    field="name"
    header="Tên nhà cung cấp"
  />

  <Column field="email" header="Email" />

  <Column field="phone" header="Số điện thoại" />

  <Column field="address" header="Địa chỉ" />

  <Column
    header="Hành động"
    body={(rowData: Supplier) => (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          label="Sửa"
          onClick={() =>
            handleEdit(rowData)
          }
        />

        <Button
          icon="pi pi-trash"
          label="Xóa"
          severity="danger"
          onClick={() =>
            handleDelete(rowData.id)
          }
        />
      </div>
    )}
  />
</DataTable>
    </div>
  );
}