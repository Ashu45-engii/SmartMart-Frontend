    const API_URL = 'https://smartmart-backend-keha.onrender.com';
    const VALID_STAFF_IDS = ['STAFF-001', 'STAFF-002', 'STAFF-003', 'MGR-001'];
    const USERS_KEY = 'smartmart_users';
    const SESSION_KEY = 'smartmart_session';
    let currentRole = 'customer';
    let currentUser = null;
    let authMode = 'login';
    function getUsers() {
      try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
      catch { return {}; }
    }
    function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
    function getSession() {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
      catch { return null; }
    }
    function saveSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
    function clearSession() { localStorage.removeItem(SESSION_KEY); }
    function setRole(role) {
      currentRole = role;
      document.getElementById('role-btn-customer').classList.toggle('active', role === 'customer');
      document.getElementById('role-btn-staff').classList.toggle('active', role === 'staff');
      document.getElementById('staff-id-login-field').style.display = role === 'staff' ? 'block' : 'none';
      document.getElementById('staff-id-signup-field').style.display = role === 'staff' ? 'block' : 'none';
      updateDemoHint();
    }
    function updateDemoHint() {
      const hint = document.getElementById('demo-hint');
      if (currentRole === 'staff') {
        
      }
    }
    function setAuthMode(mode) {
      authMode = mode;
      document.getElementById('login-form').style.display = mode === 'login' ? 'block' : 'none';
      document.getElementById('signup-form').style.display = mode === 'signup' ? 'block' : 'none';
      document.getElementById('pill-login').classList.toggle('active', mode === 'login');
      document.getElementById('pill-signup').classList.toggle('active', mode === 'signup');
      document.getElementById('auth-switch-text').textContent = mode === 'login' ? "Don't have an account?" : 'Already have an account?';
      document.getElementById('auth-switch-link').textContent = mode === 'login' ? 'Sign Up' : 'Sign In';
      const show = currentRole === 'staff';
      document.getElementById('staff-id-login-field').style.display = show ? 'block' : 'none';
      document.getElementById('staff-id-signup-field').style.display = show ? 'block' : 'none';
      clearAuthErrors();
    }
    function toggleAuthMode() {
      setAuthMode(authMode === 'login' ? 'signup' : 'login');
    }
    function clearAuthErrors() {
      ['login-error', 'signup-error', 'staff-login-error', 'staff-signup-error'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.style.display = 'none'; el.textContent = ''; }
      });
    }
    function showError(id, msg) {
      const el = document.getElementById(id);
      if (el) { el.textContent = msg; el.style.display = 'block'; }
    }
    async function handleLogin() {
  clearAuthErrors();

  const email =
    document.getElementById('login-email').value.trim();

  const pass =
    document.getElementById('login-password').value;

  if (!email || !pass) {
    showError(
      'login-error',
      'Please fill in all fields.'
    );
    return;
  }

  const loginBtn =
    document.getElementById('btn-login');

  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in…';

  try {
    const userCredential =
      await auth.signInWithEmailAndPassword(
        email,
        pass
      );

    const user = userCredential.user;

    console.log(user.providerData);
console.log(user.emailVerified);

    await user.reload();


await user.reload();

const isGoogleUser =
  user.providerData.some(
    p => p.providerId === 'google.com'
  );

if (!user.emailVerified && !isGoogleUser) {
  showError(
    'login-error',
    'Please verify your email first.'
  );
  await auth.signOut();
  return;
}

    

    currentUser = {
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      role: 'customer'
    };

    localStorage.setItem(
      'currentUser',
      JSON.stringify(currentUser)
    );

    saveSession({
      user: currentUser
    });

    goToCustomer();

  } catch (err) {
    console.error(err);

    showError(
      'login-error',
      err.message || 'Login failed.'
    );
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign In';
  }
}
    async function handleSignup() {
  clearAuthErrors();

  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const pass = document.getElementById('signup-password').value;

  if (!name || !email || !pass) {
    showError('signup-error', 'Please fill in all fields.');
    return;
  }

  if (pass.length < 6) {
    showError('signup-error', 'Password must be at least 6 characters.');
    return;
  }

  const signupBtn = document.getElementById('btn-signup');
  signupBtn.disabled = true;
  signupBtn.textContent = 'Creating account…';

  try {
    const userCredential =
      await auth.createUserWithEmailAndPassword(email, pass);

    const user = userCredential.user;

    await user.updateProfile({
      displayName: name
    });

    await db.collection('users')
      .doc(user.uid)
      .set({
        uid: user.uid,
        name,
        email,
        role: currentRole,
        provider: 'password',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

    await user.sendEmailVerification();
    toast(
  'Verification email sent! Please check your inbox and spam folder.'
);
    

    await auth.signOut();

    toast('Verification email sent. Please verify your email.');

    setAuthMode('login');

  } 
  catch (err) {
  console.error(err);

  if (err.code === 'auth/too-many-requests') {
    toast(
      'Verification email may have been sent. Please check your inbox and spam folder.'
    );

    setAuthMode('login');
    return;
  }

  showError(
    'signup-error',
    err.message || 'Signup failed.'
  );
  
  } 
  finally {
    signupBtn.disabled = false;
    signupBtn.textContent = 'Create Account';
  }
}
    function logout() {
      stopScan();
      clearSession();
      localStorage.removeItem('smartmart_token');
      currentUser = null;
      cart = [];
      renderCart();
      showScreen('auth-screen');
      toast('Logged out successfully');
    }
    function showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      const el = document.getElementById(id);
      if (el) el.classList.add('active');
    }
    function switchCustomerTab(tab) {
      ['scan', 'gallery', 'history'].forEach(t => {
        const tabEl = document.getElementById(`c-tab-${t}`);
        const viewEl = document.getElementById(`c-view-${t}`);
        if (tabEl) tabEl.classList.toggle('active', t === tab);
        if (viewEl) viewEl.classList.toggle('active', t === tab);
      });
      if (tab === 'history') {
        renderCustomerHistory();
      }
    }
    function renderCustomerHistory() {
      const list = document.getElementById('customer-history-list');
      if (!list) return;
      const liveCarts = getLiveCarts();
      const myCarts = Object.entries(liveCarts)
        .map(([id, data]) => ({ id, ...data }))
        .filter(c => currentUser && c.user === currentUser.name)
        .sort((a, b) => b.time - a.time);
      if (myCarts.length === 0) {
        list.innerHTML = `<div style="text-align:center; padding: 40px 20px; color: var(--slate-2); font-size: 13px;">No past invoices found.<br>Start scanning items to create your first bill!</div>`;
        return;
      }
      list.innerHTML = myCarts.map(c => `
        <div class="history-card" style="cursor:pointer;" onclick="showHistoryInvoice('${c.id}')">
          <div class="history-card-header">
            <div>
              <div class="history-card-id">${c.id}</div>
              <div class="history-card-date">${new Date(c.time).toLocaleString()}</div>
            </div>
            <div class="history-card-status ${c.status}">${c.status}</div>
          </div>
          <div class="history-card-body">
            <div class="history-card-items">${c.items.reduce((s, i) => s + i.qty, 0)} items</div>
            <div class="history-card-total">₹${c.total.toFixed(2)}</div>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;padding-top:10px;border-top:1px solid var(--border);margin-top:10px;font-size:12px;font-weight:700;color:var(--electric);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            View Invoice
          </div>
        </div>
      `).join('');
    }
    function renderCustomerGallery() {
      const grid = document.getElementById('customer-gallery-grid');
      if (!grid) return;
      grid.innerHTML = PRODUCTS.map(p => `
        <div class="gallery-item">
          <img src="${p.image}" class="gallery-icon" style="width: 100%; height: 120px; object-fit: cover; border-radius: 12px; margin-bottom: 12px;" onerror="this.src='https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop'">
          <div class="gallery-name">${p.name}</div>
          <div class="gallery-price">₹${p.price}</div>
          <button class="gallery-add-btn" onclick="showProductOverview(PRODUCTS.find(x=>x.id==='${p.id}'))">Add to Cart</button>
        </div>
      `).join('');
    }
    function goToCustomer() {
      cart = [];
      sessionId = 'CART-' + Math.floor(1000 + Math.random() * 9000);
      document.getElementById('session-chip').textContent = 'Session #' + sessionId.split('-')[1];
      renderCart();
      renderCustomerGallery();
      switchCustomerTab('scan');
      showScreen('customer-screen');
      toast(`Welcome, ${currentUser.name}!`);
    }
    function goToStaff() {
      document.getElementById('staff-user-info').textContent = `${currentUser.name} · ${currentUser.email}`;
      renderActivityFeed();
      renderCashierQueue();
      renderSecurityLog();
      renderStaffCatalog();
      showScreen('staff-screen');
      toast(`Welcome, ${currentUser.name}!`);
    }
    let cart = [];
    let sessionId = 'CART-0000';
    const PRODUCTS = [
      { id: 'P001', name: 'Amul Butter 100g', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/butter/q/g/l/-original-imahjzdgdszunawp.jpeg?q=90', price: 55 },
      { id: 'P002', name: 'Parle-G Biscuits', image: 'https://rukminim1.flixcart.com/image/1536/1536/khkvukw0/cookie-biscuit/j/9/v/800-g-original-gluco-biscuits-parle-original-imafxk72gm4bjvgd.jpeg?q=90', price: 20 },
      { id: 'P003', name: 'Whole Wheat Flour 5kg', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/flour/l/0/x/-original-imahjyxykynxzfg8.jpeg?q=90', price: 265 },
      { id: 'P004', name: 'Instant Noodles 4pk', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/noodle/a/k/q/-original-imahf5e2hfvqtyyf.jpeg?q=90', price: 72 },
      { id: 'P005', name: 'Tata Salt 1kg', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/salt/s/p/b/-original-imah6zvy6p9uwhne.jpeg?q=90', price: 24 },
      { id: 'P006', name: 'Orange Juice 1L', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/drinks-juice/0/u/q/-original-imahndx9yycqrj77.jpeg?q=90', price: 115 },
      { id: 'P007', name: "Lay's Classic Chips", image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/chips/8/f/d/-original-imahn3u8m2zkdhzu.jpeg?q=90', price: 20 },
      { id: 'P008', name: 'Hand Wash 250ml', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/hand-wash-sanitizer/x/k/z/-original-imah2yrjfhfvhmkd.jpeg?q=90', price: 95 },
      { id: 'P009', name: 'Cheese Slices', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/cheese/a/t/k/-original-imaheawu8hq3zzhh.jpeg?q=90', price: 99 },
      { id: 'P010', name: 'Chocolate Bar', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/chocolate/l/u/c/-original-imah5f7qc63gjsyw.jpeg?q=90', price: 42 },
      { id: 'P011', name: 'Coca-Cola 600ml', image: 'https://rukminim1.flixcart.com/image/1536/1536/l186t8w0/aerated-drink/p/a/q/-original-imagcuhgypwgyrgz.jpeg?q=90', price: 40 },
      { id: 'P012', name: 'Dark Fantasy Cookies', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/cookie-biscuit/n/t/9/120-bourbon-1-sunfeast-dark-fantasy-original-imah8ezwucf6wr9g.jpeg?q=90', price: 35 },
      { id: 'P013', name: 'Laundry Detergent', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/laundry-detergent/5/x/l/-original-imahhe7cxfghezhu.jpeg?q=90', price: 180 },
      { id: 'P014', name: 'Fresh Apples (1kg)', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/fruit/n/o/e/-original-imah2wxjhjvfmhuf.jpeg?q=90', price: 150 },
      { id: 'P015', name: 'Full Cream Milk 1L', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/milk/v/y/k/500-gold-pouch-plain-amul-original-imah2hrgfkuanznh.jpeg?q=90', price: 60 },
      { id: 'P016', name: 'Brown Eggs (6pc)', image: 'https://images.pexels.com/photos/162712/egg-white-food-protein-162712.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop', price: 75 },
      { id: 'P017', name: 'Peanut Butter 500g', image: 'https://rukminim1.flixcart.com/image/1536/1536/xif0q/jam-spread/d/u/3/350-dark-chocolate-peanut-butter-crunchy-jar-1-nut-butter-original-imahz4ta5faq5ggg.jpeg?q=90', price: 250 },
    ];
    function initDemoProducts() {
      const shelf = document.getElementById('demo-shelf');
      const datalist = document.getElementById('product-suggestions');
      shelf.innerHTML = PRODUCTS.slice(0, 5).map(p => `
    <div class="demo-item-chip" onclick="addToCartById('${p.id}')">
      <img src="${p.image}" style="width: 16px; height: 16px; border-radius: 4px; margin-right: 4px; vertical-align: middle;"> ${p.name.split(' ')[0]}
    </div>
  `).join('');
      datalist.innerHTML = PRODUCTS.map(p => `<option value="${p.name}">`).join('');
    }
    function renderStaffCatalog() {
      const grid = document.getElementById('staff-catalog-grid');
      if (!grid) return;
      grid.innerHTML = PRODUCTS.map(p => `
        <div class="s-catalog-item" onclick="openQRPreview('${p.id}', '${p.name}')">
          <img src="${p.image}" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover; margin-bottom: 8px;">
          <div style="font-weight: 700; color: var(--text); font-size: 12px; text-align: center;">${p.name}</div>
          <div style="font-family: 'IBM Plex Mono';">ID: ${p.id}</div>
        </div>
      `).join('');
    }
    function handleManualAdd() {
      const input = document.getElementById('manual-input');
      const val = input.value.trim().toLowerCase();
      if (!val) return;
      const product = PRODUCTS.find(p => p.id.toLowerCase() === val || p.name.toLowerCase().includes(val));
      if (product) {
        showProductOverview(product);
        input.value = '';
      } else {
        toast('Product not found');
      }
    }
    function addToCartById(id) {
      const product = PRODUCTS.find(p => p.id === id);
      if (product) addToCart(product);
    }
    function showManualQR() {
      const input = document.getElementById('manual-input');
      const val = input.value.trim();
      if (!val) { toast('Enter a Product ID or name first'); return; }
      const product = PRODUCTS.find(p => p.id.toLowerCase() === val.toLowerCase() || p.name.toLowerCase().includes(val.toLowerCase()));
      if (product) {
        openQRPreview(product.id, product.name);
      } else {
        openQRPreview(val, 'Custom Test Code');
      }
    }
    function openQRPreview(id, name) {
      document.getElementById('qr-preview-title').textContent = name;
      document.getElementById('qr-preview-id').textContent = id;
      const display = document.getElementById('test-qr-display');
      display.innerHTML = '';
      new QRCode(display, {
        text: id,
        width: 180,
        height: 180,
        colorDark: "#2C2C2C",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
      document.getElementById('qr-preview-modal').classList.add('visible');
    }
    function closeQRPreview() {
      document.getElementById('qr-preview-modal').classList.remove('visible');
    }
    function getTotal() {
      return cart.reduce((s, i) => s + i.price * i.qty, 0);
    }
    function renderCart() {
      console.log("Cart in renderCart:", cart);
  console.log("Total in renderCart:", getTotal());
      const container = document.getElementById('cart-items');
      const empty = document.getElementById('cart-empty');
      const footer = document.getElementById('cart-checkout-bar');
      const totalChip = document.getElementById('total-chip');
      const totalDisplay = document.getElementById('cart-total-display');
      const countEl = document.getElementById('item-count');
      const total = getTotal();
      totalChip.textContent = '₹' + total.toFixed(2);
      const totalItems = cart.reduce((s, i) => s + i.qty, 0);
      countEl.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''} scanned`;
      if (cart.length === 0) {
        empty.style.display = 'block';
        footer.style.display = 'none';
        Array.from(container.children).forEach(c => { if (c !== empty) c.remove(); });
        return;
      }
      empty.style.display = 'none';
      footer.style.display = 'block';
      totalDisplay.textContent = '₹' + total.toFixed(2);
      Array.from(container.children).forEach(c => { if (c !== empty) c.remove(); });
      cart.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'c-item';
        row.id = `cart-row-${item.id}`;
        row.innerHTML = `
      <img src="${item.image}" class="c-item-icon" style="object-fit: cover; border: none;">
      <div class="c-item-info">
        <div class="c-item-name">${item.name}</div>
        <div class="c-item-price">₹${item.price} each</div>
      </div>
      <div class="c-item-controls">
        <button class="qty-ctrl minus" onclick="changeQty('${item.id}', -1)">−</button>
        <span class="qty-label">${item.qty}</span>
        <button class="qty-ctrl plus" onclick="changeQty('${item.id}', 1)">+</button>
      </div>
      <div class="c-item-total">₹${(item.price * item.qty).toFixed(2)}</div>`;
        container.insertBefore(row, empty);
      });
    }
    function changeQty(id, delta) {
      const idx = cart.findIndex(i => i.id === id);
      if (idx === -1) return;
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      renderCart();
    }
    let html5QrCode = null;
    let scannerRunning = false;
    function startScan() {
      if (scannerRunning) return;
      document.getElementById('scanner-idle-overlay').style.display = 'none';
      document.getElementById('qr-reader').style.display = 'block';
      document.getElementById('active-corners').style.display = 'block';
      document.getElementById('active-scan-line').style.display = 'block';
      document.getElementById('btn-stop-scan').classList.add('visible');
      document.getElementById('btn-start-scan').style.opacity = '0.5';
      document.getElementById('btn-start-scan').disabled = true;
      html5QrCode = new Html5Qrcode('qr-reader');
      const scanConfig = {
        fps: 15,
        qrbox: { width: 200, height: 200 },
        aspectRatio: 1.0,
        formatsToSupport: [ Html5QrcodeSupportedFormats.QR_CODE ]
      };
      html5QrCode.start(
        { facingMode: 'environment' },
        scanConfig,
        onQRCodeScanned,
        () => {}
      ).then(() => {
        scannerRunning = true;
        toast('Camera started — scan a QR code');
      }).catch(() => {
        Html5Qrcode.getCameras().then(cameras => {
          if (cameras && cameras.length > 0) {
            const cameraId = cameras[cameras.length - 1].id; 
            html5QrCode.start(
              cameraId,
              scanConfig,
              onQRCodeScanned,
              () => {}
            ).then(() => {
              scannerRunning = true;
              toast('Camera started — scan a QR code');
            }).catch(() => {
              resetScannerUI();
              toast('Camera unavailable — use Browse tab or Manual Entry');
            });
          } else {
            resetScannerUI();
            toast('No camera found — use Browse tab or Manual Entry');
          }
        }).catch(() => {
          resetScannerUI();
          toast('Camera permission denied — use Browse tab or Manual Entry');
        });
      });
    }
    function stopScan() {
      if (!scannerRunning && !html5QrCode) return;
      if (html5QrCode && scannerRunning) {
        html5QrCode.stop().then(() => {
          html5QrCode.clear();
          html5QrCode = null;
          scannerRunning = false;
        }).catch(() => {
          html5QrCode = null;
          scannerRunning = false;
        });
      } else {
        html5QrCode = null;
        scannerRunning = false;
      }
      resetScannerUI();
      toast('Camera stopped');
    }
    function resetScannerUI() {
      document.getElementById('scanner-idle-overlay').style.display = 'flex';
      document.getElementById('qr-reader').style.display = 'none';
      document.getElementById('active-corners').style.display = 'none';
      document.getElementById('active-scan-line').style.display = 'none';
      document.getElementById('btn-stop-scan').classList.remove('visible');
      document.getElementById('btn-start-scan').style.opacity = '1';
      document.getElementById('btn-start-scan').disabled = false;
    }
    let lastScannedCode = '';
    let lastScanTime = 0;
    function onQRCodeScanned(decodedText) {
      const now = Date.now();
      if (decodedText === lastScannedCode && now - lastScanTime < 2500) return;
      lastScannedCode = decodedText;
      lastScanTime = now;
      let product = PRODUCTS.find(p => decodedText.includes(p.id));
      if (!product) product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
      showProductOverview(product);
      const viewport = document.getElementById('scanner-viewport');
      viewport.classList.add('qr-success-flash');
      setTimeout(() => viewport.classList.remove('qr-success-flash'), 600);
    }
    function demoScan() {
      const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
      showProductOverview(product);
    }
    let pendingProduct = null;
    let pendingQty = 1;
    function showProductOverview(product) {
      pendingProduct = product;
      pendingQty = 1;
      document.getElementById('po-image').src = product.image;
      document.getElementById('po-name').textContent = product.name;
      document.getElementById('po-id').textContent = product.id;
      document.getElementById('po-price').textContent = '₹' + product.price.toFixed(2);
      updateProductOverview();
      document.getElementById('product-overview-modal').classList.add('visible');
    }
    function updateProductOverview() {
      document.getElementById('po-qty').textContent = pendingQty;
      document.getElementById('po-total').textContent = '₹' + (pendingProduct.price * pendingQty).toFixed(2);
    }
    function changePOQty(delta) {
      pendingQty += delta;
      if (pendingQty < 1) pendingQty = 1;
      updateProductOverview();
    }
    function closeProductOverview() {
      document.getElementById('product-overview-modal').classList.remove('visible');
      pendingProduct = null;
      lastScannedCode = '';
    }
    function confirmProductOverview() {
      if (!pendingProduct) return;
      const existing = cart.find(i => i.id === pendingProduct.id);
      if (existing) {
        existing.qty += pendingQty;
      } else {
        cart.push({ ...pendingProduct, qty: pendingQty });
      }
      renderCart();
      toast(`Added ${pendingQty}x ${pendingProduct.name}`);
      closeProductOverview();
    }
    function addToCart(product) {
      console.log("Product being added:", product);
      const existing = cart.find(i => i.id === product.id);
      if (existing) { existing.qty++; }
      else { cart.push({ ...product, qty: 1 }); }
      renderCart();
      toast(`Added: ${product.name}`);
    }
    let selectedPayMethod = 'upi';
    let lastPaymentId = '';
    function showCheckoutModal() {
  if (cart.length === 0) {
    toast('Cart is empty!');
    return;
  }

  console.log("Cart Data:", cart);
  console.log("Total:", getTotal());

  document.getElementById('modal-total-amount').textContent =
    '₹' + getTotal().toFixed(2);

  selectPayMethod('upi');
  generateModalQR();
  document.getElementById('checkout-modal').classList.add('visible');
}
    function closeCheckoutModal() {
      document.getElementById('checkout-modal').classList.remove('visible');
    }
    function selectPayMethod(method) {
      selectedPayMethod = method;
      document.getElementById('pay-upi').classList.toggle('active', method === 'upi');
      document.getElementById('pay-cash').classList.toggle('active', method === 'cash');
      document.getElementById('upi-area').style.display = method === 'upi' ? 'block' : 'none';
    }
    function generateModalQR() {
      const qrDiv = document.getElementById('modal-qr');
      qrDiv.innerHTML = '';
      new QRCode(qrDiv, {
        text: `upi://pay?pa=smartmart@upi&pn=SmartMart&am=${getTotal().toFixed(2)}&tn=${sessionId}`,
        width: 160, height: 160,
        colorDark: '#1e293b', colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    }
    const LIVE_CARTS_KEY = 'smartmart_live_carts';
    function getLiveCarts() {
      try { return JSON.parse(localStorage.getItem(LIVE_CARTS_KEY)) || {}; }
      catch { return {}; }
    }
    function saveLiveCarts(carts) {
      localStorage.setItem(LIVE_CARTS_KEY, JSON.stringify(carts));
    }
    async function confirmPayment() {
      const confirmBtn = document.getElementById('btn-confirm-payment');
      const cancelBtn = document.getElementById('btn-cancel-payment');
      const originalText = confirmBtn.textContent;
      if (selectedPayMethod === 'upi') {
  confirmBtn.disabled = true;
  cancelBtn.disabled = true;
  confirmBtn.innerHTML = 'Redirecting to Payment...';

  try {
  console.log("Payment Total:", getTotal());
  // if (window.Android) {
//     window.Android.startPayment(
//         getTotal().toString()
//     );
//     return;
// }



  await payNow(getTotal());

  confirmBtn.style.background = 'var(--green)';
  confirmBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Payment Successful';

  await new Promise(r => setTimeout(r, 800));

} catch (err) {
  confirmBtn.disabled = false;
  cancelBtn.disabled = false;
  confirmBtn.textContent = originalText;
  alert('Payment cancelled.');
  return;
}
}
      confirmBtn.disabled = false;
      cancelBtn.disabled = false;
      confirmBtn.textContent = originalText;
      confirmBtn.style.background = ''; 
      closeCheckoutModal();
      stopScan();
      const billNo = 'SM' + Math.floor(Math.random() * 900000 + 100000) + '-' + Math.floor(Math.random() * 9000 + 1000);
      const cartData = {
        status: selectedPayMethod === 'upi' ? 'paid' : 'pending',
        items: [...cart],
        time: Date.now(),
        total: getTotal(),
        user: currentUser ? currentUser.name : 'Guest',
        billNo: billNo,
        payMethod: selectedPayMethod
      };
      const liveCarts = getLiveCarts();
      liveCarts[sessionId] = cartData;
      saveLiveCarts(liveCarts);
      try {
        const token = localStorage.getItem('smartmart_token');
        await fetch(`${API_URL}/api/carts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            sessionId,
            items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
            total: getTotal(),
            status: cartData.status,
            user: cartData.user,
            billNo: billNo,
            payMethod: selectedPayMethod
          })
        });
      } catch (err) {
        console.warn('Cart sync to Firebase failed (offline?):', err.message);
      }
      showInvoice(selectedPayMethod, billNo);
    }
    function showInvoice(method, existingBillNo) {
      const now = new Date();
      const billNo = existingBillNo || 'SM' + Math.floor(Math.random() * 900000 + 100000) + '-' + Math.floor(Math.random() * 9000 + 1000);
      const total = getTotal();
      const taxable = total / 1.12; 
      const gst6 = taxable * 0.06;  
      const totalQty = cart.reduce((s, i) => s + i.qty, 0);
      document.getElementById('receipt-bill-no').textContent = billNo;
      document.getElementById('receipt-date-time').textContent = now.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      document.getElementById('receipt-session').textContent = sessionId;
      document.getElementById('receipt-customer').textContent = currentUser ? currentUser.name : 'Guest';
      document.getElementById('receipt-item-count').textContent = cart.length;
      document.getElementById('receipt-qty-total').textContent = totalQty;
      document.getElementById('receipt-grand-total').textContent = total.toFixed(2);
      document.getElementById('receipt-session-barcode').textContent = sessionId;
      document.getElementById('receipt-items-table').innerHTML = cart.map((i, idx) => `
        <div style="display:grid; grid-template-columns:1fr 30px 55px 55px; gap:2px; font-size:10px; color:#2B2B2B; padding:3px 0; border-bottom:1px dotted #EEE;">
          <span style="overflow:hidden; white-space:nowrap; text-overflow:ellipsis;">${idx + 1}) ${i.name}</span>
          <span style="text-align:center;">${i.qty}</span>
          <span style="text-align:right;">₹${i.price.toFixed(2)}</span>
          <span style="text-align:right; font-weight:700;">₹${(i.price * i.qty).toFixed(2)}</span>
        </div>`).join('');
      const taxable1 = taxable * 0.3; const gst1 = taxable1 * 0.06;
      const taxable2 = taxable * 0.7; const gst2 = taxable2 * 0.06;
      document.getElementById('receipt-gst-table').innerHTML = `
        <div style="display:grid; grid-template-columns:20px 1fr 40px 40px 60px; gap:2px; font-size:9px; color:#2B2B2B; padding:2px 0;">
          <span>1</span><span>₹${taxable1.toFixed(2)}</span><span style="text-align:right;">₹${gst1.toFixed(2)}</span><span style="text-align:right;">₹${gst1.toFixed(2)}</span><span style="text-align:right;">₹${(taxable1 + gst1 + gst1).toFixed(2)}</span>
        </div>
        <div style="display:grid; grid-template-columns:20px 1fr 40px 40px 60px; gap:2px; font-size:9px; color:#2B2B2B; padding:2px 0;">
          <span>2</span><span>₹${taxable2.toFixed(2)}</span><span style="text-align:right;">₹${gst2.toFixed(2)}</span><span style="text-align:right;">₹${gst2.toFixed(2)}</span><span style="text-align:right;">₹${(taxable2 + gst2 + gst2).toFixed(2)}</span>
        </div>`;
      document.getElementById('gst-taxable-total').textContent = `₹${taxable.toFixed(2)}`;
      document.getElementById('gst-cgst-total').textContent = `₹${gst6.toFixed(2)}`;
      document.getElementById('gst-sgst-total').textContent = `₹${gst6.toFixed(2)}`;
      document.getElementById('gst-grand').textContent = `₹${total.toFixed(2)}`;
      document.getElementById('receipt-pay-method').textContent =
  method === 'upi'
    ? 'Online Payment (Razorpay)'
    : 'Cash Payment';
    document.getElementById('receipt-payment-status').textContent =
  method === 'upi'
    ? '✓ Payment Successful'
    : 'Payment Pending';

document.getElementById(
  'receipt-transaction-id'
).textContent =
  method === 'upi'
    ? `Transaction ID: ${lastPaymentId}`
    : '';
      document.getElementById('receipt-pay-amount').textContent = `₹${total.toFixed(2)} /-`;
      const qrDiv = document.getElementById('exit-qr');
      qrDiv.innerHTML = '';
      new QRCode(qrDiv, {
        text: `SMARTMART:EXIT:${sessionId}:${billNo}:${method === 'upi' ? 'PAID' : 'CASH'}`,
        width: 120, height: 120,
        colorDark: '#2B2B2B', colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
      const badge = document.getElementById('pay-status-badge');
      badge.innerHTML = method === 'upi'
        ? `<div class="invoice-status-badge badge-paid"><div class="pulse-dot" style="background:var(--green);"></div>Paid via UPI — Ready to Exit</div>`
        : `<div class="invoice-status-badge badge-unpaid"><div class="pulse-dot" style="background:#f59e0b;"></div>Unpaid — Show at Cash Counter</div>`;
      showScreen('invoice-screen');
    }
    function showHistoryInvoice(id) {
      const liveCarts = getLiveCarts();
      const data = liveCarts[id];
      if (!data) return;
      const originalCart = [...cart];
      const originalSessionId = sessionId;
      cart = data.items;
      sessionId = id;
      const billNo = data.billNo || 'SM' + Math.floor(Math.random() * 900000 + 100000) + '-' + Math.floor(Math.random() * 9000 + 1000);
      const method = data.payMethod || (data.status === 'paid' ? 'upi' : 'cash');
      showInvoice(method, billNo);
      cart = originalCart;
      sessionId = originalSessionId;
    }
    function goToCustomerHistory() {
      goToCustomer();
      switchCustomerTab('history');
    }
    function confirmExit() {
      toast('Have a great day! Please show this to the guard.');
    }
    function switchStaffTab(tab) {
      ['overview', 'cashier', 'security'].forEach(t => {
        document.getElementById(`s-tab-${t}`).classList.toggle('active', t === tab);
        document.getElementById(`s-panel-${t}`).classList.toggle('active', t === tab);
      });
    }
    function cashierDemo(cartId) {
      document.getElementById('cashier-input').value = cartId;
      cashierLookup();
    }
    function cashierLookup() {
      const val = document.getElementById('cashier-input').value.trim().toUpperCase();
      const liveCarts = getLiveCarts();
      const data = liveCarts[val];
      const result = document.getElementById('cashier-result');
      const empty = document.getElementById('cashier-empty');
      if (!data) {
        result.classList.remove('visible');
        empty.classList.add('visible');
        empty.textContent = `Cart "${val}" not found in live system.`;
        return;
      }
      empty.classList.remove('visible');
      result.classList.add('visible');
      const total = data.total;
      document.getElementById('cashier-total').textContent = '₹' + total.toFixed(2);
      const badge = document.getElementById('cashier-status-badge');
      badge.className = 'invoice-status-badge ' + (data.status === 'paid' ? 'badge-paid' : 'badge-unpaid');
      badge.innerHTML = data.status === 'paid'
        ? `<div class="pulse-dot" style="background:var(--green);"></div>Paid via UPI`
        : `<div class="pulse-dot" style="background:var(--amber);"></div>Pending Cash`;
      const list = document.getElementById('cashier-cart-list');
      list.innerHTML = data.items.map(i => `
    <div class="staff-item-row">
      <div class="staff-item-info">
        <span style="font-size:20px;"><img src="${i.image}" style="width: 24px; height: 24px; border-radius: 4px; object-fit: cover; vertical-align: middle;"></span>
        <div>
          <div class="staff-item-name">${i.name}</div>
          <div class="staff-item-qty">Qty: ${i.qty}</div>
        </div>
      </div>
      <div class="staff-item-price">₹${(i.price * i.qty).toFixed(2)}</div>
    </div>`).join('');
    }
    function completeCashPayment() {
      const val = document.getElementById('cashier-input').value.trim().toUpperCase();
      const liveCarts = getLiveCarts();
      if (liveCarts[val]) {
        liveCarts[val].status = 'paid';
        saveLiveCarts(liveCarts);
      }
      document.getElementById('cashier-input').value = '';
      document.getElementById('cashier-result').classList.remove('visible');
      document.getElementById('cashier-empty').classList.add('visible');
      document.getElementById('cashier-empty').textContent = 'No cart loaded. Enter a Cart ID above.';
      const stat = document.getElementById('stat-cleared');
      const pend = document.getElementById('stat-pending');
      stat.textContent = parseInt(stat.textContent) + 1;
      pend.textContent = Math.max(0, parseInt(pend.textContent) - 1);
      renderActivityFeed();
      renderCashierQueue();
      toast('Cash collected! Cart marked as paid.');
    }
    function securityDemo(cartId) {
      document.getElementById('security-input').value = cartId;
      securityLookup();
    }
    function securityLookup() {
      const val = document.getElementById('security-input').value.trim().toUpperCase();
      const liveCarts = getLiveCarts();
      const data = liveCarts[val];
      const result = document.getElementById('security-result');
      const empty = document.getElementById('security-empty');
      if (!data) {
        result.classList.remove('visible');
        empty.classList.add('visible');
        empty.textContent = `Cart "${val}" not found in live system.`;
        return;
      }
      empty.classList.remove('visible');
      result.classList.add('visible');
      const shuffled = [...data.items].sort(() => 0.5 - Math.random());
      const check = shuffled.slice(0, Math.min(2, shuffled.length));
      document.getElementById('spot-check-items').innerHTML = check.map(i => `
    <div class="spot-check-card">
      <img src="${i.image}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;">
      <div>
        <div style="font-size:14px;font-weight:700;color:var(--text);">${i.name}</div>
        <div style="font-size:12px;color:var(--amber);">Qty: ${i.qty} · ₹${(i.price * i.qty).toFixed(2)}</div>
      </div>
      <div class="spot-check-chip">CHECK</div>
    </div>`).join('');
    }
    function allowExit() {
      const val = document.getElementById('security-input').value.trim().toUpperCase();
      document.getElementById('security-input').value = '';
      document.getElementById('security-result').classList.remove('visible');
      document.getElementById('security-empty').classList.add('visible');
      document.getElementById('security-empty').textContent = 'No cart loaded. Enter a Cart ID to verify.';
      const stat = document.getElementById('stat-sessions');
      stat.textContent = parseInt(stat.textContent) + 1;
      toast('Customer verified — exit allowed.');
      if (val) addSecLog(val, 'allowed');
    }
    function flagCart() {
      const val = document.getElementById('security-input').value.trim().toUpperCase();
      document.getElementById('security-input').value = '';
      document.getElementById('security-result').classList.remove('visible');
      document.getElementById('security-empty').classList.add('visible');
      document.getElementById('security-empty').textContent = 'No cart loaded. Enter a Cart ID to verify.';
      toast('Cart flagged — supervisor notified.');
      if (val) addSecLog(val, 'flagged');
    }
    function timeAgo(ms) {
      const seconds = Math.floor((Date.now() - ms) / 1000);
      if (seconds < 60) return `${seconds}s ago`;
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      return `${hours}h ago`;
    }
    function getLiveFeedData() {
      const liveCarts = getLiveCarts();
      return Object.keys(liveCarts).map(id => {
        const c = liveCarts[id];
        return {
          id: id,
          timeText: timeAgo(c.time),
          timeValue: c.time,
          status: c.status,
          total: c.total,
          items: c.items.reduce((s, i) => s + i.qty, 0)
        };
      }).sort((a, b) => b.timeValue - a.timeValue); 
    }
    function renderActivityFeed() {
      const feed = document.getElementById('activity-feed');
      const feedData = getLiveFeedData();
      if (feedData.length === 0) {
        feed.innerHTML = '<div style="padding:20px;text-align:center;color:var(--slate-2);font-size:13px;">No active sessions yet. Log in as a customer to create one!</div>';
        return;
      }
      feed.innerHTML = feedData.map(f => `
    <div class="feed-row">
      <div class="feed-icon" style="background:${f.status === 'paid' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)'};">
        ${f.status === 'paid' ? '✅' : '⏳'}
      </div>
      <div class="feed-meta">
        <div class="feed-id">${f.id}</div>
        <div class="feed-detail">${f.items} items · ${f.timeText}</div>
      </div>
      <div class="feed-right">
        <div class="feed-amount">₹${f.total.toFixed(2)}</div>
        <div class="feed-status" style="color:${f.status === 'paid' ? 'var(--green)' : 'var(--amber)'};">
          ${f.status === 'paid' ? 'Paid' : 'Pending'}
        </div>
      </div>
    </div>`).join('');
    }
    function renderCashierQueue() {
      const el = document.getElementById('cashier-queue');
      const pending = getLiveFeedData().filter(f => f.status === 'pending');
      if (pending.length === 0) {
        el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--slate-2);font-size:13px;">No pending cash payments.</div>';
        return;
      }
      el.innerHTML = pending.map(f => `
    <div class="feed-row" style="cursor:pointer;" onclick="cashierDemo('${f.id}')">
      <div class="feed-icon" style="background:rgba(245,158,11,0.1);">⏳</div>
      <div class="feed-meta">
        <div class="feed-id">${f.id}</div>
        <div class="feed-detail">${f.items} items · Awaiting cash</div>
      </div>
      <div class="feed-right">
        <div class="feed-amount">₹${f.total.toFixed(2)}</div>
        <div class="feed-status" style="color:var(--amber);">Cash Due</div>
      </div>
    </div>`).join('');
    }
    const SEC_LOG_KEY = 'smartmart_sec_log';
    function getSecLog() {
      try { return JSON.parse(localStorage.getItem(SEC_LOG_KEY)) || []; }
      catch { return []; }
    }
    function addSecLog(id, verdict) {
      const log = getSecLog();
      log.unshift({ id, verdict, time: Date.now() });
      if (log.length > 20) log.pop();
      localStorage.setItem(SEC_LOG_KEY, JSON.stringify(log));
      renderSecurityLog();
    }
    function renderSecurityLog() {
      const el = document.getElementById('security-log');
      const log = getSecLog();
      if (log.length === 0) {
        el.innerHTML = '<div style="padding:20px;text-align:center;color:var(--slate-2);font-size:13px;">No recent security checks.</div>';
        return;
      }
      el.innerHTML = log.map(r => `
    <div class="feed-row">
      <div class="feed-icon" style="background:${r.verdict === 'allowed' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'};">
        ${r.verdict === 'allowed' ? '✅' : '⚑'}
      </div>
      <div class="feed-meta">
        <div class="feed-id">${r.id}</div>
        <div class="feed-detail">${timeAgo(r.time)}</div>
      </div>
      <div class="feed-right">
        <div class="feed-status" style="color:${r.verdict === 'allowed' ? 'var(--green)' : 'var(--red)'};">
          ${r.verdict === 'allowed' ? 'Allowed' : 'Flagged'}
        </div>
      </div>
    </div>`).join('');
    }
    function updateClock() {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      const s = now.getSeconds().toString().padStart(2, '0');
      const el = document.getElementById('staff-clock');
      if (el) el.textContent = `${h}:${m}:${s}`;
    }
    setInterval(updateClock, 1000);
    updateClock();
    function toast(msg) {
      const t = document.getElementById('toaster');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = msg;
      t.appendChild(el);
      setTimeout(() => el.remove(), 2800);
    }
    function runSplash() {
      const bar = document.getElementById('splash-bar');
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setTimeout(endSplash, 400);
        }
        bar.style.width = progress + '%';
      }, 120);
    }
    function endSplash() {
      const splash = document.getElementById('splash-screen');
      splash.style.transition = 'opacity 0.5s ease';
      splash.style.opacity = '0';
      setTimeout(() => {
        splash.classList.remove('active');
        const session = getSession();
        if (session && session.user) {
          currentUser = session.user;
          if (currentUser.role === 'staff') goToStaff();
          else goToCustomer();
        } else {
          updateDemoHint();
          showScreen('auth-screen');
        }
      }, 500);
    }
   async function payNow(total) {
  console.log("payNow received:", total);
  console.log("Payment Total:", getTotal());
  console.log("1. payNow called");
  console.log("Sending amount to backend:", total);
console.log("payNow received:", total);


  const res = await fetch(`${API_URL}/api/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: total
    })
  });

  console.log("2. Response received");

  const order = await res.json();


console.log("3. Order:", order);

  return new Promise((resolve, reject) => {
    const options = {
      key: 'rzp_test_T6eHGI3mCLMXU8',
      amount: order.amount,
      currency: order.currency,
      order_id: order.id,
      name: 'SmartMart',
      description: 'Order Payment',

     handler: function (response) {
  console.log("4. Payment success");

  lastPaymentId =
      response.razorpay_payment_id;

  resolve(response);
},
      modal: {
        ondismiss: function () {
          console.log("5. Razorpay closed");
          reject(new Error('Payment cancelled'));
        }
      }
    };

    console.log("6. Opening Razorpay");

    const rzp = new Razorpay(options);
    rzp.open();
  });
}
    window.addEventListener('DOMContentLoaded', () => runSplash());
    document.querySelectorAll('.google-login-btn')
.forEach(btn => {
  btn.addEventListener('click', signInWithGoogle);
});

async function signInWithGoogle() {
  try {
    const result = await auth.signInWithPopup(provider);
    const user = result.user;

    // Firestore me user save
    await db.collection('users')
      .doc(user.uid)
      .set({
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        role: 'customer',
        provider: 'google',
        createdAt:
          firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

    // Password link karne ka option
    const methods =
      await auth.fetchSignInMethodsForEmail(user.email);

    if (!methods.includes('password')) {
      const password = prompt(
        'Set a password for Email Login (minimum 6 characters). Leave blank to skip.'
      );

      if (password && password.length >= 6) {
        try {
          const credential =
            firebase.auth.EmailAuthProvider.credential(
              user.email,
              password
            );

          await user.linkWithCredential(credential);

          alert(
            'Password added successfully! You can now login using Email + Password too.'
          );
        } 
       catch (error) {
  console.error("GOOGLE ERROR:", error);
  alert(error.code + "\n" + error.message);

        

          if (
            err.code !== 'auth/provider-already-linked' &&
            err.code !== 'auth/credential-already-in-use'
          ) {
            alert(err.message);
          }
        }
      }
    }

    currentUser = {
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      photo: user.photoURL,
      role: 'customer'
    };

    localStorage.setItem(
      'currentUser',
      JSON.stringify(currentUser)
    );

    saveSession({ user: currentUser });

    console.log('Google Login Success');

    goToCustomer();

  } catch (error) {
    console.error(error);

    if (
      error.code !== 'auth/cancelled-popup-request' &&
      error.code !== 'auth/popup-closed-by-user'
    ) {
      toast('Google sign in failed');
    }
  }
}