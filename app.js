/* app.js - minimal logic for the simple demo */

// ---------- sample product data (small) ----------
const products = [
  { id:1, title:"Wireless Headphones", price:1299, img:"https://picsum.photos/seed/p1/400/300" },
  { id:2, title:"Smartphone", price:14999, img:"https://picsum.photos/seed/p2/400/300" },
  { id:3, title:"Sneakers", price:3499, img:"https://picsum.photos/seed/p3/400/300" }
];

// ---------- simple DOM helpers ----------
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// ---------- storage keys ----------
const LS_USERS = 'simple_users';
const LS_SESSION = 'simple_session';
const LS_WISHLIST = 'simple_wishlist';
const LS_ORDERS = 'simple_orders';
const LS_COMMENTS = 'simple_comments';
const LS_REPORTS = 'simple_reports';

// ---------- navigation ----------
$$('.nav-link').forEach(a=>{
  a.addEventListener('click', e=>{
    e.preventDefault();
    const t = a.dataset.target;
    showPage(t);
    $$('.nav-link').forEach(x=>x.classList.remove('active'));
    a.classList.add('active');
  });
});
function showPage(id){
  $$('.page').forEach(p=>p.classList.remove('active'));
  const el = $('#'+id);
  if(el) el.classList.add('active');
  if(id === 'products') renderProducts();
  if(id === 'orders') renderOrders();
  if(id === 'wishlist') renderWishlist();
  if(id === 'contact') renderReports();
}

// ---------- initial localStorage setup ----------
if(!localStorage.getItem(LS_WISHLIST)) localStorage.setItem(LS_WISHLIST, JSON.stringify([]));
if(!localStorage.getItem(LS_ORDERS)) localStorage.setItem(LS_ORDERS, JSON.stringify([]));
if(!localStorage.getItem(LS_COMMENTS)) localStorage.setItem(LS_COMMENTS, JSON.stringify({}));
if(!localStorage.getItem(LS_REPORTS)) localStorage.setItem(LS_REPORTS, JSON.stringify([]));

// ---------- render products ----------
function renderProducts(){
  const list = $('#product-list');
  list.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="">
      <strong>${p.title}</strong>
      <div class="small">₹ ${p.price}</div>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button data-buy="${p.id}">Buy</button>
        <button data-wish="${p.id}" class="small">Wishlist</button>
        <button data-review="${p.id}" class="small">Review</button>
      </div>
      <div id="c${p.id}" class="small"></div>
    `;
    list.appendChild(card);
    renderCommentsFor(p.id);
  });
}

// ---------- wishlist toggle ----------
document.body.addEventListener('click', e=>{
  const b = e.target;
  if(b.dataset.wish) toggleWishlist(Number(b.dataset.wish));
  if(b.dataset.buy) placeOrder(Number(b.dataset.buy));
  if(b.dataset.review) reviewPrompt(Number(b.dataset.review));
});
function toggleWishlist(id){
  const w = JSON.parse(localStorage.getItem(LS_WISHLIST) || '[]');
  if(w.includes(id)) {
    localStorage.setItem(LS_WISHLIST, JSON.stringify(w.filter(x=>x!==id)));
    alert('Removed from wishlist');
  } else {
    w.push(id);
    localStorage.setItem(LS_WISHLIST, JSON.stringify(w));
    alert('Added to wishlist');
  }
  renderWishlist();
}
function renderWishlist(){
  const w = JSON.parse(localStorage.getItem(LS_WISHLIST) || '[]');
  const out = $('#wishlist-list');
  out.innerHTML = '';
  if(!w.length) { out.innerHTML = '<p>No wishlist items.</p>'; return; }
  w.forEach(id=>{
    const p = products.find(x=>x.id===id);
    out.innerHTML += `<div class="card"><strong>${p.title}</strong><div class="small">₹ ${p.price}</div></div>`;
  });
}

// ---------- orders ----------
function placeOrder(productId){
  const orders = JSON.parse(localStorage.getItem(LS_ORDERS) || '[]');
  const id = 'ORD' + (Math.floor(Math.random()*9000)+1000);
  orders.unshift({ id, productId, date: new Date().toLocaleDateString(), status:'Processing' });
  localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
  alert('Order placed: ' + id);
  renderOrders();
}
function renderOrders(){
  const orders = JSON.parse(localStorage.getItem(LS_ORDERS) || '[]');
  const out = $('#orders-list');
  out.innerHTML = '';
  if(!orders.length) { out.innerHTML = '<p>No orders yet.</p>'; return; }
  orders.forEach(o=>{
    const p = products.find(x=>x.id===o.productId) || {title:'Product'};
    out.innerHTML += `<div class="card"><strong>${p.title}</strong> <div class="small">#${o.id} • ${o.date} • ${o.status}</div></div>`;
  });
}

// ---------- comments / reviews ----------
function reviewPrompt(productId){
  const name = getLoggedUserName() || prompt('Your name') || 'Guest';
  const text = prompt('Write a short review:');
  if(!text) return alert('Cancelled');
  const store = JSON.parse(localStorage.getItem(LS_COMMENTS) || '{}');
  store[productId] = store[productId] || [];
  store[productId].push({ name, text, date: new Date().toLocaleDateString() });
  localStorage.setItem(LS_COMMENTS, JSON.stringify(store));
  renderCommentsFor(productId);
  alert('Thanks for review!');
}
function renderCommentsFor(productId){
  const store = JSON.parse(localStorage.getItem(LS_COMMENTS) || '{}');
  const list = store[productId] || [];
  const el = $('#c'+productId);
  if(el) el.innerHTML = list.slice(-2).map(r=>`<div><strong>${r.name}:</strong> ${r.text}</div>`).join('');
}

// ---------- contact form & reports ----------
$('#contact-form').addEventListener('submit', e=>{
  e.preventDefault();
  alert('Message sent. We will contact you.');
  $('#contact-form').reset();
});
$$('.report-btn').forEach(b=>{
  b.addEventListener('click', ()=>{
    const reports = JSON.parse(localStorage.getItem(LS_REPORTS) || '[]');
    reports.unshift({ id:'REP'+Date.now(), type:b.dataset.report, date:new Date().toLocaleString() });
    localStorage.setItem(LS_REPORTS, JSON.stringify(reports));
    renderReports();
    alert('Report submitted.');
  });
});
function renderReports(){
  const arr = JSON.parse(localStorage.getItem(LS_REPORTS) || '[]');
  const out = $('#reports-log');
  if(!arr.length) { out.innerHTML = '<p>No reports.</p>'; return; }
  out.innerHTML = arr.map(r=>`<div class="small">${r.id} • ${r.type} • ${r.date}</div>`).join('');
}

// ---------- simple user registration / login (basic validation) ----------
$('#btn-register').addEventListener('click', ()=>openModal('register'));
$('#btn-login').addEventListener('click', ()=>openModal('login'));
$('#modal-close').addEventListener('click', closeModal);

function openModal(which){
  $('#modal').classList.remove('hidden');
  $('#form-register').classList.toggle('hidden', which!=='register');
  $('#form-login').classList.toggle('hidden', which!=='login');
  $('#modal-message').classList.add('hidden');
}
function closeModal(){ $('#modal').classList.add('hidden'); }

$('#form-register').addEventListener('submit', e=>{
  e.preventDefault();
  const name = $('#reg-name').value.trim();
  const email = $('#reg-email').value.trim().toLowerCase();
  const pwd = $('#reg-password').value;
  const conf = $('#reg-confirm').value;
  if(!name || !email || !pwd || !conf) return alert('Fill all fields');
  if(!/^\S+@\S+\.\S+$/.test(email)) return alert('Invalid email');
  if(pwd.length < 6) return alert('Password too short');
  if(pwd !== conf) return alert('Passwords do not match');
  let users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
  if(users.find(u=>u.email===email)) return alert('Email already registered');
  users.push({ name, email, password: pwd });
  localStorage.setItem(LS_USERS, JSON.stringify(users));
  alert('Registered. Please login.');
  $('#form-register').reset();
  closeModal();
});

$('#form-login').addEventListener('submit', e=>{
  e.preventDefault();
  const email = $('#log-email').value.trim().toLowerCase();
  const pwd = $('#log-password').value;
  const users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
  const user = users.find(u=>u.email===email && u.password===pwd);
  if(!user) return alert('Invalid credentials');
  localStorage.setItem(LS_SESSION, JSON.stringify({ email:user.email, name:user.name }));
  closeModal();
  onLogin();
});

// ---------- session / UI ----------
function onLogin(){
  const s = JSON.parse(localStorage.getItem(LS_SESSION) || 'null');
  if(s){
    $('#user-name').textContent = s.name; $('#user-name').hidden = false;
    $('#btn-logout').hidden = false;
    $('#btn-login').hidden = true; $('#btn-register').hidden = true;
  }
}
$('#btn-logout').addEventListener('click', ()=>{
  localStorage.removeItem(LS_SESSION);
  $('#user-name').hidden = true;
  $('#btn-login').hidden = false; $('#btn-register').hidden = false;
});

// helper
function getLoggedUserName(){
  const s = JSON.parse(localStorage.getItem(LS_SESSION) || 'null');
  return s ? s.name : null;
}

// initial render
renderProducts();
renderWishlist();
renderOrders();
renderReports();
onLogin();