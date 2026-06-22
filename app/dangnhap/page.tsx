'use client';
import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';

const DangNhap = () => {
    const [diachi, setDiachi] = useState('');
    const [matkhau, setMatkhau] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async () => {
        setError('');
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ diachi, matkhau }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Đăng nhập thất bại');
            } else {
                console.log('Login success:', data);
                router.push('/');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Lỗi kết nối đến server');
        }
    };

    return (
        <div className="flex align-items-center justify-content-center min-h-screen">
            <div className="surface-card p-4 shadow-2 border-round w-full lg:w-6">
                <div className="text-center mb-5">
                    <img src="https://cdn.1min30.com/wp-content/uploads/2018/06/pandora-symbol.jpg" alt="hyper" height={50} className="mb-3" />
                    <div className="text-900 text-3xl font-medium mb-3">Sign In</div>
                    <span className="text-600 font-medium line-height-3">Don't have an account?</span>
                    <a className="font-medium no-underline ml-2 text-blue-500 cursor-pointer" href="/dangky">
                        Create one
                    </a>
                </div>

                <div>
                    <label htmlFor="email" className="block text-900 font-medium mb-2">
                        Email
                    </label>
                    <InputText
                        id="email"
                        type="text"
                        value={diachi}
                        onChange={(e) => setDiachi(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full mb-3"
                    />

                    <label htmlFor="password" className="block text-900 font-medium mb-2">
                        Password
                    </label>
                    <InputText
                        id="password"
                        type="password"
                        value={matkhau}
                        onChange={(e) => setMatkhau(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full mb-3"
                    />

                    {error && <div className="text-red-500 mb-3">{error}</div>}

                    <Button label="Sign In" icon="pi pi-sign-in" className="w-full" onClick={handleLogin} />
                </div>
            </div>
        </div>
    );
};

export default DangNhap;
