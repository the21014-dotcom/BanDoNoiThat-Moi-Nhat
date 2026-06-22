'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';

//////////////////////////////////////////////////
// TYPES
//////////////////////////////////////////////////

interface Supplier {
  id: string;
  name: string;
}

interface ProductVariant {
  id: string;
  name: string;
  value: string;
  price?: number;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  variants: ProductVariant[];
}

interface PurchaseItem {
  productId: string;
  variantId: string;
  quantity: number;
  importPrice: number;
}

interface PurchaseOrder {
  id: string;
  supplierId: string;
  totalAmount: number;
  note?: string;
  status: string;
  createdAt: string;

  supplier: Supplier;

  items: {
    id: string;
    quantity: number;
    importPrice: number;
    totalPrice: number;

    product: Product;
    variant?: ProductVariant;
  }[];
}

export default function PurchaseOrderPage() {
  //////////////////////////////////////////////////
  // STATE
  //////////////////////////////////////////////////

  const toast = useRef<Toast>(null);

  const [purchaseOrders, setPurchaseOrders] =
    useState<PurchaseOrder[]>([]);

  const [suppliers, setSuppliers] =
    useState<Supplier[]>([]);

  const [products, setProducts] = useState<
    Product[]
  >([]);

  const [visible, setVisible] =
    useState(false);

  const [detailVisible, setDetailVisible] =
    useState(false);

  const [selectedOrder, setSelectedOrder] =
    useState<PurchaseOrder | null>(null);

  const [loading, setLoading] =
    useState(false);

  //////////////////////////////////////////////////
  // FORM
  //////////////////////////////////////////////////

  const [supplierId, setSupplierId] =
    useState('');

  const [note, setNote] = useState('');

  const [items, setItems] = useState<
    PurchaseItem[]
  >([
    {
      productId: '',
      variantId: '',
      quantity: 1,
      importPrice: 0,
    },
  ]);

  //////////////////////////////////////////////////
  // FETCH DATA
  //////////////////////////////////////////////////

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        '/api/purchase-order'
      );

      const data = await res.json();

      setPurchaseOrders(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await fetch('/api/supplier');

      const data = await res.json();

      setSuppliers(data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/product');

      const data = await res.json();

      setProducts(data);
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // EFFECT
  //////////////////////////////////////////////////

  useEffect(() => {
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchProducts();
  }, []);

  //////////////////////////////////////////////////
  // ADD ITEM
  //////////////////////////////////////////////////

  const addItem = () => {
    setItems([
      ...items,
      {
        productId: '',
        variantId: '',
        quantity: 1,
        importPrice: 0,
      },
    ]);
  };

  //////////////////////////////////////////////////
  // REMOVE ITEM
  //////////////////////////////////////////////////

  const removeItem = (index: number) => {
    const newItems = [...items];

    newItems.splice(index, 1);

    setItems(newItems);
  };

  //////////////////////////////////////////////////
  // UPDATE ITEM
  //////////////////////////////////////////////////

  const updateItem = (
    index: number,
    field: string,
    value: any
  ) => {
    const newItems = [...items];

    if (field === 'productId') {
      newItems[index] = {
        ...newItems[index],
        productId: value,
        variantId: '',
      };
    } else {
      newItems[index] = {
        ...newItems[index],
        [field]: value,
      };
    }

    setItems(newItems);
  };

  //////////////////////////////////////////////////
  // TOTAL
  //////////////////////////////////////////////////

  const totalAmount = items.reduce(
    (sum, item) =>
      sum +
      item.quantity * item.importPrice,
    0
  );

  //////////////////////////////////////////////////
  // CREATE
  //////////////////////////////////////////////////

  const handleCreate = async () => {
    try {
      const res = await fetch(
        '/api/purchase-order',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            supplierId,
            note,
            items,
          }),
        }
      );

      const data = await res.json();

      toast.current?.show({
        severity: res.ok
          ? 'success'
          : 'error',

        summary: res.ok
          ? 'Thành công'
          : 'Lỗi',

        detail: data.message,

        life: 3000,
      });

      if (res.ok) {
        setVisible(false);

        setSupplierId('');
        setNote('');

        setItems([
          {
            productId: '',
            variantId: '',
            quantity: 1,
            importPrice: 0,
          },
        ]);

        fetchPurchaseOrders();
      }
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // DELETE
  //////////////////////////////////////////////////

  const handleDelete = async (
    id: string
  ) => {
    const confirmDelete = confirm(
      'Bạn có chắc muốn xóa?'
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `/api/purchase-order?id=${id}`,
        {
          method: 'DELETE',
        }
      );

      const data = await res.json();

      toast.current?.show({
        severity: res.ok
          ? 'success'
          : 'error',

        summary: 'Thông báo',

        detail: data.message,

        life: 3000,
      });

      fetchPurchaseOrders();
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // UPDATE STATUS
  //////////////////////////////////////////////////

  const updateStatus = async (
    id: string,
    status: string
  ) => {
    try {
      const res = await fetch(
        '/api/purchase-order',
        {
          method: 'PUT',

          headers: {
            'Content-Type':
              'application/json',
          },

          body: JSON.stringify({
            id,
            status,
          }),
        }
      );

      const data = await res.json();

      toast.current?.show({
        severity: res.ok
          ? 'success'
          : 'error',

        summary: 'Thông báo',

        detail: data.message,

        life: 3000,
      });

      fetchPurchaseOrders();
    } catch (error) {
      console.log(error);
    }
  };

  //////////////////////////////////////////////////
  // STATUS TAG
  //////////////////////////////////////////////////

  const getStatusSeverity = (
    status: string
  ) => {
    switch (status) {
      case 'PENDING':
        return 'warning';

      case 'RECEIVED':
        return 'success';

      case 'CANCELLED':
        return 'danger';

      default:
        return null;
    }
  };

  //////////////////////////////////////////////////
  // PRINT
  //////////////////////////////////////////////////

  //////////////////////////////////////////////////
// PRINT
//////////////////////////////////////////////////

const handlePrint = () => {
  if (!selectedOrder) return;

  const printContents = `
    <html>
      <head>
        <title>Phiếu nhập kho</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            padding: 24px;
            color: #111827;
          }

          .header {
            text-align: center;
            margin-bottom: 30px;
          }

          .header h1 {
            margin: 0;
            font-size: 28px;
          }

          .header p {
            margin-top: 8px;
            color: #6b7280;
          }

          .info-box {
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 24px;
            background: #f9fafb;
          }

          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .info-item {
            font-size: 14px;
          }

          .info-item b {
            color: #111827;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          th {
            background: #f3f4f6;
            font-weight: bold;
          }

          th,
          td {
            border: 1px solid #d1d5db;
            padding: 10px;
            text-align: center;
            font-size: 14px;
          }

          .total-box {
            margin-top: 24px;
            display: flex;
            justify-content: flex-end;
          }

          .total-content {
            width: 320px;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 16px;
            background: #f9fafb;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
          }

          .grand-total {
            font-size: 22px;
            font-weight: bold;
            color: #2563eb;
            border-top: 1px dashed #cbd5e1;
            padding-top: 12px;
          }

          .footer {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
            text-align: center;
          }

          .signature {
            width: 220px;
          }

          .signature p {
            margin-top: 70px;
            font-weight: bold;
          }

          @media print {
            body {
              padding: 0;
            }
          }
        </style>
      </head>

      <body>
        <div class="header">
          <h1>PHIẾU NHẬP KHO</h1>
          <p>Quản lý nhập kho sản phẩm</p>
        </div>

        <div class="info-box">
          <div class="info-grid">

            <div class="info-item">
              <b>Mã phiếu:</b>
              ${selectedOrder.id}
            </div>

            <div class="info-item">
              <b>Ngày tạo:</b>
              ${new Date(
                selectedOrder.createdAt
              ).toLocaleString('vi-VN')}
            </div>

            <div class="info-item">
              <b>Nhà cung cấp:</b>
              ${selectedOrder.supplier?.name}
            </div>

            <div class="info-item">
              <b>Trạng thái:</b>
              ${selectedOrder.status}
            </div>

            <div class="info-item" style="grid-column: span 2">
              <b>Ghi chú:</b>
              ${selectedOrder.note || 'Không có'}
            </div>

          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Sản phẩm</th>
              <th>Phiên bản</th>
              <th>Số lượng</th>
              <th>Giá nhập</th>
              <th>Thành tiền</th>
            </tr>
          </thead>

          <tbody>
            ${selectedOrder.items
              .map(
                (item, index) => `
                  <tr>
                    <td>${index + 1}</td>

                    <td>
                      ${item.product.name}
                    </td>

                    <td>
                      ${
                        item.variant
                          ? `${item.variant.name}: ${item.variant.value}`
                          : '-'
                      }
                    </td>

                    <td>
                      ${item.quantity}
                    </td>

                    <td>
                      ${item.importPrice.toLocaleString(
                        'vi-VN'
                      )} đ
                    </td>

                    <td>
                      ${item.totalPrice.toLocaleString(
                        'vi-VN'
                      )} đ
                    </td>
                  </tr>
                `
              )
              .join('')}
          </tbody>
        </table>

        <div class="total-box">
          <div class="total-content">

            <div class="total-row">
              <span>Tổng sản phẩm:</span>

              <b>
                ${selectedOrder.items.length}
              </b>
            </div>

            <div class="total-row grand-total">
              <span>Tổng cộng:</span>

              <span>
                ${selectedOrder.totalAmount.toLocaleString(
                  'vi-VN'
                )} đ
              </span>
            </div>

          </div>
        </div>

        <div class="footer">

          <div class="signature">
            <b>Người lập phiếu</b>

            <p>(Ký, ghi rõ họ tên)</p>
          </div>

          <div class="signature">
            <b>Nhà cung cấp</b>

            <p>(Ký, ghi rõ họ tên)</p>
          </div>

        </div>
      </body>
    </html>
  `;

  const win = window.open(
    '',
    '',
    'width=1000,height=700'
  );

  if (win) {
    win.document.write(printContents);

    win.document.close();

    win.focus();

    setTimeout(() => {
      win.print();
    }, 500);
  }
};

  //////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////

  return (
    <div className="p-4">
      <Toast ref={toast} />

      {/* HEADER */}
      <div className="flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="text-3xl font-bold m-0">
            Quản lý phiếu nhập
          </h1>

          <p className="text-500 mt-2">
            Quản lý nhập kho sản phẩm
          </p>
        </div>

        <Button
          label="Tạo phiếu nhập"
          icon="pi pi-plus"
          rounded
          onClick={() => setVisible(true)}
        />
      </div>

      {/* TABLE */}
      <div className="card border-round-xl shadow-2 p-3">
        <DataTable
          value={purchaseOrders}
          paginator
          rows={5}
          loading={loading}
          stripedRows
          responsiveLayout="scroll"
          emptyMessage="Không có dữ liệu"
        >
          <Column
            field="id"
            header="Mã phiếu"
          />

          <Column
            header="Nhà cung cấp"
            body={(rowData) =>
              rowData.supplier?.name
            }
          />

          <Column
            header="Tổng tiền"
            body={(rowData) => (
              <span className="font-bold text-primary">
                {rowData.totalAmount.toLocaleString(
                  'vi-VN'
                )}{' '}
                đ
              </span>
            )}
          />

          <Column
            header="Trạng thái"
            body={(rowData) => (
              <Tag
                value={rowData.status}
                severity={getStatusSeverity(
                  rowData.status
                )}
              />
            )}
          />

          <Column
            header="Ngày tạo"
            body={(rowData) =>
              new Date(
                rowData.createdAt
              ).toLocaleString('vi-VN')
            }
          />

          <Column
            header="Hành động"
            body={(rowData) => (
              <div className="flex gap-2">

                <Dropdown
                  value={rowData.status}
                  options={[
                    {
                      label:
                        'Chờ nhập',
                      value:
                        'PENDING',
                    },
                    {
                      label:
                        'Đã nhập',
                      value:
                        'RECEIVED',
                    },
                    {
                      label:
                        'Đã hủy',
                      value:
                        'CANCELLED',
                    },
                  ]}
                  onChange={(e) =>
                    updateStatus(
                      rowData.id,
                      e.value
                    )
                  }
                />
                <Button
                  icon="pi pi-eye"
                  rounded
                  severity="info"
                  onClick={() => {
                    setSelectedOrder(
                      rowData
                    );

                    setDetailVisible(
                      true
                    );
                  }}
                />
                <Button
                  icon="pi pi-trash"
                  rounded
                  severity="danger"
                  onClick={() =>
                    handleDelete(
                      rowData.id
                    )
                  }
                />
              </div>
            )}
          />
        </DataTable>
      </div>

      {/* CREATE DIALOG */}
      <Dialog
        header="Tạo phiếu nhập"
        visible={visible}
        style={{ width: '75vw' }}
        onHide={() => setVisible(false)}
      >
        <div className="grid">
          <div className="col-12 md:col-6">
            <label>
              Nhà cung cấp
            </label>

            <Dropdown
              value={supplierId}
              options={suppliers}
              optionLabel="name"
              optionValue="id"
              placeholder="Chọn nhà cung cấp"
              className="w-full mt-2"
              onChange={(e) =>
                setSupplierId(
                  e.value
                )
              }
            />
          </div>

          <div className="col-12">
            <label>Ghi chú</label>

            <InputTextarea
              value={note}
              onChange={(e) =>
                setNote(
                  e.target.value
                )
              }
              rows={3}
              className="w-full mt-2"
            />
          </div>
        </div>

        <div className="flex justify-content-between align-items-center mt-4 mb-3">
          <h3>
            Danh sách sản phẩm
          </h3>

          <Button
            label="Thêm sản phẩm"
            icon="pi pi-plus"
            severity="secondary"
            outlined
            onClick={addItem}
          />
        </div>

        {items.map((item, index) => {
          const selectedProduct =
            products.find(
              (p) =>
                p.id ===
                item.productId
            );

          return (
            <div
              key={index}
              className="border-1 surface-border border-round-xl p-3 mb-3"
            >
              <div className="grid">
                {/* PRODUCT */}
                <div className="col-12 md:col-3">
                  <label>
                    Sản phẩm
                  </label>

                  <Dropdown
                    value={
                      item.productId
                    }
                    options={products}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="Sản phẩm"
                    className="w-full mt-2"
                    onChange={(e) =>
                      updateItem(
                        index,
                        'productId',
                        e.value
                      )
                    }
                  />
                </div>

                {/* VARIANT */}
                <div className="col-12 md:col-3">
                  <label>
                    Phiên bản
                  </label>

                  <Dropdown
                    value={
                      item.variantId
                    }
                    options={
                      selectedProduct?.variants ||
                      []
                    }
                    optionLabel="value"
                    optionValue="id"
                    placeholder="Phiên bản"
                    className="w-full mt-2"
                    onChange={(e) =>
                      updateItem(
                        index,
                        'variantId',
                        e.value
                      )
                    }
                    itemTemplate={(
                      option: ProductVariant
                    ) => (
                      <div>
                        <div>
                          {
                            option.name
                          }
                          :
                          {
                            option.value
                          }
                        </div>

                        <small className="text-green-500">
                          Giá bán:{' '}
                          {Number(
                            option.price ||
                              0
                          ).toLocaleString(
                            'vi-VN'
                          )}
                          đ
                        </small>
                      </div>
                    )}
                  />
                </div>

                {/* QUANTITY */}
                <div className="col-12 md:col-2">
                  <label>
                    Số lượng
                  </label>

                  <InputNumber
                    value={
                      item.quantity
                    }
                    className="w-full mt-2"
                    onValueChange={(
                      e
                    ) =>
                      updateItem(
                        index,
                        'quantity',
                        e.value || 1
                      )
                    }
                  />
                </div>

                {/* IMPORT PRICE */}
                <div className="col-12 md:col-2">
                  <label>
                    Giá nhập
                  </label>

                  <InputNumber
                    value={
                      item.importPrice
                    }
                    className="w-full mt-2"
                    mode="currency"
                    currency="VND"
                    locale="vi-VN"
                    onValueChange={(
                      e
                    ) =>
                      updateItem(
                        index,
                        'importPrice',
                        e.value || 0
                      )
                    }
                  />
                </div>

                {/* DELETE */}
                <div className="col-12 md:col-2 flex align-items-end">
                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    onClick={() =>
                      removeItem(
                        index
                      )
                    }
                  />
                </div>
              </div>
            </div>
          );
        })}

        {/* TOTAL */}
        <div className="surface-100 border-round-xl p-4 mt-4">
          <div className="flex justify-content-between align-items-center">
            <span className="text-xl font-bold">
              Tổng tiền
            </span>

            <span className="text-2xl font-bold text-primary">
              {totalAmount.toLocaleString(
                'vi-VN'
              )}{' '}
              đ
            </span>
          </div>
        </div>

        <div className="mt-4 flex justify-content-end">
          <Button
            label="Tạo phiếu nhập"
            icon="pi pi-check"
            onClick={handleCreate}
          />
        </div>
      </Dialog>

      {/* DETAIL DIALOG */}
      <Dialog
        header="Chi tiết phiếu nhập"
        visible={detailVisible}
        style={{ width: '70vw' }}
        onHide={() =>
          setDetailVisible(false)
        }
      >
        {selectedOrder && (
          <div id="print-area">
            <div className="mb-4">
              <h2 className="m-0">
                PHIẾU NHẬP KHO
              </h2>

              <p>
                Mã phiếu:{' '}
                <b>
                  {selectedOrder.id}
                </b>
              </p>

              <p>
                Nhà cung cấp:{' '}
                <b>
                  {
                    selectedOrder
                      .supplier
                      ?.name
                  }
                </b>
              </p>

              <p>
                Ngày tạo:{' '}
                <b>
                  {new Date(
                    selectedOrder.createdAt
                  ).toLocaleString(
                    'vi-VN'
                  )}
                </b>
              </p>

              <p>
                Ghi chú:{' '}
                {selectedOrder.note ||
                  'Không có'}
              </p>
            </div>

            <DataTable
              value={
                selectedOrder.items
              }
              responsiveLayout="scroll"
            >
              <Column
                header="Sản phẩm"
                body={(rowData) =>
                  rowData.product.name
                }
              />

              <Column
                header="Phiên bản"
                body={(rowData) =>
                  rowData.variant
                    ? `${rowData.variant.name}: ${rowData.variant.value}`
                    : '-'
                }
              />

              <Column
                field="quantity"
                header="SL"
              />

              <Column
                header="Giá nhập"
                body={(rowData) =>
                  rowData.importPrice.toLocaleString(
                    'vi-VN'
                  ) + ' đ'
                }
              />

              <Column
                header="Thành tiền"
                body={(rowData) =>
                  rowData.totalPrice.toLocaleString(
                    'vi-VN'
                  ) + ' đ'
                }
              />
            </DataTable>

            <div className="flex justify-content-end mt-4">
              <div className="text-right">
                <div className="text-xl font-bold">
                  Tổng cộng:
                </div>

                <div className="text-2xl font-bold text-primary">
                  {selectedOrder.totalAmount.toLocaleString(
                    'vi-VN'
                  )}{' '}
                  đ
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-content-end">
              <Button
                label="In hóa đơn"
                icon="pi pi-print"
                severity="success"
                onClick={
                  handlePrint
                }
              />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}