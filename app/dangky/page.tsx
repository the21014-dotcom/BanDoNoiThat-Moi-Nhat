'use client';
import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';

const DangKy = () => {
    const [hoten, setHoten] = useState('');
    const [diachi, setDiachi] = useState('');
    const [matkhau, setMatkhau] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleRegister = async () => {
        setError('');
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ hoten, diachi, matkhau }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Đăng ký thất bại');
            } else {
                console.log('Register success:', data);
                router.push('/dangnhap');
            }
        } catch (err) {
            console.error('Register error:', err);
            setError('Lỗi kết nối đến server');
        }
    };

    return (
        <div className="flex align-items-center justify-content-center min-h-screen">
            <div className="surface-card p-4 shadow-2 border-round w-full lg:w-6">
                <div className="text-center mb-5">
                    <img src="https://cdn.1min30.com/wp-content/uploads/2018/06/pandora-symbol.jpg" alt="hyper" height={50} className="mb-3" />
                    <div className="text-900 text-3xl font-medium mb-3">Create Account</div>
                    <span className="text-600 font-medium line-height-3">Already have an account?</span>
                    <a className="font-medium no-underline ml-2 text-blue-500 cursor-pointer" href="/dangnhap">
                        Sign in
                    </a>
                </div>

                <div>
                    <label htmlFor="fullname" className="block text-900 font-medium mb-2">
                        UserName
                    </label>
                    <InputText
                        id="fullname"
                        type="text"
                        value={hoten}
                        onChange={(e) => setHoten(e.target.value)}
                        placeholder="Enter your username"
                        className="w-full mb-3"
                    />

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
                        placeholder="Create a password"
                        className="w-full mb-3"
                    />

                    {error && <div className="text-red-500 mb-3">{error}</div>}

                    <Button label="Sign Up" icon="pi pi-user-plus" className="w-full" onClick={handleRegister} />
                </div>
            </div>
        </div>
    );
};

export default DangKy;
