const MENU = [
    { id:1, cat:"starters", name:"Bruschetta", price:199, desc:"Toasted bread, tomato, basil, olive oil" },
    { id:2, cat:"starters", name:"Garlic Prawns", price:349, desc:"Sautéed prawns with garlic butter" },
    { id:3, cat:"mains", name:"Truffle Alfredo Pasta", price:549, desc:"Creamy parmesan with truffle oil" },
    { id:4, cat:"mains", name:"Margherita Pizza", price:449, desc:"Tomato, mozzarella, basil" },
    { id:5, cat:"mains", name:"Spicy Arrabiata", price:429, desc:"Tomato-chili sauce, penne" },
    { id:6, cat:"desserts", name:"Tiramisu", price:249, desc:"Classic mascarpone, espresso" },
    { id:7, cat:"desserts", name:"Chocolate Lava Cake", price:299, desc:"Warm chocolate center" },
    { id:8, cat:"drinks", name:"Lemonade", price:99, desc:"Freshly squeezed" },
    { id:9, cat:"drinks", name:"House Red Wine (glass)", price:399, desc:"Selected by our sommelier" }
  ];

  // App state
  let state = {
    filter: 'all',
    query: '',
    cart: {} // id -> qty
  };

  // Utils
  const el = (s) => document.querySelector(s);
  const els = (s) => Array.from(document.querySelectorAll(s));
  const format = n => n.toFixed(0);

  // Render menu
  function renderMenu(){
    const grid = el('#menuGrid');
    grid.innerHTML = '';
    const q = state.query.trim().toLowerCase();
    const items = MENU.filter(it => {
      const matchesCat = state.filter === 'all' ? true : it.cat === state.filter;
      const matchesQ = q === '' ? true : (it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });

    if(items.length === 0){
      grid.innerHTML = `<div style="color:var(--muted);padding:18px;background:var(--card);border-radius:12px">No dishes found.</div>`;
      return;
    }

    for(const item of items){
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="thumb">${item.name.split(' ').slice(0,1)[0].slice(0,2).toUpperCase()}</div>
        <div class="meta">
          <h4>${item.name}</h4>
          <p>${item.desc}</p>
        </div>
        <div class="price-row">
          <div class="price">₹${format(item.price)}</div>
          <button class="add" data-id="${item.id}">Add</button>
        </div>
      `;
      grid.appendChild(card);
    }
    // add event listeners to add buttons
    els('.add').forEach(btn => btn.onclick = (e) => {
      const id = Number(e.currentTarget.dataset.id);
      addToCart(id);
      // tiny animation: button pulse
      e.currentTarget.animate([{transform:'scale(1)'},{transform:'scale(0.96)'},{transform:'scale(1)'}], {duration:240});
    });
  }

  // Filters & search
  els('.chip').forEach(ch => ch.onclick = (ev) => {
    els('.chip').forEach(x=>x.classList.remove('active'));
    ev.currentTarget.classList.add('active');
    state.filter = ev.currentTarget.dataset.cat;
    renderMenu();
  });

  el('#searchBtn').onclick = () => {
    state.query = el('#searchInput').value;
    renderMenu();
  }
  el('#searchInput').addEventListener('keydown', (e) => {
    if(e.key === 'Enter'){ state.query = e.target.value; renderMenu(); }
  });

  // Cart functions
  function addToCart(id, qty=1){
    state.cart[id] = (state.cart[id] || 0) + qty;
    updateCartUI();
    pulseCartButton();
  }

  function setQty(id, qty){
    if(qty <= 0) delete state.cart[id];
    else state.cart[id] = qty;
    updateCartUI();
  }

  function clearCart(){
    state.cart = {};
    updateCartUI();
  }

  function cartItems(){
    return Object.entries(state.cart).map(([id,qty])=>{
      const item = MENU.find(m=>m.id===Number(id));
      return { ...item, qty };
    });
  }

  function cartTotal(){
    return cartItems().reduce((s,it)=>s + it.price * it.qty, 0);
  }

  function updateCartUI(){
    const count = Object.values(state.cart).reduce((a,b)=>a+b,0);
    const cartCount = el('#cartCount');
    if(count>0){ cartCount.style.display='block'; cartCount.textContent = count; } else cartCount.style.display='none';

    el('#cartTotal').textContent = format(cartTotal());
    const list = el('#cartList'); list.innerHTML = '';
    for(const it of cartItems()){
      const div = document.createElement('div');
      div.className='cart-item';
      div.innerHTML = `
        <div style="width:64px;height:64px;border-radius:8px;background:linear-gradient(135deg,#ffd6c1,#ff8f5a);display:flex;align-items:center;justify-content:center;font-weight:700;color:#2b1609">${it.name.split(' ')[0].slice(0,2).toUpperCase()}</div>
        <div style="flex:1">
          <div style="font-weight:700">${it.name}</div>
          <div style="color:var(--muted);font-size:13px">₹${format(it.price)} × ${it.qty} = ₹${format(it.price * it.qty)}</div>
        </div>
        <div style="text-align:right">
          <div class="qty">
            <button data-id="${it.id}" class="dec">−</button>
            <div style="padding:6px 8px;border-radius:6px;background:var(--glass)">${it.qty}</div>
            <button data-id="${it.id}" class="inc">+</button>
          </div>
          <div style="margin-top:8px"><button data-id="${it.id}" class="ghost rem">Remove</button></div>
        </div>
      `;
      list.appendChild(div);
    }

    // wire qty buttons
    els('.inc').forEach(b => b.onclick = () => {
      const id = Number(b.dataset.id); setQty(id, state.cart[id] + 1);
    });
    els('.dec').forEach(b => b.onclick = () => {
      const id = Number(b.dataset.id); setQty(id, state.cart[id] - 1);
    });
    els('.rem').forEach(b => b.onclick = () => {
      const id = Number(b.dataset.id); setQty(id, 0);
    });
  }

  // Cart modal controls
  const overlay = el('#overlay');
  el('#cartBtn').onclick = () => overlay.classList.add('show');
  el('#closeCart').onclick = () => overlay.classList.remove('show');
  el('#clearCart').onclick = () => clearCart();
  el('#checkoutBtn').onclick = () => {
    if(Object.keys(state.cart).length === 0){
      alert('Your cart is empty — add something yummy!');
      return;
    }
    // Simulate checkout
    alert('Thanks! Your order has been placed (simulated). Total: ₹' + format(cartTotal()));
    clearCart();
    overlay.classList.remove('show');
  }
  // close overlay by clicking outside
  overlay.addEventListener('click', (e) => { if(e.target === overlay) overlay.classList.remove('show'); });

  // tiny cart pulse effect
  function pulseCartButton(){
    const b = el('#cartBtn');
    b.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}], {duration:240});
  }

  // Reservation form
  el('#reserveForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el('#name').value.trim();
    const people = el('#people').value;
    const date = el('#date').value;
    if(!name || !date){ el('#reserveMsg').textContent = 'Please fill name and date'; return; }
    el('#reserveMsg').textContent = `Thanks ${name}! Table for ${people} on ${new Date(date).toLocaleString()} — we sent a confirmation (simulated).`;
    el('#reserveForm').reset();
  });

  // small extras
  el('#year').textContent = new Date().getFullYear();
  el('#viewMenuMobile').onclick = () => { window.location.href = '#menu'; };

  // Theme fun button (tiny visual change)
  let alt = false;
  el('#themeBtn').onclick = () => {
    alt = !alt;
    document.body.style.background = alt
      ? "linear-gradient(180deg,#08202B 0%, #081322 60%), radial-gradient(600px 300px at 90% 10%, rgba(138,43,226,0.06), transparent)"
      : "linear-gradient(180deg,#071025 0%, #071827 60%), radial-gradient(600px 300px at 10% 10%, rgba(255,107,53,0.06), transparent)";
  };

  // orderNow -> quick open cart
  el('#orderNow').onclick = () => overlay.classList.add('show');

  // keyboard shortcut (c) open cart
  document.addEventListener('keydown', (e) => { if(e.key.toLowerCase() === 'c') overlay.classList.toggle('show'); });

  // initial render
  renderMenu();
  updateCartUI();