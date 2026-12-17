// =====================================================================
// STARBUGS Frontend Controller (Single Page Application - Vanilla JS)
// โครงสร้างแบ่งเป็น 6 ส่วน:
// 1. State & Helpers (ตัวแปรกลาง + ตัวช่วยยิง API)
// 2. Navigation (สลับหน้า Shop / Cart / History / Admin)
// 3. Authentication (เข้าสู่ระบบ / สมัครสมาชิก / ออกจากระบบ)
// 4. Shop & Menu (ดึงเมนู ค้นหา กรอง แบ่งหน้า ดูรายละเอียด)
// 5. Cart & Checkout (ตะกร้า ปรับจำนวน ยืนยันสั่งซื้อ ประวัติ & ใบเสร็จ)
// 6. Admin Panel (สถิติร้าน จัดการเมนู CRUD และสิทธิ์สมาชิก)
// =====================================================================

const API_BASE = '/api';
const DEFAULT_IMG = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80';

// ==================== 1. STATE & HELPERS ====================
let currentUser = null;
let currentToken = localStorage.getItem('starbugs_token') || localStorage.getItem('nexus_token') || null;
let allProducts = [];
let currentPage = 1;
const itemsPerPage = 8;
let activeFilter = 'all';
let activeCart = null;
let selectedProduct = null;
let isEditingProduct = false;
let searchTimer = null;

function formatMoney(amount) {
  return '฿' + Number(amount || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 });
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function openModal(id) {
  document.getElementById(id)?.classList.remove('hidden');
  refreshIcons();
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

function scrollToMenu() {
  document.getElementById('menuAnchor')?.scrollIntoView({ behavior: 'smooth' });
}

// ตัวกลางส่ง HTTP Request ไปยัง Backend พร้อมแนบ JWT Token อัตโนมัติ
async function apiRequest(endpoint, method = 'GET', data = null, isFormData = false) {
  const headers = {};
  if (currentToken) headers['Authorization'] = `Bearer ${currentToken}`;

  const options = { method, headers };
  if (data) {
    if (isFormData) {
      options.body = data;
    } else {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
  }

  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const json = await res.json();

  if (!res.ok) {
    if (res.status === 401 && currentToken) logout();
    throw new Error(json.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
  }
  return json;
}

// ==================== 2. NAVIGATION (SPA) ====================
function navigateTo(viewName) {
  const views = ['shop', 'cart', 'history', 'admin'];

  // ซ่อนทุกหน้าแล้วแสดงเฉพาะหน้าที่เลือก
  views.forEach(v => {
    document.getElementById(`view-${v}`)?.classList.toggle('hidden', v !== viewName);

    const btn = document.getElementById(`nav-${v}`);
    if (!btn) return;
    if (v === viewName) {
      btn.className = 'nav-tab relative px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 bg-[#006241] text-white shadow-sm';
    } else {
      btn.className = 'nav-tab relative px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
    }
  });

  // แสดง Hero Banner เฉพาะหน้าแรก (Shop)
  document.getElementById('heroSection')?.classList.toggle('hidden', viewName !== 'shop');

  // แสดงปุ่มหลังบ้านเฉพาะ Admin
  const isAdmin = currentUser && currentUser.dutyId === 'admin';
  document.getElementById('nav-admin')?.classList.toggle('hidden', !isAdmin);

  // โหลดข้อมูลของหน้านั้นๆ
  if (viewName === 'shop') loadProducts(false);
  if (viewName === 'cart') loadCart();
  if (viewName === 'history') loadOrderHistory();
  if (viewName === 'admin') loadAdminDashboard();
}

// ==================== 3. AUTHENTICATION ====================
async function checkAuth() {
  if (!currentToken) {
    renderUserNav();
    return;
  }
  try {
    const res = await apiRequest('/auth/profile');
    if (res.success) currentUser = res.user;
  } catch {
    logout(false);
  }
  renderUserNav();
}

function renderUserNav() {
  const container = document.getElementById('userProfileSection');
  const isAdmin = currentUser && currentUser.dutyId === 'admin';
  document.getElementById('nav-admin')?.classList.toggle('hidden', !isAdmin);

  if (currentUser) {
    container.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-50 border border-slate-200">
          <img src="${currentUser.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + currentUser.memEmail}"
               class="w-8 h-8 rounded-xl object-cover bg-white" alt="Avatar">
          <div class="hidden md:block leading-tight">
            <div class="text-xs font-bold text-slate-800">${currentUser.memName}</div>
            <div class="text-[10px] font-bold text-[#006241]">${isAdmin ? 'Admin' : 'Member'}</div>
          </div>
        </div>
        <button onclick="confirmLogout()" class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="ออกจากระบบ">
          <i data-lucide="log-out" class="w-4 h-4"></i>
        </button>
      </div>
    `;
  } else {
    container.innerHTML = `
      <button onclick="openAuthModal()" class="px-4 py-2.5 rounded-xl bg-[#006241] hover:bg-[#00754a] text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5">
        <i data-lucide="user" class="w-3.5 h-3.5"></i>
        <span>เข้าสู่ระบบ</span>
      </button>
    `;
  }
  refreshIcons();
}

function openAuthModal() {
  switchAuthTab('login');
  openModal('authModal');
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);
  document.getElementById('authTabLogin').className = `flex-1 py-2 text-xs font-bold rounded-lg ${isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`;
  document.getElementById('authTabRegister').className = `flex-1 py-2 text-xs font-bold rounded-lg ${!isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`;
}

async function handleLogin(e) {
  e.preventDefault();
  const memEmail = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const res = await apiRequest('/auth/login', 'POST', { memEmail, password });
    currentToken = res.token;
    currentUser = res.user;
    localStorage.setItem('starbugs_token', currentToken);

    closeModal('authModal');
    renderUserNav();
    loadCart();
    loadProducts(false);
    Swal.fire({ icon: 'success', title: `ยินดีต้อนรับคุณ ${currentUser.memName}!`, timer: 1400, showConfirmButton: false, toast: true, position: 'top-end' });
  } catch (err) {
    Swal.fire('เข้าสู่ระบบไม่สำเร็จ', err.message, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const memName = document.getElementById('regName').value;
  const memEmail = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  try {
    await apiRequest('/auth/register', 'POST', { memName, memEmail, password });
    Swal.fire('สมัครสมาชิกสำเร็จ!', 'กรุณาเข้าสู่ระบบด้วยบัญชีที่สร้างขึ้น', 'success');
    switchAuthTab('login');
    document.getElementById('loginEmail').value = memEmail;
  } catch (err) {
    Swal.fire('สมัครสมาชิกไม่สำเร็จ', err.message, 'error');
  }
}

function confirmLogout() {
  Swal.fire({
    title: 'ต้องการออกจากระบบ?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#006241',
    confirmButtonText: 'ออกจากระบบ',
    cancelButtonText: 'ยกเลิก'
  }).then(r => { if (r.isConfirmed) logout(); });
}

function logout(goHome = true) {
  currentToken = null;
  currentUser = null;
  localStorage.removeItem('starbugs_token');
  localStorage.removeItem('nexus_token');
  renderUserNav();
  updateCartBadge(0);
  if (goHome) navigateTo('shop');
}

// ==================== 4. SHOP & MENU ====================
async function loadCategories() {
  try {
    const res = await apiRequest('/products/meta/categories');
    const typeSelect = document.getElementById('filterType');
    const brandSelect = document.getElementById('filterBrand');
    const formType = document.getElementById('formPdTypeId');
    const formBrand = document.getElementById('formBrandId');

    res.types.forEach(t => {
      const opt = `<option value="${t.pdTypeId}">${t.pdTypeName}</option>`;
      typeSelect.innerHTML += opt;
      formType.innerHTML += opt;
    });
    res.brands.forEach(b => {
      const opt = `<option value="${b.brandId}">${b.brandName}</option>`;
      brandSelect.innerHTML += opt;
      formBrand.innerHTML += opt;
    });
  } catch (err) {
    console.error('Load categories failed:', err);
  }
}

function setFeaturedFilter(filter) {
  activeFilter = filter;
  ['all', 'featured', 'top_rated'].forEach(key => {
    const btn = document.getElementById(`tagFilter-${key}`);
    if (!btn) return;
    btn.className = key === filter
      ? 'px-5 py-2.5 rounded-full text-xs font-bold transition whitespace-nowrap bg-[#006241] text-white shadow-sm'
      : 'px-5 py-2.5 rounded-full text-xs font-bold transition whitespace-nowrap bg-slate-100 text-slate-700 hover:bg-white';
  });
  loadProducts(true);
}

function handleSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadProducts(true), 300);
}

function resetFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('filterType').value = '';
  document.getElementById('filterBrand').value = '';
  document.getElementById('filterSort').value = '';
  setFeaturedFilter('all');
}

async function loadProducts(resetPage = true) {
  if (resetPage) currentPage = 1;

  const params = new URLSearchParams();
  const search = document.getElementById('searchInput').value;
  const type = document.getElementById('filterType').value;
  const brand = document.getElementById('filterBrand').value;
  let sort = document.getElementById('filterSort').value;

  if (search) params.append('search', search);
  if (type) params.append('type', type);
  if (brand) params.append('brand', brand);
  if (activeFilter === 'featured') params.append('featured', 'true');
  if (activeFilter === 'top_rated') {
    params.append('min_rating', '5.0');
    sort = 'rating_desc';
  }
  if (sort) params.append('sort', sort);

  try {
    const res = await apiRequest(`/products?${params.toString()}`);
    allProducts = res.products || [];
    renderProductsGrid();
  } catch (err) {
    console.error('Load products failed:', err);
  }
}

function renderProductsGrid() {
  const container = document.getElementById('productsGrid');
  const paginationBar = document.getElementById('paginationBar');

  if (allProducts.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center clean-card rounded-3xl space-y-2">
        <i data-lucide="utensils" class="w-10 h-10 mx-auto text-slate-300"></i>
        <p class="text-sm font-bold text-slate-700">ไม่พบเมนูที่ค้นหา</p>
      </div>`;
    paginationBar.classList.add('hidden');
    refreshIcons();
    return;
  }

  const totalPages = Math.ceil(allProducts.length / itemsPerPage);
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * itemsPerPage;
  const pageItems = allProducts.slice(start, start + itemsPerPage);
  const isAdmin = currentUser && currentUser.dutyId === 'admin';

  container.innerHTML = pageItems.map(p => {
    const img = p.image || DEFAULT_IMG;
    const rating = p.rating ? parseFloat(p.rating).toFixed(1) : '5.0';
    const tag = p.is_featured ? 'CHEF SIGNATURE' : (parseFloat(rating) >= 4.9 ? 'TOP RATED' : '');

    return `
      <div class="clean-card rounded-3xl overflow-hidden flex flex-col justify-between group">
        <div class="relative aspect-[4/3] overflow-hidden bg-slate-100 cursor-pointer" onclick="openProductDetail('${p.pdId}')">
          <img src="${img}" alt="${p.pdName}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
          ${tag ? `<span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold bg-black/55 backdrop-blur-md text-white">${tag}</span>` : ''}
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div class="space-y-1.5">
            <div class="text-xs font-bold text-amber-500">★ ${rating} <span class="text-slate-400 font-normal">(${p.rating_count || 120})</span></div>
            <h3 class="font-heading font-bold text-slate-900 text-base line-clamp-2 cursor-pointer hover:text-[#006241]" onclick="openProductDetail('${p.pdId}')">${p.pdName}</h3>
            <p class="text-xs text-slate-500 line-clamp-2">${p.pdRemark || 'ปรุงสดใหม่ด้วยวัตถุดิบพรีเมียม'}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span class="font-heading text-xl font-black text-[#006241]">${formatMoney(p.pdPrice)}</span>
            ${isAdmin ? `
              <button onclick="editProduct('${p.pdId}')" class="px-3.5 py-2 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1">
                <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> แก้ไข
              </button>
            ` : `
              <button onclick="addToCart('${p.pdId}', 1)" class="w-10 h-10 rounded-full bg-[#006241] hover:bg-[#00754a] text-white shadow-md hover:scale-105 transition flex items-center justify-center" title="เพิ่มลงตะกร้า">
                <i data-lucide="plus" class="w-5 h-5"></i>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // แสดงแถบ Pagination
  if (totalPages > 1) {
    paginationBar.classList.remove('hidden');
    document.getElementById('paginationInfo').innerText = `หน้า ${currentPage} / ${totalPages} (ทั้งหมด ${allProducts.length} เมนู)`;
    let btns = '';
    for (let i = 1; i <= totalPages; i++) {
      btns += `<button onclick="changePage(${i})" class="w-8 h-8 rounded-xl text-xs font-bold transition ${i === currentPage ? 'bg-[#006241] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">${i}</button>`;
    }
    document.getElementById('paginationButtons').innerHTML = btns;
  } else {
    paginationBar.classList.add('hidden');
  }

  refreshIcons();
}

function changePage(page) {
  currentPage = page;
  renderProductsGrid();
  scrollToMenu();
}

async function openProductDetail(pdId) {
  try {
    const res = await apiRequest(`/products/${pdId}`);
    const p = res.product;
    selectedProduct = p;

    document.getElementById('detailImg').src = p.image || DEFAULT_IMG;
    document.getElementById('detailBrand').innerText = p.brandName || 'StarBugs Kitchen';
    document.getElementById('detailType').innerText = p.pdTypeName || 'เมนูทั่วไป';
    document.getElementById('detailName').innerText = p.pdName;
    document.getElementById('detailRating').innerText = p.rating ? parseFloat(p.rating).toFixed(1) : '5.0';
    document.getElementById('detailStock').innerText = `พร้อมเสิร์ฟ ${p.stock || 0} ที่`;
    document.getElementById('detailPrice').innerText = formatMoney(p.pdPrice);
    document.getElementById('detailRemark').innerText = p.pdRemark || 'ไม่มีรายละเอียดเพิ่มเติม';
    document.getElementById('detailQtyInput').value = 1;

    openModal('productDetailModal');
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

function adjustDetailQty(delta) {
  const input = document.getElementById('detailQtyInput');
  const maxStock = selectedProduct?.stock || 50;
  let val = (parseInt(input.value, 10) || 1) + delta;
  input.value = Math.max(1, Math.min(val, maxStock));
}

function addDetailToCart() {
  if (!selectedProduct) return;
  const qty = parseInt(document.getElementById('detailQtyInput').value, 10) || 1;
  addToCart(selectedProduct.pdId, qty);
  closeModal('productDetailModal');
}

// ==================== 5. CART, CHECKOUT & HISTORY ====================
async function loadCart() {
  const container = document.getElementById('cartItemsContainer');
  if (!currentUser) {
    container.innerHTML = `
      <div class="clean-card p-12 rounded-3xl text-center space-y-3">
        <i data-lucide="lock" class="w-10 h-10 mx-auto text-slate-300"></i>
        <p class="font-bold text-slate-700">กรุณาเข้าสู่ระบบเพื่อดูตะกร้าสินค้า</p>
        <button onclick="openAuthModal()" class="px-5 py-2.5 rounded-xl bg-[#006241] text-white font-bold text-xs">เข้าสู่ระบบ</button>
      </div>`;
    refreshIcons();
    return;
  }

  try {
    const res = await apiRequest('/cart/active');
    activeCart = res;
    updateCartBadge(res.totalItems);
    renderCart();
  } catch (err) {
    console.error('Load cart failed:', err);
  }
}

function updateCartBadge(count) {
  const badge = document.getElementById('cartCountBadge');
  badge.innerText = count;
  badge.classList.toggle('hidden', count <= 0);
}

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const btnConfirm = document.getElementById('btnConfirmOrder');
  const btnClear = document.getElementById('btnClearCart');

  if (!activeCart || activeCart.items.length === 0) {
    container.innerHTML = `
      <div class="clean-card p-12 rounded-3xl text-center space-y-3">
        <i data-lucide="shopping-basket" class="w-12 h-12 mx-auto text-slate-300"></i>
        <p class="font-bold text-slate-700">ยังไม่มีรายการในตะกร้า</p>
        <button onclick="navigateTo('shop')" class="px-5 py-2.5 rounded-xl bg-[#006241] text-white font-bold text-xs">เลือกดูเมนูอาหาร</button>
      </div>`;
    document.getElementById('cartSummaryItems').innerText = '0 รายการ';
    document.getElementById('cartSummaryTotal').innerText = '฿0';
    btnConfirm.disabled = true;
    btnConfirm.classList.add('opacity-40', 'cursor-not-allowed');
    btnClear.classList.add('hidden');
    refreshIcons();
    return;
  }

  document.getElementById('cartSummaryItems').innerText = `${activeCart.totalItems} รายการ`;
  document.getElementById('cartSummaryTotal').innerText = formatMoney(activeCart.totalAmount);
  btnConfirm.disabled = false;
  btnConfirm.classList.remove('opacity-40', 'cursor-not-allowed');
  btnClear.classList.remove('hidden');

  container.innerHTML = activeCart.items.map(item => `
    <div class="clean-card p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <img src="${item.image || DEFAULT_IMG}" class="w-16 h-16 rounded-xl object-cover border border-slate-100" alt="${item.pdName}">
        <div>
          <h4 class="font-heading font-bold text-sm text-slate-900">${item.pdName}</h4>
          <p class="text-xs font-bold text-[#006241]">${formatMoney(item.price)}</p>
        </div>
      </div>

      <div class="flex items-center justify-between sm:justify-end gap-4">
        <div class="flex items-center bg-slate-100 rounded-xl p-1">
          <button onclick="updateCartQty('${item.pdId}', ${item.qty - 1})" class="w-7 h-7 rounded-lg hover:bg-white font-bold">-</button>
          <span class="w-8 text-center font-bold text-xs">${item.qty}</span>
          <button onclick="updateCartQty('${item.pdId}', ${item.qty + 1})" class="w-7 h-7 rounded-lg hover:bg-white font-bold">+</button>
        </div>
        <span class="font-heading font-black text-sm text-slate-900 min-w-[70px] text-right">${formatMoney(item.subtotal)}</span>
        <button onclick="removeCartItem('${item.pdId}')" class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  refreshIcons();
}

async function addToCart(pdId, qty = 1) {
  if (!currentUser) {
    Swal.fire({ icon: 'info', title: 'กรุณาเข้าสู่ระบบก่อนสั่งอาหาร', confirmButtonColor: '#006241' })
      .then(() => openAuthModal());
    return;
  }
  try {
    const res = await apiRequest('/cart/item', 'POST', { pdId, qty });
    Swal.fire({ icon: 'success', title: res.message, timer: 1400, showConfirmButton: false, toast: true, position: 'top-end' });
    loadCart();
  } catch (err) {
    Swal.fire('ไม่สามารถเพิ่มได้', err.message, 'warning');
  }
}

async function updateCartQty(pdId, qty) {
  try {
    await apiRequest('/cart/item/qty', 'PUT', { pdId, qty });
    loadCart();
  } catch (err) {
    Swal.fire('แจ้งเตือน', err.message, 'warning');
  }
}

async function removeCartItem(pdId) {
  try {
    await apiRequest(`/cart/item/${pdId}`, 'DELETE');
    loadCart();
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

async function clearCart() {
  const r = await Swal.fire({
    title: 'ต้องการล้างตะกร้าทั้งหมด?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'ล้างตะกร้า',
    cancelButtonText: 'ยกเลิก'
  });
  if (r.isConfirmed) {
    await apiRequest('/cart/clear', 'DELETE');
    loadCart();
  }
}

async function confirmOrder() {
  const r = await Swal.fire({
    title: 'ยืนยันการสั่งซื้อ?',
    text: 'ระบบจะตัดสต็อกสินค้าและบันทึกคำสั่งซื้อทันที',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#006241',
    confirmButtonText: 'ยืนยันสั่งซื้อ',
    cancelButtonText: 'ยกเลิก'
  });
  if (!r.isConfirmed) return;

  try {
    const res = await apiRequest('/cart/confirm', 'POST');
    Swal.fire({ icon: 'success', title: 'สั่งซื้อสำเร็จ!', text: `หมายเลขออเดอร์ #${res.cartId}`, confirmButtonColor: '#006241' })
      .then(() => {
        openReceipt(res.cartId);
        loadCart();
      });
  } catch (err) {
    Swal.fire('ยืนยันไม่สำเร็จ', err.message, 'error');
  }
}

async function loadOrderHistory() {
  const container = document.getElementById('orderHistoryList');
  if (!currentUser) {
    container.innerHTML = `<div class="clean-card p-10 rounded-3xl text-center text-sm text-slate-500">กรุณาเข้าสู่ระบบเพื่อดูประวัติการสั่งซื้อ</div>`;
    return;
  }

  try {
    const res = await apiRequest('/cart/history');
    const orders = res.orders || [];

    if (orders.length === 0) {
      container.innerHTML = `<div class="clean-card p-12 rounded-3xl text-center text-sm text-slate-500">ยังไม่มีประวัติการสั่งซื้อ</div>`;
      return;
    }

    container.innerHTML = orders.map(ord => `
      <div class="clean-card p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2.5">
            <span class="font-mono font-bold text-sm bg-slate-100 px-2.5 py-0.5 rounded-lg">#${ord.cartId}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ord.cartCf ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">
              ${ord.cartCf ? 'ชำระเงินแล้ว' : 'รอชำระเงิน'}
            </span>
          </div>
          <p class="text-xs text-slate-400">
            วันที่: ${ord.cartDate ? ord.cartDate.substring(0, 10) : '-'} • ลูกค้า: ${ord.memName || ord.cusId}
          </p>
        </div>

        <div class="flex items-center justify-between sm:justify-end gap-4">
          <div class="text-right">
            <span class="text-[11px] text-slate-400 block">${ord.totalItems} รายการ</span>
            <span class="font-heading text-xl font-black text-[#006241]">${formatMoney(ord.totalAmount)}</span>
          </div>
          ${ord.cartCf ? `
            <button onclick="openReceipt('${ord.cartId}')" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i> ใบเสร็จ
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');
    refreshIcons();
  } catch (err) {
    console.error('Load history failed:', err);
  }
}

async function openReceipt(cartId) {
  try {
    const res = await apiRequest(`/cart/history/${cartId}`);
    const ord = res.order;

    document.getElementById('receiptCartId').innerText = `ORD-${ord.cartId}`;
    document.getElementById('receiptDate').innerText = ord.cartDate ? ord.cartDate.substring(0, 10) : '-';
    document.getElementById('receiptCustomerName').innerText = ord.memName || 'ลูกค้า StarBugs';
    document.getElementById('receiptCustomerEmail').innerText = ord.cusId;
    document.getElementById('receiptTotalAmount').innerText = formatMoney(ord.totalAmount);

    document.getElementById('receiptItemsBody').innerHTML = ord.items.map(item => `
      <tr>
        <td class="py-2 font-bold text-slate-800">${item.pdName}</td>
        <td class="py-2 text-right">${formatMoney(item.price)}</td>
        <td class="py-2 text-center font-bold text-[#006241]">${item.qty}</td>
        <td class="py-2 text-right font-bold text-slate-900">${formatMoney(item.subtotal)}</td>
      </tr>
    `).join('');

    openModal('receiptModal');
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

// ==================== 6. ADMIN PANEL ====================
async function loadAdminDashboard() {
  if (!currentUser || currentUser.dutyId !== 'admin') {
    navigateTo('shop');
    return;
  }

  try {
    const res = await apiRequest('/cart/admin/analytics');
    const a = res.analytics;
    document.getElementById('statTotalRevenue').innerText = formatMoney(a.totalRevenue);
    document.getElementById('statTotalOrders').innerText = `${a.totalOrders} บิล`;
    document.getElementById('statTotalMembers').innerText = `${a.totalMembers} คน`;
    document.getElementById('statTotalProducts').innerText = `${a.totalProducts} เมนู`;
  } catch (err) {
    console.error('Analytics error:', err);
  }

  loadAdminProducts();
  loadAdminMembers();
}

function switchAdminTab(tab) {
  const isProd = tab === 'products';
  document.getElementById('adminTabProducts').classList.toggle('hidden', !isProd);
  document.getElementById('adminTabMembers').classList.toggle('hidden', isProd);
  document.getElementById('tabBtnAdminProducts').className = `px-5 py-2.5 font-bold text-xs ${isProd ? 'text-[#006241] border-b-2 border-[#006241]' : 'text-slate-500'}`;
  document.getElementById('tabBtnAdminMembers').className = `px-5 py-2.5 font-bold text-xs ${!isProd ? 'text-[#006241] border-b-2 border-[#006241]' : 'text-slate-500'}`;
}

async function loadAdminProducts() {
  const res = await apiRequest('/products');
  const tbody = document.getElementById('adminProductsTableBody');
  tbody.innerHTML = (res.products || []).map(p => `
    <tr class="hover:bg-slate-50">
      <td class="px-5 py-3"><img src="${p.image || DEFAULT_IMG}" class="w-11 h-11 rounded-xl object-cover border"></td>
      <td class="px-5 py-3 font-mono font-bold">#${p.pdId}</td>
      <td class="px-5 py-3 font-bold text-slate-900">${p.pdName}</td>
      <td class="px-5 py-3 text-slate-500">${p.pdTypeName || '-'}</td>
      <td class="px-5 py-3 font-bold text-[#006241]">${formatMoney(p.pdPrice)}</td>
      <td class="px-5 py-3 font-bold ${p.stock <= 5 ? 'text-rose-600' : ''}">${p.stock || 0}</td>
      <td class="px-5 py-3 text-center whitespace-nowrap">
        <button onclick="editProduct('${p.pdId}')" class="p-2 rounded-lg text-slate-500 hover:text-[#006241] hover:bg-emerald-50"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
        <button onclick="deleteProduct('${p.pdId}')" class="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
      </td>
    </tr>
  `).join('');
  refreshIcons();
}

async function loadAdminMembers() {
  const res = await apiRequest('/auth/all');
  const tbody = document.getElementById('adminMembersTableBody');
  tbody.innerHTML = (res.members || []).map(m => `
    <tr class="hover:bg-slate-50">
      <td class="px-5 py-3 font-bold text-slate-900">${m.memName || '-'}</td>
      <td class="px-5 py-3 text-slate-500">${m.memEmail}</td>
      <td class="px-5 py-3">
        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${m.dutyId === 'admin' ? 'bg-indigo-100 text-indigo-700' : m.dutyId === 'suspended' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
          ${m.dutyId}
        </span>
      </td>
      <td class="px-5 py-3 text-center">
        <select onchange="changeMemberRole('${m.memEmail}', this.value)" class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold">
          <option value="member" ${m.dutyId === 'member' ? 'selected' : ''}>member</option>
          <option value="admin" ${m.dutyId === 'admin' ? 'selected' : ''}>admin</option>
          <option value="suspended" ${m.dutyId === 'suspended' ? 'selected' : ''}>suspended</option>
        </select>
      </td>
    </tr>
  `).join('');
}

async function changeMemberRole(memEmail, dutyId) {
  try {
    const res = await apiRequest('/auth/role', 'PUT', { memEmail, dutyId });
    Swal.fire({ icon: 'success', title: res.message, timer: 1400, showConfirmButton: false, toast: true, position: 'top-end' });
    loadAdminMembers();
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

function openProductModal() {
  isEditingProduct = false;
  document.getElementById('productModalTitle').innerText = 'เพิ่มเมนูอาหารใหม่';
  document.getElementById('formPdId').disabled = false;
  document.getElementById('productEditForm').reset();
  openModal('productEditModal');
}

async function editProduct(pdId) {
  try {
    const res = await apiRequest(`/products/${pdId}`);
    const p = res.product;
    isEditingProduct = true;
    document.getElementById('productModalTitle').innerText = `แก้ไขเมนู #${p.pdId}`;
    document.getElementById('formPdId').disabled = true;
    document.getElementById('formPdId').value = p.pdId;
    document.getElementById('formPdName').value = p.pdName;
    document.getElementById('formPdPrice').value = p.pdPrice;
    document.getElementById('formPdRemark').value = p.pdRemark || '';
    document.getElementById('formPdTypeId').value = p.pdTypeId || '';
    document.getElementById('formBrandId').value = p.brandId || '';
    document.getElementById('formStock').value = p.stock ?? 50;
    document.getElementById('formImageUrl').value = p.image || '';
    document.getElementById('formImageFile').value = '';
    openModal('productEditModal');
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

async function handleSaveProduct(e) {
  e.preventDefault();
  const pdId = document.getElementById('formPdId').value;
  const formData = new FormData();
  formData.append('pdId', pdId);
  formData.append('pdName', document.getElementById('formPdName').value);
  formData.append('pdPrice', document.getElementById('formPdPrice').value);
  formData.append('pdRemark', document.getElementById('formPdRemark').value);
  formData.append('pdTypeId', document.getElementById('formPdTypeId').value);
  formData.append('brandId', document.getElementById('formBrandId').value);
  formData.append('stock', document.getElementById('formStock').value);
  formData.append('imageUrl', document.getElementById('formImageUrl').value);

  const file = document.getElementById('formImageFile').files[0];
  if (file) formData.append('image', file);

  try {
    const endpoint = isEditingProduct ? `/products/${pdId}` : '/products';
    const method = isEditingProduct ? 'PUT' : 'POST';
    const res = await apiRequest(endpoint, method, formData, true);
    Swal.fire('สำเร็จ', res.message, 'success');
    closeModal('productEditModal');
    loadAdminProducts();
    loadProducts(false);
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

async function deleteProduct(pdId) {
  const r = await Swal.fire({
    title: `ลบเมนู #${pdId}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'ลบเลย',
    cancelButtonText: 'ยกเลิก'
  });
  if (!r.isConfirmed) return;

  try {
    const res = await apiRequest(`/products/${pdId}`, 'DELETE');
    Swal.fire('ลบแล้ว', res.message, 'success');
    loadAdminProducts();
    loadProducts(false);
  } catch (err) {
    Swal.fire('ข้อผิดพลาด', err.message, 'error');
  }
}

// ==================== เริ่มต้นแอปพลิเคชัน ====================
document.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  await checkAuth();
  navigateTo('shop');
  if (currentUser) loadCart();
  refreshIcons();
});
