import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function ThankYou() {
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    // Xóa giỏ hàng sau khi đã đặt hàng thành công
    // Dòng này nên được đặt ở logic xử lý đơn hàng, nhưng để ở đây để đảm bảo giỏ hàng trống
    localStorage.removeItem('cart');
    
    // Tạo một mã đơn hàng giả lập để hiển thị
    const newOrderId = Math.floor(Math.random() * 90000) + 10000;
    setOrderId(newOrderId);
  }, []);

  return (
    <div className="container">
      <div className="thank-you-wrapper">
        <div className="thank-you-card">
          <div className="success-icon">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1>Đặt Hàng Thành Công!</h1>
          <p className="subtitle">
            Cảm ơn bạn đã tin tưởng và mua sắm tại X2TN Perfume.
          </p>
          
          {orderId && (
            <div className="order-info">
              Mã đơn hàng của bạn là: <strong>#{orderId}</strong>
            </div>
          )}

          <p className="next-steps">
            Một email xác nhận với chi tiết đơn hàng đã được gửi đến hộp thư của bạn.
            Chúng tôi sẽ liên hệ để xác nhận giao hàng trong thời gian sớm nhất.
          </p>

          <div className="cta-buttons">
            <Link to="/products" className="btn btn-primary">Tiếp Tục Mua Sắm</Link>
            <Link to="/" className="btn btn-outline">Về Trang Chủ</Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .container {
          min-height: 80vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 24px;
        }

        .thank-you-wrapper {
          max-width: 600px;
          width: 100%;
        }

        .thank-you-card {
          background: #1a1b28;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 48px;
          text-align: center;
          animation: fadeIn 0.5s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .success-icon {
          color: #10B981; /* Màu xanh lá cây thành công */
          margin-bottom: 24px;
        }

        .success-icon svg {
          width: 80px;
          height: 80px;
          margin: 0 auto;
        }

        h1 {
          font-size: 2.5rem;
          color: #f2f2f3;
          margin-bottom: 16px;
        }

        .subtitle {
          font-size: 1.1rem;
          color: #9CA3AF;
          margin-bottom: 32px;
        }
        
        .order-info {
            background: rgba(168, 146, 122, 0.1);
            border: 1px solid rgba(168, 146, 122, 0.2);
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 24px;
            font-size: 1rem;
            color: #E5E7EB;
        }

        .order-info strong {
            color: #a8927a;
            font-weight: 700;
        }

        .next-steps {
          font-size: 1rem;
          color: #9CA3AF;
          line-height: 1.6;
          margin-bottom: 40px;
        }

        .cta-buttons {
          display: flex;
          justify-content: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .btn {
          padding: 12px 28px;
          font-size: 1rem;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
          text-decoration: none;
          display: inline-block;
          border: 1px solid transparent;
          transition: all 0.3s ease;
        }

        .btn-primary {
          background: #a8927a;
          color: #0b0b0c;
          border-color: #a8927a;
        }

        .btn-primary:hover {
          background: #bda58a;
          border-color: #bda58a;
          transform: translateY(-3px);
          box-shadow: 0 4px 15px rgba(168, 146, 122, 0.3);
        }

        .btn-outline {
          background: transparent;
          color: #a8927a;
          border-color: #a8927a;
        }

        .btn-outline:hover {
          background: rgba(168, 146, 122, 0.1);
          color: #bda58a;
        }
      `}</style>
    </div>
  );
}