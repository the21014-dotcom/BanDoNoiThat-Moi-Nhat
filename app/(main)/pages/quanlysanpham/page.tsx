'use client';

import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { MultiSelect } from 'primereact/multiselect';
import { InputTextarea } from 'primereact/inputtextarea';

export default function ProductPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
const [filterCategory, setFilterCategory] = useState<string | null>(null);
const [filterActive, setFilterActive] = useState<string | null>(null);
const [minPrice, setMinPrice] = useState('');
const [maxPrice, setMaxPrice] = useState('');
const [sort, setSort] = useState('');

  const [form, setForm] = useState<any>({
    images: [],
    variants: [],
    categoryIds: [],
  });

  ////////////////////// SLUG //////////////////////
  const slugify = (text: string) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  ////////////////////// FETCH //////////////////////
  const fetchProducts = async () => {
  const params = new URLSearchParams();

  if (keyword) params.append('keyword', keyword);
  if (filterCategory)
    params.append('categoryId', filterCategory);

  if (filterActive !== null)
    params.append('isActive', filterActive);

  if (minPrice) params.append('minPrice', minPrice);
  if (maxPrice) params.append('maxPrice', maxPrice);

  if (sort) params.append('sort', sort);

  const res = await fetch(
    '/api/product?' + params.toString()
  );

  const data = await res.json();
  setProducts(data);
};

  const fetchCategories = async () => {
    const res = await fetch('/api/category');
    const data = await res.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  ////////////////////// SUBMIT //////////////////////
  const handleSubmit = async () => {
    const payload = {
      ...form,
      categoryIds: form.categoryIds || [],
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      variants: form.variants.map((v: any) => ({
        ...v,
        price: Number(v.price || 0),
        stock: Number(v.stock || 0),
      })),
    };

    await fetch('/api/product', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        editingId ? { id: editingId, ...payload } : payload
      ),
    });

    resetForm();
    fetchProducts();
  };

  const resetForm = () => {
    setForm({
      images: [],
      variants: [],
      categoryIds: [],
    });
    setEditingId(null);
  };

  const toggleActive = async (row: any) => {
  await fetch('/api/product/active', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: row.id,
      isActive: !row.isActive,
    }),
  });

  fetchProducts();
};
  ////////////////////// IMAGE //////////////////////
  const addImage = () =>
    setForm({ ...form, images: [...form.images, ''] });

  const updateImage = (i: number, val: string) => {
    const arr = [...form.images];
    arr[i] = val;
    setForm({ ...form, images: arr });
  };

  const removeImage = (i: number) => {
    const arr = [...form.images];
    arr.splice(i, 1);
    setForm({ ...form, images: arr });
  };

  ////////////////////// VARIANT //////////////////////
  const addVariant = () =>
    setForm({
      ...form,
      variants: [
        ...form.variants,
        { name: '', value: '', price: '', stock: '' },
      ],
    });
const onlyNumber = (value: string) => {
  return value.replace(/[^0-9.]/g, '');
};
  const updateVariant = (
    i: number,
    key: string,
    val: string
  ) => {
    const arr = [...form.variants];
    arr[i][key] = val;
    setForm({ ...form, variants: arr });
  };

  const removeVariant = (i: number) => {
    const arr = [...form.variants];
    arr.splice(i, 1);
    setForm({ ...form, variants: arr });
  };

  ////////////////////// UI //////////////////////
  return (
    <div className="page">

      {/* ================= FORM ================= */}
      <div className="card">
        <h2>
          {editingId
            ? 'Cập nhật sản phẩm'
            : 'Thêm sản phẩm'}
        </h2>

        {/* BASIC */}
        <div className="group">

          <div className="grid-2">
            <InputText
              placeholder="Tên sản phẩm"
              value={form.name || ''}
              onChange={(e) => {
                const name = e.target.value;
                setForm({
                  ...form,
                  name,
                  slug: slugify(name),
                });
              }}
            />

            <InputText
              placeholder="SKU"
              value={form.sku || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  sku: e.target.value,
                })
              }
            />
          </div>

          <div className="grid-2">
            <InputText
              placeholder="Slug"
              value={form.slug || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  slug: e.target.value,
                })
              }
            />

            <InputText
  placeholder="Giá gốc"
  value={form.price || ''}
  onChange={(e) =>
    setForm({
      ...form,
      price: onlyNumber(e.target.value),
    })
  }
/>
          </div>

          <div className="grid-2">
            <InputText
  placeholder="Giá giảm"
  value={form.salePrice || ''}
  onChange={(e) =>
    setForm({
      ...form,
      salePrice: onlyNumber(e.target.value),
    })
  }
/>

            <MultiSelect
              value={form.categoryIds || []}
              options={categories}
              optionLabel="name"
              optionValue="id"
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryIds: e.value,
                })
              }
              placeholder="Chọn danh mục"
              display="chip"
              className="w-full"
              showSelectAll={false}
              filter 
            />
          </div>

          <div className="grid-2">
            <InputText
              placeholder="Chất liệu"
              value={form.material || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  material: e.target.value,
                })
              }
            />

            <InputText
              placeholder="Kích thước"
              value={form.dimensions || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  dimensions: e.target.value,
                })
              }
            />
          </div>
        </div>

        {/* IMAGES */}
        <div className="group">
          <div className="section-header">
            <span>Ảnh sản phẩm</span>
            <Button label="Thêm ảnh" onClick={addImage} />
          </div>

          {form.images.map((img: string, i: number) => (
            <div key={i} className="image-row">
              <InputText
                value={img}
                onChange={(e) =>
                  updateImage(i, e.target.value)
                }
              />

              <Button
                icon="pi pi-trash"
                severity="danger"
                onClick={() => removeImage(i)}
              />
            </div>
          ))}

          <div className="preview">
            {form.images.map((img: string, i: number) =>
              img ? <img key={i} src={img} /> : null
            )}
          </div>
        </div>

        {/* VARIANTS */}
        <div className="group">
          <div className="section-header">
            <span>Phiên bản</span>
            <Button
              label="Thêm phiên bản"
              onClick={addVariant}
            />
          </div>

          {form.variants.map((v: any, i: number) => (
  <div key={i} className="variant-row">

    <InputText
      placeholder="Tên variant (VD: Đỏ, Size L)"
      value={v.name}
      onChange={(e) =>
        updateVariant(i, 'name', e.target.value)
      }
    />

    <InputText
      placeholder="Giá"
      value={v.price}
      onChange={(e) =>
        updateVariant(
          i,
          'price',
          onlyNumber(e.target.value)
        )
      }
    />

    <InputText
      placeholder="Stock"
      value={v.stock}
      onChange={(e) =>
        updateVariant(
          i,
          'stock',
          onlyNumber(e.target.value)
        )
      }
    />

    <Button
      icon="pi pi-trash"
      severity="danger"
      onClick={() => removeVariant(i)}
    />
  </div>
))}
        </div>

        {/* DESCRIPTION */}
        <div className="group">
          <InputTextarea
            placeholder="Mô tả sản phẩm..."
            rows={8}
            autoResize
            className="w-full"
            value={form.description || ''}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />
        </div>

        {/* ACTION */}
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
        
        <h2>Danh sách sản phẩm</h2>
<div className="filter-bar">

<InputText
  placeholder="Tìm sản phẩm..."
  value={keyword}
  onChange={(e)=>setKeyword(e.target.value)}
/>

<select
  value={filterCategory || ''}
  onChange={(e)=>setFilterCategory(e.target.value)}
>
  <option value="">Tất cả danh mục</option>
  {categories.map(c=>(
    <option key={c.id} value={c.id}>
      {c.name}
    </option>
  ))}
</select>

<select
  value={filterActive || ''}
  onChange={(e)=>setFilterActive(e.target.value)}
>
  <option value="">Trạng thái</option>
  <option value="true">Đang bán</option>
  <option value="false">Tạm ẩn</option>
</select>

<select
  value={sort}
  onChange={(e)=>setSort(e.target.value)}
>
  <option value="">Sắp xếp</option>
  <option value="price_asc">Giá tăng</option>
  <option value="price_desc">Giá giảm</option>
  <option value="name_asc">Tên A-Z</option>
  <option value="name_desc">Tên Z-A</option>
</select>
</div>
<div className="filter-bar2">
  <Button label="Lọc" onClick={fetchProducts} />

<Button
  label="Reset"
  severity="secondary"
  onClick={()=>{
    setKeyword('')
    setFilterCategory(null)
    setFilterActive(null)
    setMinPrice('')
    setMaxPrice('')
    setSort('')
    fetchProducts()
  }}
/>
</div>
        <DataTable value={products} paginator rows={5}>
          <Column field="name" header="Tên" />

          <Column
            header="Danh mục"
            body={(row: any) => (
              <div className="flex gap-1 flex-wrap">
                {row.categories?.map((c: any) => (
                  <span
                    key={c.categoryId}
                    className="tag"
                  >
                    {c.category.name}
                  </span>
                ))}
              </div>
            )}
          />

          <Column
            header="Giá"
            body={(row: any) => (
              <div>
                <div style={{ fontWeight: 600 }}>
                  {Number(
                    row.salePrice || row.price
                  ).toLocaleString()}
                  đ
                </div>

                {row.salePrice && (
                  <div className="old-price">
                    {Number(
                      row.price
                    ).toLocaleString()}
                    đ
                  </div>
                )}
              </div>
            )}
          />

          <Column field="stock" header="Kho" />

          <Column
            header="Ảnh"
            body={(row: any) => (
              <img
                src={row.images?.[0]?.url}
                className="table-img"
              />
            )}
          />

          <Column
            header="Hành động"
            body={(row: any) => (
              <div className="action-btns">

                <Button
                  label="Chi tiết"
                  onClick={() => {
                    setForm({
                      ...row,
                      images: row.images.map(
                        (i: any) => i.url
                      ),
                      variants: row.variants,
                      salePrice:
                        row.salePrice || '',
                      categoryIds:
                        row.categories?.map(
                          (c: any) =>
                            c.categoryId
                        ),
                    });

                    setEditingId(row.id);
                  }}
                />

                <Button
                  severity={
                    row.isActive
                      ? 'success'
                      : 'secondary'
                  }
                  label={
                    row.isActive
                      ? 'Đang bán'
                      : 'Tạm ẩn'
                  }
                  icon={
                    row.isActive
                      ? 'pi pi-eye'
                      : 'pi pi-eye-slash'
                  }
                  onClick={() => toggleActive(row)}
                />
              </div>
            )}
          />
        </DataTable>
      </div>

      {/* STYLE */}
      <style jsx>{`
        .page {
          display: grid;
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

        .group {
          margin-bottom: 20px;
        }

        .filter-bar {
display:grid;
grid-template-columns:2fr 1fr 1fr 1fr 1fr 1fr auto auto;
gap:8px;
margin-bottom:15px;
}

.filter-bar2 {
display:flex;
gap:8px;
margin-bottom:15px;
}

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .image-row {
          display: flex;
          gap: 10px;
          margin-bottom: 8px;
        }

        .preview {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 10px;
        }

        .preview img {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          object-fit: cover;
        }

        .variant-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-bottom: 8px;
        }

        .actions {
          display: flex;
          gap: 10px;
        }

        .table-img {
          width: 50px;
          height: 50px;
          border-radius: 8px;
          object-fit: cover;
        }

        .action-btns {
          display: flex;
          gap: 8px;
        }

        .tag {
          background: #eef2ff;
          color: #4338ca;
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 12px;
        }

        .old-price {
          text-decoration: line-through;
          font-size: 12px;
          color: #999;
        }

        @media (max-width: 1024px) {
          .page {
            grid-template-columns: 1fr;
          }

          .variant-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 8px;
  margin-bottom: 8px;
}
        }
      `}</style>
    </div>
  );
}