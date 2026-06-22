/* eslint-disable @next/next/no-img-element */

import React, { useContext } from 'react';
import AppMenuitem from './AppMenuitem';
import { LayoutContext } from './context/layoutcontext';
import { MenuProvider } from './context/menucontext';
import Link from 'next/link';
import { AppMenuItem } from '@/types';

const AppMenu = () => {
    const { layoutConfig } = useContext(LayoutContext);

    const model: AppMenuItem[] = [
        {
            label: 'Trang chủ',
            items: [
                { label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' },
            ]
        },
        {
            label: 'Quản lý',
            items: [

                { label: 'Quản lý sản phẩm', icon: 'pi pi-fw pi-box', to: '/pages/quanlysanpham' },
                { label: 'Quản lý danh mục', icon: 'pi pi-fw pi-users', to: '/pages/quanlytheloai' },
                { label: 'Quản lý hóa đơn', icon: 'pi pi-fw pi-file', to: '/pages/quanlyhoadon' },
                { label: 'Quản lý nhà cung cấp', icon: 'pi pi-fw pi-box', to: '/pages/quanlynhacungcap' },
                { label: 'Quản lý đơn hàng nhập', icon: 'pi pi-fw pi-users', to: '/pages/quanlynhaphang' },
                { label: 'Quản lý mã giảm giá', icon: 'pi pi-fw pi-list', to: '/pages/quanlymagiamgia' },
            ]
        },
        {
            label: 'Thống kê',
            items: [
                { label: 'Doanh số', icon: 'pi pi-fw pi-pencil', to: '/pages/thongke' },
            ]
        },
        {
            label: 'Tài khoản',
            items: [
                { label: 'Quản lý tài khoản', icon: 'pi pi-fw pi-user', to: '/pages/quanlynguoidung' },
                // { label: 'Đăng xuất', icon: 'pi pi-fw pi-sign-out', to: '/dangnhap' }
            ]
        }
    ];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => (
                    <AppMenuitem item={item} root={true} index={i} key={item.label} />
                ))}
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;
