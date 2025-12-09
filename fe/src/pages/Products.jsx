import { useEffect, useMemo, useState } from 'react';
// CHANGED: Import API client đã tạo
import { ProductsAPI } from '../lib/api'; 

// --- Constants & Helpers ---
const PAGE_SIZE = 12;

const genderOptions = ['Nam', 'Nữ', 'Unisex'];
const categoryOptions = ['Mùi Trầm Ấm', 'Mùi Nhẹ Nhàng', 'Mùi Tươi Mát', 'Mùi Cổ Điển', 'Mùi Quý Phái', 'Mùi Điệu Đà', 'Mùi Nam Tính', "Mùi Lãng Mạn"];

const normalizeGender = (gender) => {
  if (!gender) return 'Unisex';
  const g = String(gender).toLowerCase();
  if (g.includes('nam') || g === 'male' || g === 'men') return 'Nam';
  if (g.includes('nữ') || g.includes('nu') || g === 'female' || g === 'women') return 'Nữ';
  return 'Unisex';
};

const formatPrice = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v||0));

export default function Products(){
  // --- STATE MANAGEMENT ---
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  
  // Filtering & Sorting State
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [gender, setGender] = useState('All');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  
  // Pagination State
  const [page, setPage] = useState(1);

  // --- FUNCTIONS ---
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const load = (withDelay = true) => {
    setLoading(true);
    const doLoad = async () => {
      try {
        // CHANGED: Gọi API thật để lấy danh sách sản phẩm
        const stored = await ProductsAPI.list();
        const normalized = stored.map(p => ({
          id: p.id,
          name: p.name || '',
          brand: p.brand || '',
          price: Number(p.price || 0),
          image: p.image_url || 'https://images.unsplash.com/photo-1595425970377-2f8ded7c7b19?q=80&w=500&auto=format&fit=crop',
          category: p.category || 'Nước hoa',
          gender: normalizeGender(p.gender),
          description: p.description || '',
          stock: Number(Number.isFinite(p.stock) ? p.stock : 0),
          isFeatured: !!p.is_featured,
        }));
        setItems(normalized);
      } catch (error) {
        showNotification('Lỗi khi tải danh sách sản phẩm', 'error');
      } finally {
        setLoading(false);
      }
    };
    if (withDelay) setTimeout(doLoad, 400); else doLoad();
  };
  
  // ADDED: Tự động tải sản phẩm khi component được mount
  useEffect(() => {
    load(false);
  }, []);

  // REWRITTEN: Sửa lại hoàn toàn logic "Thêm vào giỏ hàng"
  const addToCart = (product) => {
    if (product.stock <= 0) {
      showNotification('Sản phẩm đã hết hàng', 'error');
      return;
    }

    // Chỉ xử lý logic trên localStorage
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItemIndex = cart.findIndex(item => item.id === product.id);

    if (existingItemIndex > -1) {
      cart[existingItemIndex].qty += 1;
    } else {
      cart.push({ 
        id: product.id, 
        name: product.name, 
        price: product.price, 
        image: product.image, 
        brand: product.brand, 
        qty: 1 
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated')); // Bắn sự kiện để Header cập nhật
    showNotification(`Đã thêm "${product.name}" vào giỏ hàng`);
  };

  const resetFilters = () => {
    setQ(''); 
    setCategory('All'); 
    setGender('All'); 
    setSortKey('name'); 
    setSortDir('asc'); 
    setPage(1);
  };

  // --- MEMOIZED CALCULATIONS ---
  const filtered = useMemo(() => {
    let list = items.slice();
    if (q) {
      const key = q.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(key) ||
        (p.brand && p.brand.toLowerCase().includes(key)) ||
        (p.description && p.description.toLowerCase().includes(key))
      );
    }
    if (category !== 'All') list = list.filter(p => p.category === category);
    if (gender !== 'All') list = list.filter(p => p.gender === gender);

    const getVal = (p) => {
      switch (sortKey) {
        case 'price': return p.price;
        case 'stock': return p.stock;
        case 'newest': return p.id;
        default: return p.name?.toLowerCase();
      }
    };

    list.sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [items, q, category, gender, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = useMemo(() => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filtered, page]);

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  // --- RENDER ---
  return (
    <div className="container">
      {/* === NOTIFICATION UPGRADED START === */}
      {notification.show && (
        <div className={`notification toast-${notification.type} ${notification.show ? 'show' : ''}`}>
          <div className="toast-content">
            <div className="toast-icon">
              {notification.type === 'success' ? (
                <svg viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/></svg>
              )}
            </div>
            <div className="toast-text">
              <h4 className="toast-title">{notification.type === 'success' ? 'Thành công' : 'Có lỗi xảy ra'}</h4>
              <p className="toast-message">{notification.message}</p>
            </div>
            <button className="toast-close" onClick={() => setNotification({ ...notification, show: false })} aria-label="Đóng">
              <svg viewBox="0 0 24 24" fill="none"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59l1.41 1.41L12 13.41l5.59 5.59L19 17.59 13.41 12 19 6.41z" fill="currentColor"/></svg>
            </button>
          </div>
          <div className="toast-progress"></div>
        </div>
      )}
      {/* === NOTIFICATION UPGRADED END === */}


      <div className="page-header">
        <h1>Bộ Sưu Tập Nước Hoa</h1>
        <p className="muted">Khám phá những mùi hương độc đáo và tinh tế</p>
      </div>

      <div className="products-container">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="filter-group" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h3>Bộ Lọc</h3>
            <button className="btn btn-outline btn-sm" onClick={resetFilters}>Xoá bộ lọc</button>
          </div>
          <div className="filter-group">
            <h4>Tìm kiếm</h4>
            <div className="search-box">
              <input placeholder="Tìm theo tên, hãng..." value={q} onChange={e=> setQ(e.target.value)} />
              <span className="search-icon">🔍</span>
            </div>
          </div>
          <div className="filter-group">
            <h4>Danh mục</h4>
            <div className="filter-options">
              {['All', ...categoryOptions].map(cat => (
                <label key={cat} className="filter-option">
                  <input type="radio" name="category" value={cat} checked={category === cat} onChange={e=> { setCategory(e.target.value); setPage(1); }} />
                  <span className="filter-option-label">{cat === 'All' ? 'Tất cả danh mục' : cat}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>Giới tính</h4>
            <div className="filter-options">
              {['All', ...genderOptions].map(g => (
                <label key={g} className="filter-option">
                  <input type="radio" name="gender" value={g} checked={gender === g} onChange={e=> { setGender(e.target.value); setPage(1); }} />
                  <span className="filter-option-label">{g === 'All' ? 'Mọi giới tính' : (g === 'Nam' ? '♂ Nam' : g === 'Nữ' ? '♀ Nữ' : '⚲ Unisex')}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>Sắp xếp</h4>
            <div className="sort-row">
              <select value={sortKey} onChange={e=> setSortKey(e.target.value)} className="filter-select">
                <option value="name">Tên (A→Z)</option>
                <option value="price">Giá</option>
                <option value="stock">Tồn kho</option>
                <option value="newest">Mới nhất</option>
              </select>
              <select value={sortDir} onChange={e=> setSortDir(e.target.value)} className="filter-select">
                <option value="asc">Tăng dần</option>
                <option value="desc">Giảm dần</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Main Product Grid */}
        <main className="products-main">
          <div className="products-header">
            <div className="results-info">
              <h2>Sản phẩm ({filtered.length})</h2>
              <p className="muted">Hiển thị kết quả phù hợp</p>
            </div>
          </div>

          {loading ? (
            <div className="loading-section"><div className="loading-spinner"></div><p>Đang tải sản phẩm...</p></div>
          ) : filtered.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">😢</div>
              <h3>Không tìm thấy sản phẩm nào</h3>
              <p>Vui lòng điều chỉnh bộ lọc hoặc từ khoá tìm kiếm của bạn.</p>
              <button className="btn btn-primary" onClick={resetFilters}>Xoá bộ lọc</button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {pageItems.map(p => (
                  <div key={p.id} className={`product-card ${p.isFeatured ? 'featured' : ''}`}>
                    <div className="product-image">
                      {p.isFeatured && <div className="featured-pill">🔥 Hot</div>}
                      {p.stock <= 0 && <div className="out-stock">Hết hàng</div>}
                      <img src={p.image} alt={p.name} loading="lazy" />
                      <div className="product-overlay">
                        <button className="btn-add-cart" onClick={() => addToCart(p)} disabled={p.stock <= 0}>
                          {p.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                        </button>
                      </div>
                      <div className="product-gender-badge">{p.gender === 'Nam' ? '♂' : p.gender === 'Nữ' ? '♀' : '⚲'}</div>
                    </div>
                    <div className="product-info">
                      <div className="product-meta">
                        <span className="product-category">{p.category}</span>
                        <span className={`product-gender-tag ${p.gender.toLowerCase()}`}>{p.gender}</span>
                      </div>
                      <h3 className="product-name">{p.name}</h3>
                      <p className="product-brand">{p.brand || '-'}</p>
                      <p className="product-description">{p.description}</p>
                      <div className="product-footer">
                        <div className="product-price">{formatPrice(p.price)}</div>
                        <button className="btn-add-to-cart" onClick={() => addToCart(p)} disabled={p.stock <= 0} aria-label={`Thêm ${p.name} vào giỏ hàng`}>+</button>
                      </div>
                      <div className="stock-row">Tồn kho: <b>{p.stock}</b></div>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="pagination">
                  <button className="btn-ghost" disabled={page===1} onClick={()=> setPage(p => Math.max(1, p-1))}>Trước</button>
                  <span>Trang {page}/{totalPages}</span>
                  <button className="btn-ghost" disabled={page===totalPages} onClick={()=> setPage(p => Math.min(totalPages, p+1))}>Sau</button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      
      {/* Styles */}
      <style jsx>{`
        .container { max-width: 1400px; margin: 0 auto; padding: 0 20px; position: relative; }
        
        /* === NOTIFICATION STYLES UPGRADED START === */
        .notification {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 10000;
          width: 380px;
          max-width: calc(100% - 48px);
          
          background: rgba(26, 27, 40, 0.8);
          backdrop-filter: blur(10px) saturate(1.5);
          -webkit-backdrop-filter: blur(10px) saturate(1.5);

          border-radius: 14px;
          color: #f2f2f3;
          font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;

          /* Border Gradient */
          border: 1px solid transparent;
          background-clip: padding-box;
          border-image-source: linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05));
          
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          
          transform: translateY(-20px) scale(0.95);
          opacity: 0;
          visibility: hidden;
          transition: transform 0.4s cubic-bezier(.16,1,.3,1), opacity 0.4s, visibility 0.4s;
        }
        .notification.show {
          transform: translateY(0) scale(1);
          opacity: 1;
          visibility: visible;
        }

        .toast-content { display: flex; align-items: flex-start; padding: 18px 20px; }
        
        .toast-icon {
          flex-shrink: 0;
          margin-right: 16px;
          width: 24px;
          height: 24px;
          margin-top: 2px;
        }
        .toast-icon svg { width: 100%; height: 100%; }
        .toast-success .toast-icon { color: #50fa7b; animation: bounceIn .5s ease; }
        .toast-error .toast-icon { color: #ff5555; animation: shake .5s ease; }
        
        .toast-text { flex-grow: 1; }
        .toast-title { margin: 0 0 4px; font-size: 1rem; font-weight: 600; }
        .toast-message { margin: 0; font-size: 0.9rem; line-height: 1.5; color: rgba(242,242,243,0.7); }
        
        .toast-close {
          flex-shrink: 0;
          margin-left: 16px;
          background: none;
          border: none;
          color: rgba(242,242,243,0.5);
          cursor: pointer;
          padding: 4px;
          border-radius: 6px;
          transition: background .2s, color .2s;
        }
        .toast-close:hover {
          background: rgba(255,255,255,0.1);
          color: #fff;
        }
        .toast-close svg { width: 18px; height: 18px; }
        
        .toast-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, #a8927a, #c1ac95);
          animation: progress 3s linear forwards;
        }
        .toast-error .toast-progress { background: linear-gradient(90deg, #ff5555, #ff8a8a); }

        @keyframes progress { from { width: 100% } to { width: 0% } }
        @keyframes bounceIn {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        /* === NOTIFICATION STYLES UPGRADED END === */


        .page-header { text-align:center; margin-bottom: 32px; padding: 40px 0 20px; }
        .page-header h1 { font-size: 2.4rem; margin-bottom: 10px; background: linear-gradient(135deg, #f2f2f3 0%, #a8927a 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .page-header .muted { color: rgba(242,242,243,.7); }
        .products-container { display:grid; grid-template-columns: 300px 1fr; gap: 32px; align-items:start; }
        .filters-sidebar { position: sticky; top: 100px; background: linear-gradient(145deg,#1a1b28,#10121d); border:1px solid rgba(255,255,255,.08); border-radius:16px; padding:24px; height:fit-content; max-height:calc(100vh - 120px); overflow:auto; }
        .filter-group { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,.08); }
        .filter-group:last-child { border-bottom:none; margin-bottom:0; padding-bottom:0; }
        .search-box { position:relative; }
        .search-box input { width:100%; padding:12px 16px 12px 40px; border-radius:10px; background:#0f111a; border:1px solid rgba(255,255,255,.12); color:#f2f2f3; font-size:1rem; }
        .search-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); opacity:.7; }
        .filter-options { display:flex; flex-direction:column; gap:12px; }
        .filter-option { display:flex; align-items:center; gap:12px; cursor:pointer; padding:8px 0; transition:.2s; }
        .filter-option:hover { background:rgba(255,255,255,.05); border-radius:8px; padding:8px 12px; }
        .filter-option input { width:auto; margin:0; accent-color: #a8927a; }
        .filter-option-label { color: rgba(242,242,243,.9); font-size:.95rem; }
        .filter-select { width:100%; padding:12px 16px; background:#0f111a; border:1px solid rgba(255,255,255,.12); border-radius:10px; color:#f2f2f3; font-size:1rem; }
        .sort-row { display:flex; gap:8px; }
        .products-main { flex:1; }
        .products-header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px; padding:16px 20px; background: linear-gradient(145deg,#1a1b28,#10121d); border:1px solid rgba(255,255,255,.08); border-radius:16px; }
        .results-info h2 { margin:0 0 6px 0; color:#f2f2f3; font-size:1.2rem; }
        .products-grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 22px; }
        .product-card { background: linear-gradient(145deg,#1a1b28,#10121d); border:1px solid rgba(255,255,255,.08); border-radius:16px; overflow:hidden; transition:.3s; position:relative; }
        .product-card:hover { transform: translateY(-4px); box-shadow: 0 10px 30px rgba(0,0,0,.3); border-color: rgba(168,146,122,.3); }
        .product-card.featured { box-shadow: 0 0 0 1px rgba(168,146,122,.35) inset, 0 20px 60px rgba(168,146,122,.18); }
        .product-image { position:relative; height: 250px; overflow:hidden; }
        .product-image img { width:100%; height:100%; object-fit:cover; transition: transform .3s ease; }
        .product-card:hover .product-image img { transform: scale(1.05); }
        .featured-pill { position:absolute; top:12px; left:12px; background:#a8927a; color:#0b0b0c; font-weight:800; padding:6px 10px; border-radius:10px; z-index:2; }
        .out-stock { position:absolute; top:12px; right:12px; background: rgba(239,68,68,.9); color:#fff; font-weight:800; padding:6px 10px; border-radius:10px; z-index:2; }
        .product-gender-badge { position:absolute; bottom:12px; left:12px; background: rgba(0,0,0,.6); color:#fff; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:16px; z-index:2; }
        .product-overlay { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.6); opacity:0; transition:.3s; z-index:1; }
        .product-card:hover .product-overlay { opacity: 1; }
        .btn-add-cart { padding:12px 24px; background:#a8927a; color:#0b0b0c; border:none; border-radius:8px; font-weight:700; cursor:pointer; transition:.2s; }
        .btn-add-cart:disabled { opacity:.6; cursor:not-allowed; }
        .btn-add-cart:hover:not(:disabled) { background:#bda58a; transform: translateY(-2px); }
        .product-info { padding:20px; }
        .product-meta { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; gap:8px; }
        .product-category { font-size:.7rem; color:#a8927a; font-weight:500; text-transform:uppercase; letter-spacing:.5px; opacity:.9; }
        .product-gender-tag { font-size:.7rem; font-weight:700; padding:4px 8px; border-radius:12px; text-transform:uppercase; letter-spacing:.3px; }
        .product-gender-tag.nam { background: rgba(66,133,244,.2); color:#4285f4; border:1px solid rgba(66,133,244,.3); }
        .product-gender-tag.nữ { background: rgba(234,67,53,.2); color:#ea4335; border:1px solid rgba(234,67,53,.3); }
        .product-gender-tag.unisex { background: rgba(52,168,83,.2); color:#34a853; border:1px solid rgba(52,168,83,.3); }
        .product-name { margin:0 0 6px 0; color:#f2f2f3; font-size:1.15rem; font-weight:700; }
        .product-brand { margin:0 0 10px 0; color: rgba(242,242,243,.7); font-size:.9rem; font-weight:500; }
        .product-description { color: rgba(242,242,243,.8); font-size:.92rem; line-height:1.5; min-height: 44px; }
        .product-footer { display:flex; align-items:center; justify-content:space-between; margin-top: 10px; }
        .product-price { color:#a8927a; font-weight:800; letter-spacing:.3px; }
        .btn-add-to-cart { border:none; border-radius:10px; padding:10px 14px; background: rgba(168,146,122,.15); color:#a8927a; font-weight:900; cursor:pointer; border:1px solid rgba(168,146,122,.35); }
        .btn-add-to-cart:hover:not(:disabled) { background: rgba(168,146,122,.25) }
        .btn-add-to-cart:disabled { opacity:.5; cursor: not-allowed; }
        .stock-row { margin-top: 10px; color: rgba(242,242,243,.85); font-size: 0.85rem; }
        .loading-section { text-align:center; padding:48px; color: rgba(242,242,243,.7); }
        .loading-spinner { width:36px; height:36px; border:3px solid rgba(255,255,255,.12); border-top-color:#a8927a; border-radius:50%; margin:0 auto 12px; animation: spin .9s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg) } }
        .no-results { text-align:center; padding:48px; color: rgba(242,242,243,.7); border:2px dashed rgba(255,255,255,.08); border-radius:12px; margin-top: 16px; }
        .no-results-icon { font-size: 36px; margin-bottom: 10px; }
        .pagination { display:flex; justify-content:center; align-items:center; gap:12px; margin-top:24px; color: rgba(242,242,243,.7); }
        .btn-ghost { background: rgba(255,255,255,.06); color: #f2f2f3; border: 1px solid rgba(255,255,255,.12); padding: 10px 14px; border-radius: 10px; cursor: pointer; }
        .btn-primary { background: #a8927a; color: #0b0b0c; border:none; border-radius: 10px; padding: 12px 16px; font-weight:700; }
        .btn.btn-outline.btn-sm { padding:8px 10px; border:1px solid rgba(255,255,255,.2); border-radius:8px; background: transparent; color:#f2f2f3; font-weight:600; }
        @media (max-width: 980px){ .products-container { grid-template-columns: 1fr } .filters-sidebar { position: static; max-height: none } }
      `}</style>
    </div>
  )
}