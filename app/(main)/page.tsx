/* eslint-disable @next/next/no-img-element */
'use client';
import { Button } from 'primereact/button';
import { Chart } from 'primereact/chart';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Menu } from 'primereact/menu';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ProductService } from '../../demo/service/ProductService';
import { LayoutContext } from '../../layout/context/layoutcontext';
import Link from 'next/link';
import { Demo } from '@/types';
import { ChartData, ChartOptions } from 'chart.js';

const lineData: ChartData = {
    labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
    datasets: [
        {
            label: 'Sales',
            data: [120, 150, 180, 200, 170, 220, 260],
            fill: false,
            backgroundColor: '#8B5E3C',
            borderColor: '#8B5E3C',
            tension: 0.4
        },
        {
            label: 'Revenue',
            data: [90, 130, 140, 160, 150, 180, 210],
            fill: false,
            backgroundColor: '#C8A27C',
            borderColor: '#C8A27C',
            tension: 0.4
        }
    ]
};

const Dashboard = () => {
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const menu1 = useRef<Menu>(null);
    const menu2 = useRef<Menu>(null);
    const [lineOptions, setLineOptions] = useState<ChartOptions>({});
    const { layoutConfig } = useContext(LayoutContext);

    const applyLightTheme = () => {
        const lineOptions: ChartOptions = {
            plugins: {
                legend: {
                    labels: {
                        color: '#495057'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#495057'
                    },
                    grid: {
                        color: '#ebedef'
                    }
                },
                y: {
                    ticks: {
                        color: '#495057'
                    },
                    grid: {
                        color: '#ebedef'
                    }
                }
            }
        };

        setLineOptions(lineOptions);
    };

    const applyDarkTheme = () => {
        const lineOptions = {
            plugins: {
                legend: {
                    labels: {
                        color: '#ebedef'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#ebedef'
                    },
                    grid: {
                        color: 'rgba(160, 167, 181, .3)'
                    }
                },
                y: {
                    ticks: {
                        color: '#ebedef'
                    },
                    grid: {
                        color: 'rgba(160, 167, 181, .3)'
                    }
                }
            }
        };

        setLineOptions(lineOptions);
    };

    useEffect(() => {
        ProductService.getProductsSmall().then((data) => setProducts(data));
    }, []);

    useEffect(() => {
        if (layoutConfig.colorScheme === 'light') {
            applyLightTheme();
        } else {
            applyDarkTheme();
        }
    }, [layoutConfig.colorScheme]);

    const formatCurrency = (value: number) => {
        return value?.toLocaleString('vi-VN', {
            style: 'currency',
            currency: 'VND'
        });
    };

    return (
        <div className="grid grid-nogutter surface-0 text-800">
            {/* LEFT CONTENT */}
            <div className="col-12 md:col-6 p-6 text-center md:text-left flex align-items-center">
                <section>
                    <span className="block text-6xl font-bold mb-1">FURNIHOME</span>
                    <div className="text-5xl text-primary font-bold mb-3">
                        Nội thất hiện đại cho không gian sống hoàn hảo
                    </div>
                    <p className="mt-0 mb-4 text-700 line-height-3">
                        Chúng tôi cung cấp các sản phẩm nội thất chất lượng cao như sofa,
                        bàn ghế, tủ và đồ trang trí với thiết kế hiện đại, phù hợp cho mọi không gian.
                        Biến ngôi nhà của bạn thành nơi đáng sống hơn mỗi ngày.
                    </p>

                    <Link href="/landing/home">
                        <Button label="Xem sản phẩm" icon="pi pi-shopping-cart" />
                    </Link>
                </section>
            </div>

            {/* RIGHT IMAGE */}
            <div className="col-12 md:col-6 overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7"
                    alt="furniture-hero"
                    className="md:ml-auto block"
                    style={{
                        clipPath: 'polygon(8% 0, 100% 0%, 100% 100%, 0 100%)',
                        height: '500px',
                        objectFit: 'cover'
                    }}
                />
            </div>
        </div>
    );
};

export default Dashboard;