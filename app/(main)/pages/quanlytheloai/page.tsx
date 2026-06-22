'use client';

import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  parent?: Category;
}

export default function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<any>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  //////////////////////////////////////////////////
  // FETCH
  //////////////////////////////////////////////////
  const fetchCategories = async (keyword = '') => {
    const res = await fetch(`/api/category?keyword=${keyword}`);
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  //////////////////////////////////////////////////
  // CREATE / UPDATE
  //////////////////////////////////////////////////
  const handleSubmit = async () => {
    if (!form.name || !form.slug) {
      alert('Nhập đầy đủ name và slug');
      return;
    }

    if (editingId) {
      await fetch('/api/category', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...form }),
      });
    } else {
      await fetch('/api/category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }

    setForm({});
    setEditingId(null);
    fetchCategories();
  };

  //////////////////////////////////////////////////
  // EDIT
  //////////////////////////////////////////////////
  const handleEdit = (cat: Category) => {
    setForm({
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId || null,
    });
    setEditingId(cat.id);
  };

  //////////////////////////////////////////////////
  // DELETE
  //////////////////////////////////////////////////
  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xoá?')) return;

    await fetch(`/api/category?id=${id}`, {
      method: 'DELETE',
    });

    fetchCategories();
  };

  //////////////////////////////////////////////////
  // AUTO GENERATE SLUG
  //////////////////////////////////////////////////
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-');
  };

  //////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////
  return (
    <div className="p-4">
      <h2>Quản lý danh mục</h2>

      {/* FORM */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <InputText
          placeholder="Tên danh mục"
          value={form.name || ''}
          onChange={(e) => {
            const name = e.target.value;
            setForm({
              ...form,
              name,
              slug: generateSlug(name),
            });
          }}
        />

        <InputText
          placeholder="Slug"
          value={form.slug || ''}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
        />

        <Dropdown
          value={form.parentId || null}
          options={categories}
          optionLabel="name"
          optionValue="id"
          placeholder="Danh mục cha"
          onChange={(e) =>
            setForm({ ...form, parentId: e.value })
          }
          showClear
          className="w-12rem"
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
        placeholder="Tìm kiếm danh mục..."
        className="mb-3"
        onChange={(e) => fetchCategories(e.target.value)}
      />

      {/* TABLE */}
      <DataTable value={categories} paginator rows={5}>
        <Column field="name" header="Tên danh mục" />
        <Column field="slug" header="Slug" />

        <Column
          header="Danh mục cha"
          body={(rowData: Category) =>
            rowData.parent?.name || '-'
          }
        />

        <Column
          header="Hành động"
          body={(rowData: Category) => (
            <div className="flex gap-2">
              <Button
                label="Sửa"
                onClick={() => handleEdit(rowData)}
              />
              <Button
                label="Xóa"
                severity="danger"
                onClick={() => handleDelete(rowData.id)}
              />
            </div>
          )}
        />
      </DataTable>
    </div>
  );
}