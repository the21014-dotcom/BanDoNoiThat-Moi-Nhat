'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message);
      } else {
        setMessage('Đăng ký thành công!');
        setTimeout(() => router.push('/dangnhapkhachhang'), 1500);
      }
    } catch (err) {
      setMessage('Lỗi server');
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <form onSubmit={handleSubmit} className="card">
        <h2>Đăng ký</h2>

        <input
          type="text"
          name="fullName"
          placeholder="Họ tên"
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
        />

        <input
          type="text"
          name="phone"
          placeholder="Số điện thoại"
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Mật khẩu"
          onChange={handleChange}
        />

        <button disabled={loading}>
          {loading ? 'Đang xử lý...' : 'Đăng ký'}
        </button>

        {message && <p className="message">{message}</p>}

        <p className="login-text">
          Đã có tài khoản?{' '}
          <span onClick={() => router.push('/dangnhapkhachhang')}>
            Đăng nhập
          </span>
        </p>
      </form>

      <style jsx>{`
  .container {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;

    /* nền ảnh nội thất */
    background: url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c') center/cover no-repeat;
    position: relative;
  }

  /* overlay tối */
  .container::before {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(60, 50, 40, 0.55);
  }

  .card {
    position: relative;
    z-index: 2;

    width: 400px;
    padding: 35px;
    border-radius: 20px;

    background: rgba(255, 250, 245, 0.95);
    backdrop-filter: blur(8px);

    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);

    display: flex;
    flex-direction: column;
    gap: 14px;

    animation: fadeIn 0.5s ease;
  }

  h2 {
    text-align: center;
    color: #5c4b3b;
    margin-bottom: 10px;
    font-size: 24px;
  }

  input {
    padding: 12px;
    border-radius: 12px;
    border: 1px solid #e6ddd4;
    outline: none;
    transition: 0.25s;
    font-size: 14px;
    background: #fffaf5;
  }

  input:focus {
    border-color: #c8b6a6;
    box-shadow: 0 0 0 2px rgba(200, 182, 166, 0.3);
  }

  input:hover {
    border-color: #d6c4b4;
  }

  button {
    margin-top: 10px;
    padding: 12px;
    border: none;
    border-radius: 12px;

    background: #c8b6a6;
    color: white;

    font-weight: 600;
    cursor: pointer;
    transition: 0.3s;
  }

  button:hover {
    background: #b08968;
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(176, 137, 104, 0.4);
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .message {
    text-align: center;
    font-size: 13px;
    color: #b91c1c;
  }

  .login-text {
    text-align: center;
    font-size: 13px;
    margin-top: 10px;
    color: #6b5e53;
  }

  .login-text span {
    color: #b08968;
    cursor: pointer;
    font-weight: 500;
  }

  .login-text span:hover {
    text-decoration: underline;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(15px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`}</style>
    </div>
  );
}