import { useState } from 'react';
// CHANGED: Import ContactAPI cụ thể thay vì import mặc định
import { ContactAPI } from '../lib/api.js';

export default function Contact(){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // CHANGED: Sử dụng ContactAPI.send() cho nhất quán
      await ContactAPI.send({ name, email, phone, subject, message });
      setOk(true);
      // Reset form
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (error) {
      console.error('Lỗi khi gửi liên hệ:', error);
      alert('Có lỗi xảy ra khi gửi thông tin. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  // JSX giữ nguyên, không cần thay đổi
  return (
    <div className="container">
      <div className="page-header">
        <h1>Liên Hệ Với Chúng Tôi</h1>
        <p className="muted">Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn</p>
      </div>

      <div className="contact-container">
        {/* Contact Information */}
        <div className="contact-info">
          <h2>Thông Tin Liên Hệ</h2>
          <p>Hãy liên hệ với chúng tôi theo thông tin dưới đây hoặc điền vào biểu mẫu bên cạnh.</p>
          
          <div className="contact-details">
            <div className="contact-item">
              <div className="contact-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
              </div>
              <div className="contact-text">
                <h4>Địa Chỉ</h4>
                <p>99, Nguyễn Văn Cừ , An Khánh , Ninh Kiều<br />TP. Cần Thơ, Việt Nam</p>
              </div>
            </div>
            
            <div className="contact-item">
              <div className="contact-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 6.75z" /></svg>
              </div>
              <div className="contact-text">
                <h4>Điện Thoại</h4>
                <p>+84 28 3823 4567<br />+84 90 123 4567 (Hotline)</p>
              </div>
            </div>
            
            <div className="contact-item">
              <div className="contact-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
              </div>
              <div className="contact-text">
                <h4>Email</h4>
                <p>info@x2tnperfume.com<br />support@x2tnperfume.com</p>
              </div>
            </div>
            
            <div className="contact-item">
              <div className="contact-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div className="contact-text">
                <h4>Giờ Làm Việc</h4>
                <p>Thứ 2 - Thứ 6: 8:00 - 18:00<br />Thứ 7: 8:00 - 12:00<br />Chủ nhật: Nghỉ</p>
              </div>
            </div>
          </div>

          <div className="social-links">
            <h4>Theo Dõi Chúng Tôi</h4>
            <div className="social-icons">
              <a href="#" className="social-link" aria-label="Facebook"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></a>
              <a href="#" className="social-link" aria-label="Instagram"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
              <a href="#" className="social-link" aria-label="Telegram"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg></a>
              <a href="#" className="social-link" aria-label="Tiktok"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4H12a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4z"></path><path d="M16 2v6a2 2 0 0 1-2 2H8"></path></svg></a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form">
          <h2>Gửi Tin Nhắn</h2>
          
          {!ok ? (
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Họ và Tên *</label>
                  <input id="name" type="text" required placeholder="Nhập họ và tên của bạn" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input id="email" type="email" required placeholder="Nhập địa chỉ email" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">Số Điện Thoại</label>
                  <input id="phone" type="tel" placeholder="Nhập số điện thoại" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Chủ Đề *</label>
                  <select id="subject" required value={subject} onChange={e => setSubject(e.target.value)}>
                    <option value="">Chọn chủ đề</option>
                    <option value="product">Thông tin sản phẩm</option>
                    <option value="order">Tình trạng đơn hàng</option>
                    <option value="wholesale">Đặt hàng số lượng lớn</option>
                    <option value="partnership">Hợp tác kinh doanh</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="message">Lời Nhắn *</label>
                <textarea id="message" rows="6" required placeholder="Nhập nội dung tin nhắn của bạn..." value={message} onChange={e => setMessage(e.target.value)}></textarea>
              </div>
              
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Đang gửi...' : 'Gửi Tin Nhắn'}
              </button>
            </form>
          ) : (
            <div className="success-message">
              <div className="success-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3>Cảm Ơn Bạn!</h3>
              <p>Chúng tôi đã nhận được tin nhắn của bạn và sẽ phản hồi trong thời gian sớm nhất.</p>
              <button className="btn btn-outline" onClick={() => setOk(false)}>
                Gửi Tin Nhắn Mới
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Map Section */}
      <div className="map-section">
        <h2>Địa Điểm Của Chúng Tôi</h2>
        <div className="map-container">
          <div className="map-placeholder">
            <div className="map-content">
              <h4>X2TNPerfume</h4>
              <p>99 Đường Nguyễn Văn Cừ , An Khánh , Ninh Kiều , TP Cần Thơ</p>
              <div className="map-actions">
                <button className="btn btn-sm">Chỉ Đường</button>
                <button className="btn btn-sm btn-outline">Xem Phóng To</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Styles */}
      <style jsx>{`
        .page-header { text-align: center; margin-bottom: 60px; padding: 40px 0 20px; }
        .page-header h1 { font-size: 2.8rem; margin-bottom: 16px; background: linear-gradient(135deg, #f2f2f3 0%, #a8927a 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .page-header .muted { font-size: 1.2rem; max-width: 600px; margin: 0 auto; color: #9CA3AF; }
        .contact-container { display: grid; grid-template-columns: 1fr; gap: 60px; margin-bottom: 80px; }
        .contact-info h2, .contact-form h2 { font-size: 2rem; margin-bottom: 24px; color: #f2f2f3; }
        .contact-info > p { color: #D1D5DB; margin-bottom: 40px; line-height: 1.6; }
        .contact-details { margin-bottom: 40px; }
        .contact-item { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 32px; }
        .contact-icon { width: 50px; height: 50px; background: linear-gradient(145deg, #1a1b28, #10121d); border: 1px solid rgba(255,255,255,.08); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .contact-icon svg { width: 24px; height: 24px; color: #a8927a; }
        .contact-text h4 { margin: 0 0 8px 0; color: #f2f2f3; font-size: 1.1rem; }
        .contact-text p { margin: 0; color: #9CA3AF; line-height: 1.5; }
        .social-links h4 { margin-bottom: 16px; color: #f2f2f3; }
        .social-icons { display: flex; gap: 12px; }
        .social-link { display: flex; align-items: center; justify-content: center; width: 45px; height: 45px; background: linear-gradient(145deg, #1a1b28, #10121d); border: 1px solid rgba(255,255,255,.08); border-radius: 10px; transition: all 0.3s ease; }
        .social-link svg { width: 20px; height: 20px; color: #D1D5DB; transition: all 0.3s ease; }
        .social-link:hover { background: #1F2937; border-color: #a8927a; }
        .social-link:hover svg { color: #a8927a; }
        .form-row { display: grid; grid-template-columns: 1fr; gap: 20px; margin-bottom: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; color: #E5E7EB; font-weight: 500; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 14px 16px; border-radius: 10px; background: #0f111a; border: 1px solid #374151; color: #f2f2f3; font-size: 1rem; transition: all 0.3s ease; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #a8927a; box-shadow: 0 0 0 3px rgba(168, 146, 122, 0.2); }
        .form-group textarea { resize: vertical; min-height: 120px; }
        .btn { padding: 14px 28px; font-size: 1rem; font-weight: 600; border-radius: 8px; border: 1px solid transparent; cursor: pointer; transition: all 0.3s ease; }
        .btn-primary { background: #a8927a; color: #0b0b0c; }
        .btn-primary:hover:not(:disabled) { background: #bda58a; transform: translateY(-2px); }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .btn-sm { padding: 10px 16px; font-size: 0.9rem; }
        .btn-outline { background: transparent; color: #a8927a; border-color: #a8927a; }
        .btn-outline:hover { background: rgba(168, 146, 122, 0.1); }
        .success-message { text-align: center; padding: 40px 20px; background: linear-gradient(145deg, #1a1b28, #10121d); border: 1px solid rgba(74, 222, 128, 0.2); border-radius: 16px; }
        .success-icon svg { width: 64px; height: 64px; color: #4ade80; margin: 0 auto 20px; }
        .success-message h3 { margin: 0 0 16px 0; color: #f2f2f3; font-size: 1.8rem; }
        .success-message p { color: #D1D5DB; margin-bottom: 24px; line-height: 1.6; }
        .map-section { margin-bottom: 60px; }
        .map-section h2 { text-align: center; font-size: 2.2rem; margin-bottom: 40px; color: #f2f2f3; }
        .map-container { border-radius: 16px; overflow: hidden; height: 400px; position: relative; }
        .map-placeholder { width: 100%; height: 100%; background: linear-gradient(145deg, #1a1b28, #10121d); display: flex; align-items: center; justify-content: center; border: 1px solid #374151; border-radius: 16px; }
        .map-content { text-align: center; padding: 20px; }
        .map-content h4 { margin: 0 0 12px 0; color: #f2f2f3; font-size: 1.5rem; }
        .map-content p { margin: 0 0 24px 0; color: #9CA3AF; }
        .map-actions { display: flex; gap: 12px; justify-content: center; }
        @media (min-width: 968px) {
          .contact-container { grid-template-columns: 1fr 1.2fr; }
          .form-row { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 767px) {
          .page-header h1 { font-size: 2.2rem; }
          .contact-item { flex-direction: column; text-align: center; align-items: center; }
          .map-actions { flex-direction: column; }
        }
      `}</style>
    </div>
  )
}