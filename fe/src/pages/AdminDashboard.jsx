import { useState, useEffect, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { ProductsAPI } from '../lib/api';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const AdminDashboard = () => {
  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ 
    name: '', 
    brand: '', 
    price: '', 
    image_url: '', 
    category: 'Nước hoa',
    gender: 'Unisex', 
    description: '', 
    stock: 0, 
    is_featured: false,
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [errors, setErrors] = useState({});
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, onConfirm: () => {}, title: '', message: '' });

  // Filtering & Sorting State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterGender, setFilterGender] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'descending' });
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const PRODUCTS_PER_PAGE = 10;

  // --- CONSTANTS & HELPERS ---
  const genderOptions = ['Nam', 'Nữ', 'Unisex'];
  const categoryOptions = ['Mùi Trầm Ấm', 'Mùi Nhẹ Nhàng', 'Mùi Tươi Mát', 'Mùi Cổ Điển', 'Mùi Quý Phái', 'Mùi Điệu Đà' ,'Mùi Nam Tính', 'Mùi Lãng Mạn'];


  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const normalizeGender = (gender) => {
    if (!gender) return 'Unisex';
    const lowerGender = gender.toLowerCase();
    if (lowerGender.includes('nam') || lowerGender === 'male' || lowerGender === 'men') return 'Nam';
    if (lowerGender.includes('nữ') || lowerGender.includes('nu') || lowerGender === 'female' || lowerGender === 'women') return 'Nữ';
    return 'Unisex';
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  // --- DATA FETCHING ---
  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await ProductsAPI.list();
      const normalizedProducts = data.map(p => ({
        ...p,
        gender: normalizeGender(p.gender),
      }));
      setProducts(normalizedProducts);
    } catch (err) {
      showNotification('Không thể tải sản phẩm từ server', 'error');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // --- FORM HANDLING ---
  const resetForm = () => {
    setForm({ 
      name: '', brand: '', price: '', image_url: '', category: 'Nước hoa', gender: 'Unisex', description: '',
      stock: 0, is_featured: false 
    });
    setEditingId(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Tên sản phẩm không được để trống.';
    if (form.price === '' || form.price === null) newErrors.price = 'Giá sản phẩm không được để trống.';
    else if (isNaN(form.price) || Number(form.price) < 0) newErrors.price = 'Giá sản phẩm phải là một số không âm.';
    if (form.stock === '' || form.stock === null) newErrors.stock = 'Số lượng không được để trống.';
    else if (isNaN(form.stock) || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) newErrors.stock = 'Số lượng phải là số nguyên không âm.';
    if (form.image_url && !/^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp|svg))$/.test(form.image_url)) newErrors.image_url = 'URL hình ảnh không hợp lệ.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showNotification('Vui lòng kiểm tra lại thông tin nhập liệu', 'error');
      return;
    }
    
    const payload = {
      name: form.name,
      brand: form.brand || "",
      price: Number(form.price),
      image_url: form.image_url || "",
      category: form.category || 'Nước hoa',
      gender: form.gender || 'Unisex',
      description: form.description || "",
      stock: Number(form.stock),
      is_featured: !!form.is_featured
    };

    setLoading(true);
    try {
      if (editingId) {
        await ProductsAPI.update(editingId, payload);
        showNotification('Cập nhật sản phẩm thành công!');
      } else {
        await ProductsAPI.create(payload);
        showNotification('Thêm sản phẩm thành công!');
      }
      resetForm();
      await loadProducts();
    } catch (err) {
      showNotification(err.message || 'Có lỗi khi lưu sản phẩm', 'error');
    } finally {
      setLoading(false);
    }
  };


  // --- CRUD & ACTIONS ---
  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '', 
      brand: product.brand || '', 
      price: product.price || '', 
      image_url: product.image_url || '', 
      category: product.category || 'Nước hoa',
      gender: product.gender || 'Unisex', 
      description: product.description || '',
      stock: product.stock !== undefined ? product.stock : 0,
      is_featured: product.is_featured || false
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeProduct = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận xoá sản phẩm',
      message: 'Bạn có chắc chắn muốn xoá sản phẩm này không? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        setLoading(true);
        try {
          await ProductsAPI.remove(id);
          showNotification('Xoá sản phẩm thành công!');
          await loadProducts();
          if (editingId === id) resetForm();
        } catch {
          showNotification('Lỗi khi xoá sản phẩm', 'error');
        }
        setLoading(false);
        setConfirmModal({ isOpen: false, onConfirm: () => {} });
      }
    });
  };

  const removeSelectedProducts = () => {
    if (selectedIds.size === 0) {
      showNotification('Vui lòng chọn ít nhất một sản phẩm để xoá.', 'error');
      return;
    }
    setConfirmModal({
      isOpen: true,
      title: `Xác nhận xoá ${selectedIds.size} sản phẩm`,
      message: 'Bạn có chắc chắn muốn xoá các sản phẩm đã chọn không? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        setLoading(true);
        try {
          await Promise.all([...selectedIds].map(id => ProductsAPI.remove(id)));
          showNotification(`Đã xoá ${selectedIds.size} sản phẩm thành công!`);
          await loadProducts();
          setSelectedIds(new Set());
        } catch {
          showNotification('Lỗi khi xoá sản phẩm', 'error');
        }
        setLoading(false);
        setConfirmModal({ isOpen: false, onConfirm: () => {} });
      }
    });
  };

  // --- FILTERING, SORTING, PAGINATION ---
  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter(p => 
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.brand && p.brand.toLowerCase().includes(searchTerm.toLowerCase()))) &&
      (filterCategory === 'All' || p.category === filterCategory) &&
      (filterGender === 'All' || p.gender === filterGender)
    );
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [products, searchTerm, filterCategory, filterGender, sortConfig]);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredAndSortedProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [filteredAndSortedProducts, currentPage, PRODUCTS_PER_PAGE]);

  const totalPages = Math.ceil(filteredAndSortedProducts.length / PRODUCTS_PER_PAGE);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') direction = 'descending';
    setSortConfig({ key, direction });
  };

  const resetFilters = () => {
    setSearchTerm(''); 
    setFilterCategory('All'); 
    setFilterGender('All');
    setSortConfig({ key: 'id', direction: 'descending' });
    setCurrentPage(1);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(new Set(paginatedProducts.map(p => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id) => {
    const newSelectedIds = new Set(selectedIds);
    if (newSelectedIds.has(id)) {
      newSelectedIds.delete(id);
    } else {
      newSelectedIds.add(id);
    }
    setSelectedIds(newSelectedIds);
  };
  
  const isAllSelected = selectedIds.size > 0 && paginatedProducts.length > 0 && paginatedProducts.every(p => selectedIds.has(p.id));

  // --- STATISTICS & CHART CONFIG ---
  const stats = useMemo(() => ({
    totalProducts: products.length,
    totalValue: products.reduce((sum, p) => sum + (p.price || 0) * (p.stock || 0), 0),
    uniqueBrands: new Set(products.map(p => p.brand).filter(Boolean)).size,
    uniqueCategories: new Set(products.map(p => p.category)).size,
    categoryDistribution: categoryOptions.map(cat => ({
      name: cat,
      count: products.filter(p => p.category === cat).length
    })).filter(c => c.count > 0)
  }), [products, categoryOptions]);

  const chartData = {
    labels: stats.categoryDistribution.map(c => c.name),
    datasets: [{
      data: stats.categoryDistribution.map(c => c.count),
      backgroundColor: ['#c7b08e', '#ae9877', '#8a7a5f', '#665c47', '#4f4738', '#383229'],
      borderColor: '#11131a',
      borderWidth: 2,
    }],
  };
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { color: '#f2f2f3', boxWidth: 15, padding: 15, font: { size: 13 } } }
    },
  };

  // --- RENDER ---
  return (
    <div className="container">
      {/* Notification */}
      {notification.show && (
        <div className={`notification notification-${notification.type}`}>
          <div className="notification-content">
            <div className="notification-icon-wrapper">
              {notification.type === 'success' ? (
                <svg className="notification-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" fill="currentColor"/></svg>
              ) : (
                <svg className="notification-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/></svg>
              )}
            </div>
            <div className="notification-text">
              <h4 className="notification-title">{notification.type === 'success' ? 'Thành công' : 'Có lỗi xảy ra'}</h4>
              <p className="notification-message">{notification.message}</p>
            </div>
            <button className="notification-close" onClick={() => setNotification({ show: false, message: '', type: '' })} aria-label="Đóng thông báo"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/></svg></button>
          </div>
          <div className="notification-progress"></div>
        </div>
      )}
      
      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmModal({isOpen: false})}>Huỷ</button>
              <button className="btn btn-danger" onClick={confirmModal.onConfirm}>Xác nhận</button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <h1>Hệ Thống Quản Lí Sản Phẩm</h1>
        <p className="muted">Quản lý danh sách sản phẩm nước hoa của cửa hàng</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stats-cards">
          <div className="stat-card"><h3>Tổng số sản phẩm</h3><div className="value">{stats.totalProducts}</div></div>
          <div className="stat-card"><h3>Giá trị tồn kho</h3><div className="value">{formatPrice(stats.totalValue)}</div></div>
          <div className="stat-card"><h3>Số thương hiệu</h3><div className="value">{stats.uniqueBrands}</div></div>
          <div className="stat-card"><h3>Số danh mục</h3><div className="value">{stats.uniqueCategories}</div></div>
        </div>
        <div className="stat-card chart-card">
          <h3>Phân bổ sản phẩm</h3>
          <div className="chart-container">
            {stats.totalProducts > 0 ? <Doughnut data={chartData} options={chartOptions} /> : <div className="no-chart-data">Chưa có dữ liệu</div>}
          </div>
        </div>
      </div>

      <div className="admin-content">
        {/* Form Section */}
        <div className="admin-form-section">
          <div className="form-card">
            <div className="card-title-row">
              <h3>{editingId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
              {editingId && (<button type="button" className="btn btn-ghost" onClick={resetForm} title="Huỷ chỉnh sửa">Huỷ</button>)}
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-row">
                <div className="form-group"><label>Tên sản phẩm *</label><input placeholder="Nhập tên sản phẩm" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />{errors.name && <small className="error-text">{errors.name}</small>}</div>
                <div className="form-group"><label>Thương hiệu</label><input placeholder="Nhập thương hiệu" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} /></div>
              </div>
              
              <div className="form-row">
                <div className="form-group"><label>Giá (VND) *</label><input type="number" placeholder="Nhập giá" value={form.price} onChange={e => setForm({...form, price: e.target.value})} min="0" />{errors.price && <small className="error-text">{errors.price}</small>}</div>
                <div className="form-group"><label>Số lượng tồn kho *</label><input type="number" placeholder="Nhập số lượng" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} min="0" />{errors.stock && <small className="error-text">{errors.stock}</small>}</div>
              </div>
              
              <div className="form-group"><label>Danh mục</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{categoryOptions.map(cat => (<option key={cat} value={cat}>{cat}</option>))}</select></div>

              <div className="form-group">
                <label>Giới tính</label>
                <div className="gender-options">{genderOptions.map(gender => (<label key={gender} className={`gender-option ${form.gender === gender ? 'active' : ''}`}><input type="radio" name="gender" value={gender} checked={form.gender === gender} onChange={() => setForm({...form, gender})} /><span className="gender-label">{gender === 'Nam' ? '♂ Nam' : gender === 'Nữ' ? '♀ Nữ' : '⚲ Unisex'}</span></label>))}</div>
              </div>

              <div className="form-group">
                <label>URL ảnh sản phẩm</label>
                <input placeholder="https://example.com/image.jpg" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} />
                {errors.image_url && <small className="error-text">{errors.image_url}</small>}
                {form.image_url && !errors.image_url && (<div className="image-preview"><img src={form.image_url} alt="Preview" onError={(e) => e.currentTarget.style.display = 'none'} /></div>)}
              </div>

              <div className="form-group"><label>Mô tả sản phẩm</label><textarea placeholder="Mô tả về hương thơm và đặc điểm sản phẩm..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3}/></div>

              <div className="form-group"><label className="checkbox-label"><input type="checkbox" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} /><span>Sản phẩm đang hot</span></label></div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">{editingId ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => {loadProducts(); resetFilters();}} disabled={loading}>{loading ? '🔄 Đang tải...' : '🔄 Tải lại DS'}</button>
              </div>
            </form>
          </div>
        </div>

        {/* Products List Section */}
        <div className="products-section">
          <div className="filters-toolbar">
              {selectedIds.size > 0 && (<button className="btn btn-danger" onClick={removeSelectedProducts}>🗑️ Xoá ({selectedIds.size})</button>)}
              <div className="search-group"><svg className="search-icon" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg><input type="text" placeholder="Tìm theo tên, thương hiệu..." className="search-input" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/></div>
              <div className="filter-group"><select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}><option value="All">Tất cả danh mục</option>{categoryOptions.map(cat => <option key={cat} value={cat}>{cat}</option>)}</select><select value={filterGender} onChange={e => setFilterGender(e.target.value)}><option value="All">Mọi giới tính</option>{genderOptions.map(g => <option key={g} value={g}>{g}</option>)}</select></div>
              <button className="btn-ghost" onClick={resetFilters}>Reset</button>
          </div>

          <div className="section-header"><h3>Danh sách sản phẩm ({filteredAndSortedProducts.length})</h3></div>

          {loading ? ( <div className="loading">Đang tải sản phẩm...</div> ) : (
            <div className="products-table-container">
              {paginatedProducts.length === 0 ? (
                 <div className="empty-state"><p>{products.length > 0 ? 'Không tìm thấy sản phẩm nào khớp với bộ lọc.' : 'Chưa có sản phẩm nào. Hãy thêm sản phẩm mới!'}</p></div>
              ) : (
                <table className="products-table">
                  <thead>
                    <tr>
                      <th className="checkbox-col"><input type="checkbox" onChange={handleSelectAll} checked={isAllSelected} /></th>
                      <th onClick={() => requestSort('name')}>Tên sản phẩm {sortConfig.key === 'name' && (sortConfig.direction === 'ascending' ? '▲' : '▼')}</th>
                      <th>Thương hiệu</th>
                      <th onClick={() => requestSort('stock')}>Tồn kho {sortConfig.key === 'stock' && (sortConfig.direction === 'ascending' ? '▲' : '▼')}</th>
                      <th onClick={() => requestSort('price')}>Giá {sortConfig.key === 'price' && (sortConfig.direction === 'ascending' ? '▲' : '▼')}</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProducts.map(product => (
                      <tr key={product.id} className={`${editingId === product.id ? 'editing' : ''} ${selectedIds.has(product.id) ? 'selected' : ''}`}>
                        <td className="checkbox-col"><input type="checkbox" checked={selectedIds.has(product.id)} onChange={() => handleSelectOne(product.id)} /></td>
                        <td>
                          <div className="product-info">
                             {product.image_url ? (<img src={product.image_url} alt={product.name} className="product-thumb" />) : (<div className="product-thumb placeholder">📦</div>)}
                            <div className="name-col">
                              <div className="product-name-row"><span className="product-name">{product.name}</span>{product.is_featured && <span className="featured-badge">★ Hot</span>}</div>
                              <span className="product-desc" title={product.description}>{product.description || ''}</span>
                            </div>
                          </div>
                        </td>
                        <td>{product.brand || '-'}</td>
                        <td><span className={product.stock > 0 ? 'stock-ok' : 'stock-out'}>{product.stock}</span></td>
                        <td>{product.price ? formatPrice(product.price) : '-'}</td>
                        <td><div className="action-buttons"><button className="btn-icon" onClick={() => startEdit(product)} title="Chỉnh sửa">✏️</button><button className="btn-icon danger" onClick={() => removeProduct(product.id)} title="Xoá">🗑️</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
          {totalPages > 1 && (
            <div className="pagination">
              <button onClick={() => setCurrentPage(c => Math.max(1, c - 1))} disabled={currentPage === 1} className="btn-ghost">Trước</button>
              <span>Trang {currentPage} / {totalPages}</span>
              <button onClick={() => setCurrentPage(c => Math.min(totalPages, c + 1))} disabled={currentPage === totalPages} className="btn-ghost">Sau</button>
            </div>
          )}
        </div>
      </div>
      
      {/* Styles */}
      <style jsx>{`
        /* Theme */
        .container {
          --bg: #0b0c10; --card: #11131a; --muted: rgba(242,242,243,.7); --text: #f2f2f3;
          --brand: #c7b08e; --brand-strong: #ae9877; --line: rgba(255,255,255,.08);
          --line-2: rgba(255,255,255,.12); --hover: rgba(255,255,255,.04);
          --shadow: 0 10px 30px rgba(0,0,0,.35); --radius: 16px; --danger: #EF4444;
        }
        .container { max-width: 1400px; margin: 0 auto; padding: 24px; }
        /* Header */
        .page-header { text-align: center; margin-bottom: 28px; padding: 56px 0 10px; }
        .page-header h1 { font-size: 2.4rem; margin: 0 0 10px; letter-spacing: .px; background: linear-gradient(120deg, #e7e7e9 0%, var(--brand) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .page-header .muted { color: var(--muted); }
        /* Stats Grid & Chart Layout */
        .stats-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 24px; }
        .stats-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .stat-card { background: linear-gradient(160deg, var(--card), #0e1017); border: 1px solid var(--line); border-radius: 14px; padding: 18px; text-align: center; box-shadow: var(--shadow); }
        .stat-card h3{ color: var(--muted); font-size: .95rem; margin: 0 0 6px; }
        .stat-card .value{ color: var(--brand); font-weight: 800; font-size: 1.8rem; }
        .chart-card { display:flex; flex-direction:column; }
        .chart-card h3 { text-align:center; }
        .chart-container { flex-grow: 1; position: relative; min-height: 150px; }
        .no-chart-data { display:flex; align-items:center; justify-content:center; height:100%; color: var(--muted); }
        @media (max-width: 1100px){ .stats-grid{ grid-template-columns: 1fr; } }
        @media (max-width: 720px){ .stats-cards{ grid-template-columns: 1fr; } }
        /* Grid */
        .admin-content{ display: grid; grid-template-columns: 420px 1fr; gap: 24px; }
        @media (max-width: 1100px){ .admin-content{ grid-template-columns: 1fr; } }
        /* Card */
        .admin-form-section, .products-section{ background: linear-gradient(180deg, var(--card), #0f1118); border: 1px solid var(--line); border-radius: var(--radius); padding: 22px; box-shadow: var(--shadow); }
        .form-card h3{ margin: 0; color: var(--text); font-size: 1.25rem; }
        .card-title-row{ display:flex; align-items:center; justify-content:space-between; margin-bottom: 18px; }
        /* Form */
        .admin-form{ display:flex; flex-direction:column; gap: 16px; }
        .form-row{ display:grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 500px){ .form-row{ grid-template-columns: 1fr; } }
        .form-group{ display:flex; flex-direction:column; gap:8px; }
        .form-group label{ color: var(--text); font-weight: 600; font-size: .92rem; }
        .form-group input, .form-group select, .form-group textarea{ padding: 12px 14px; border-radius: 12px; background: #0b0e14; color: var(--text); border: 1px solid var(--line-2); outline: none; transition: box-shadow .2s, border-color .2s, transform .04s; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus{ border-color: var(--brand); box-shadow: 0 0 0 4px rgba(199,176,142,.15); }
        .error-text { color: var(--danger); font-size: 0.85rem; margin-top: -4px; }
        .gender-options{ display:flex; gap:10px; flex-wrap:wrap; }
        .gender-option{ display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px 14px; border:1.5px solid var(--line); border-radius: 12px; transition:.2s; user-select:none; }
        .gender-option.active, .gender-option:hover{ border-color: var(--brand); background: rgba(199,176,142,.07); }
        .gender-option input{ display:none; }
        .gender-label{ color: var(--text); font-size: .95rem; }
        .image-preview{ margin-top:10px; }
        .image-preview img{ width: 110px; height: 110px; border-radius: 12px; object-fit: cover; border: 1px solid var(--line); }
        .form-actions{ display:flex; gap:10px; margin-top: 4px; flex-wrap: wrap; }
        .checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
        .checkbox-label input { width: 1.2em; height: 1.2em; accent-color: var(--brand); }
        /* Buttons */
        .btn{ padding: 11px 16px; border:none; border-radius: 12px; cursor:pointer; font-weight: 600; font-size:.95rem; display:inline-flex; align-items:center; gap:10px; transition: transform .06s ease, box-shadow .2s ease, background .2s ease; }
        .btn:active{ transform: translateY(1px); }
        .btn-primary{ background: var(--brand); color: #0b0b0c; box-shadow: 0 6px 16px rgba(199,176,142,.28); }
        .btn-primary:hover{ background: var(--brand-strong); }
        .btn-ghost{ background: rgba(255,255,255,.06); color: var(--text); border: 1px solid var(--line); }
        .btn-ghost:hover{ background: rgba(255,255,255,.1); }
        .btn-icon{ background: rgba(255,255,255,.07); border: 1px solid var(--line); border-radius: 10px; padding:8px 10px; font-size:18px; cursor:pointer; }
        .btn-icon:hover{ background: rgba(255,255,255,.12); }
        .btn-icon.danger{ background: rgba(234,67,53,.1); border-color: rgba(234,67,53,.25); }
        .btn-icon.danger:hover{ background: rgba(234,67,53,.2); }
        .btn-danger { background: var(--danger); color: white; }
        .btn-danger:hover { background: #b91c1c; }
        /* Filters Toolbar */
        .filters-toolbar { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
        .search-group { position: relative; flex-grow: 1; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); width: 20px; height: 20px; }
        .search-input { width: 100%; padding: 12px 14px 12px 42px; border-radius: 12px; background: #0b0e14; color: var(--text); border: 1px solid var(--line-2); outline: none; transition: .2s; }
        .search-input:focus { border-color: var(--brand); box-shadow: 0 0 0 4px rgba(199,176,142,.15); }
        .filter-group { display: flex; gap: 12px; }
        .filter-group select { padding: 12px 14px; border-radius: 12px; background: #0b0e14; color: var(--text); border: 1px solid var(--line-2); outline: none; }
        .filter-group select:focus { border-color: var(--brand); }
        /* Products Table */
        .section-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; }
        .section-header h3{ margin:0; color: var(--text); font-size: 1.15rem; }
        .loading, .empty-state{ text-align:center; padding: 48px; color: var(--muted); border: 2px dashed var(--line); border-radius: 12px; margin-top: 16px; }
        .products-table-container{ overflow:auto; border-radius: 12px; border:1px solid var(--line); }
        .products-table{ width:100%; border-collapse: separate; border-spacing: 0; }
        .products-table thead th{ position: sticky; top:0; z-index:1; background: #121520; color: var(--text); text-align:left; font-weight:700; padding:14px; border-bottom:1px solid var(--line); cursor: pointer; user-select: none; }
        .products-table thead th:hover { background: rgba(255,255,255,0.05); }
        .products-table td{ padding:14px; border-bottom:1px solid var(--line); color: rgba(242,242,243,.95); }
        .products-table tr:last-child td { border-bottom: none; }
        .products-table tr:hover{ background: var(--hover); }
        .products-table tr.editing{ background: rgba(199,176,142,.12); }
        .products-table tr.selected { background: rgba(66,133,244,.15); }
        .checkbox-col { width: 1%; padding: 0 14px; }
        .product-info{ display:flex; align-items:center; gap:12px; }
        .product-thumb{ width:44px; height:44px; border-radius:10px; object-fit:cover; border: 1px solid var(--line); flex-shrink: 0; }
        .product-thumb.placeholder{ background: rgba(255,255,255,.08); display:flex; align-items:center; justify-content:center; font-size:18px; }
        .name-col{ display:flex; flex-direction:column; }
        .product-name-row { display: flex; align-items: center; gap: 8px; }
        .product-name{ font-weight: 600; color: var(--text); }
        .product-desc{ color: var(--muted); font-size: .88rem; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 250px; }
        .featured-badge { background: var(--brand); color: var(--bg); font-size: 0.7rem; font-weight: 700; padding: 3px 8px; border-radius: 6px; }
        .stock-ok { color: #77e39e; }
        .stock-out { color: var(--danger); font-weight: 600; }
        .action-buttons{ display:flex; gap:8px; }
        /* Pagination */
        .pagination { display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 24px; color: var(--muted); }
        .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 1000; display:flex; align-items:center; justify-content:center; animation: fadeIn .2s ease; }
        .modal-card { background: var(--card); border: 1px solid var(--line); padding: 28px; border-radius: var(--radius); width: 90%; max-width: 450px; box-shadow: var(--shadow); animation: slideUp .3s ease; }
        .modal-card h3 { margin: 0 0 10px; font-size: 1.25rem; }
        .modal-card p { margin: 0 0 24px; color: var(--muted); line-height: 1.6; }
        .modal-actions { display: flex; justify-content: flex-end; gap: 12px; }
        /* Notification */
        .notification { position: fixed; top: 24px; right: 24px; z-index: 10000; width: 360px; background: white; border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05); overflow: hidden; animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .notification-success { border-left: 4px solid #10B981; }
        .notification-error { border-left: 4px solid #EF4444; }
        .notification-content { display: flex; align-items: flex-start; padding: 18px 20px; position: relative; }
        .notification-icon-wrapper { flex-shrink: 0; margin-right: 16px; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; }
        .notification-success .notification-icon-wrapper { background-color: #ECFDF5; color: #10B981; }
        .notification-error .notification-icon-wrapper { background-color: #FEF2F2; color: #EF4444; }
        .notification-icon { width: 20px; height: 20px; }
        .notification-text { flex: 1; padding-right: 8px; }
        .notification-title { margin: 0 0 6px 0; font-weight: 600; font-size: 16px; color: #111827; }
        .notification-message { margin: 0; font-size: 14px; line-height: 1.5; color: #6B7280; }
        .notification-close { flex-shrink: 0; background: none; border: none; color: #9CA3AF; cursor: pointer; width: 24px; height: 24px; border-radius: 4px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
        .notification-close:hover { background-color: #F3F4F6; color: #4B5563; }
        .notification-close svg { width: 18px; height: 18px; }
        .notification-progress { position: absolute; bottom: 0; left: 0; height: 4px; animation: progress 3s linear forwards; }
        .notification-success .notification-progress { background: linear-gradient(90deg, rgba(16, 185, 129, 0.8), rgba(16, 185, 129, 0.4)); }
        .notification-error .notification-progress { background: linear-gradient(90deg, rgba(239, 68, 68, 0.8), rgba(239, 68, 68, 0.4)); }
        @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes progress { from { width: 100%; } to { width: 0%; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        /* Mobile */
        @media (max-width: 768px){
          .page-header h1{ font-size: 2rem; }
          .admin-content { grid-template-columns: 1fr; }
          .filters-toolbar { flex-direction: column; }
          .gender-options{ flex-direction: column; gap: 8px; }
          .form-actions{ flex-direction: column; align-items: stretch; }
          .products-table{ font-size: 14px; }
          .product-info{ align-items:flex-start; }
          .action-buttons{ flex-direction: row; }
          .notification { width: calc(100% - 32px); right: 16px; left: 16px; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;