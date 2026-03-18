(function() {
'use strict';

/* ── CATALOGUE ── */
const PRODUCTS = [
  {id:1, name:'Radiant Skin Tint SPF 30',       price:38,    category:'Foundation', page:'face'},
  {id:2, name:'Velvet Matte Lip Color',          price:24,    category:'Lipstick',   page:'lips'},
  {id:3, name:'Volume & Lift Mascara',           price:22,    category:'Mascara',    page:'eyes'},
  {id:4, name:'Glow Serum Vitamin C',            price:52,    category:'Serum',      page:'skin'},
  {id:5, name:'Nude Obsession Palette',          price:48,    category:'Eyeshadow',  page:'eyes'},
  {id:6, name:'Precision Liquid Liner',          price:18,    category:'Liner',      page:'eyes'},
  {id:7, name:'Feather Brow Pencil',             price:20,    category:'Brows',      page:'eyes'},
  {id:8, name:'Mirror Shine Lip Gloss',          price:19,    category:'Gloss',      page:'lips'},
  {id:9, name:'Define & Fill Lip Liner',         price:16,    category:'Lip Liner',  page:'lips'},
  {id:10,name:'Overnight Plumping Balm',         price:14,    category:'Lip Balm',   page:'lips'},
  {id:11,name:'Cloud Blush Duo',                 price:28,    category:'Blush',      page:'face'},
  {id:12,name:'Sculpt & Define Stick',           price:30,    category:'Contour',    page:'face'},
  {id:13,name:'Prism Glow Highlighter',          price:32,    category:'Highlighter',page:'face'},
  {id:14,name:'Barrier Repair Cream',            price:44,    category:'Moisturizer',page:'skin'},
  {id:15,name:'Hydra-Balance Toner',             price:28,    category:'Toner',      page:'skin'},
  {id:16,name:'Invisible Shield SPF 50',         price:36,    category:'SPF',        page:'skin'},
  {id:17,name:'The Glow Starter Kit',            price:65,    category:'Gift Set',   page:'gifting'},
  {id:18,name:'The Full Ritual Kit',             price:145,   category:'Gift Set',   page:'gifting'},
  {id:19,name:'Try Everything Kit',              price:38,    category:'Gift Set',   page:'gifting'},
  {id:20,name:'Radiant Skin Tint SPF 30 (-30%)',price:26.60,  category:'Offre',      page:'offers'},
  {id:21,name:'Velvet Matte Lip Set (-25%)',     price:36,    category:'Offre',      page:'offers'},
  {id:22,name:'Glow Starter Kit (-40%)',         price:72,    category:'Offre',      page:'offers'},
];
const TELEGRAM_BOT_TOKEN = 'VOTRE_BOT_TOKEN';
const TELEGRAM_CHAT_ID   = 'VOTRE_CHAT_ID';

/* ── NAVIGATION ── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.querySelectorAll('.nav-links a').forEach(function(a){ a.classList.remove('active'); });
  var page = document.getElementById('page-' + id);
  if (page) page.classList.add('active');
  var link = document.getElementById('nav-' + id);
  if (link) link.classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'});
}

function toggleMenu() {
  var menu = document.getElementById('mobile-menu');
  var btn  = document.getElementById('hamburger');
  var open = menu.classList.toggle('open');
  btn.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

/* ── PANIER ── */
var cart = [];
try { cart = JSON.parse(localStorage.getItem('glowmuse_cart') || '[]'); } catch(e) { cart = []; }
function saveCart(){ try { localStorage.setItem('glowmuse_cart', JSON.stringify(cart)); } catch(e){} }

function addToCart(id) {
  var product = PRODUCTS.find(function(p){ return p.id === id; });
  if (!product) return;
  var existing = cart.find(function(i){ return i.id === id; });
  if (existing) { existing.qty++; } else { cart.push(Object.assign({}, product, {qty:1})); }
  saveCart(); updateCartBadge(); showToast(product.name);
}

function removeFromCart(id) {
  cart = cart.filter(function(i){ return i.id !== id; });
  saveCart(); updateCartBadge(); renderCartItems();
}

function changeQty(id, delta) {
  var item = cart.find(function(i){ return i.id === id; });
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); updateCartBadge(); renderCartItems();
}

function updateCartBadge() {
  var total = cart.reduce(function(s,i){ return s + i.qty; }, 0);
  var badge = document.getElementById('cart-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.id = 'cart-badge';
    badge.style.cssText = 'position:absolute;top:-7px;right:-7px;background:var(--accent);color:white;font-size:10px;font-weight:700;border-radius:50%;width:17px;height:17px;display:flex;align-items:center;justify-content:center;pointer-events:none;line-height:1';
    var wrap = document.getElementById('btn-cart');
    if (wrap) { wrap.style.position = 'relative'; wrap.appendChild(badge); }
  }
  if (total > 0) { badge.textContent = total; badge.style.display = 'flex'; }
  else { badge.style.display = 'none'; }
}

function showToast(name) {
  var t = document.getElementById('gm-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'gm-toast';
    t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:var(--dark);color:var(--cream);padding:12px 26px;border-radius:2px;font-family:Jost,sans-serif;font-size:13px;box-shadow:0 8px 32px rgba(0,0,0,0.25);opacity:0;transition:all 0.32s ease;z-index:99999;pointer-events:none;white-space:nowrap';
    document.body.appendChild(t);
  }
  t.innerHTML = '&#10003;&nbsp;<strong>' + name + '</strong>&nbsp;ajouté au panier';
  t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(t._tid);
  t._tid = setTimeout(function(){ t.style.opacity='0'; t.style.transform='translateX(-50%) translateY(20px)'; }, 2800);
}

/* ── CART DRAWER ── */
function openCart() {
  var d = document.getElementById('gm-cart-drawer');
  if (!d) { d = buildCartDrawer(); document.body.appendChild(d); }
  renderCartItems();
  d.style.display = 'flex';
  requestAnimationFrame(function(){
    d.querySelector('.gm-panel').style.transform = 'translateX(0)';
    d.style.background = 'rgba(0,0,0,0.45)';
  });
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  var d = document.getElementById('gm-cart-drawer');
  if (!d) return;
  d.querySelector('.gm-panel').style.transform = 'translateX(100%)';
  d.style.background = 'transparent';
  setTimeout(function(){ d.style.display='none'; document.body.style.overflow=''; }, 320);
}

function buildCartDrawer() {
  var d = document.createElement('div');
  d.id = 'gm-cart-drawer';
  d.style.cssText = 'position:fixed;inset:0;z-index:10000;display:none;align-items:stretch;justify-content:flex-end;background:transparent;transition:background 0.3s';
  var overlay = document.createElement('div');
  overlay.style.cssText = 'flex:1;cursor:pointer';
  overlay.addEventListener('click', closeCart);
  var panel = document.createElement('div');
  panel.className = 'gm-panel';
  panel.style.cssText = 'width:min(420px,100vw);background:var(--off);display:flex;flex-direction:column;transform:translateX(100%);transition:transform 0.32s ease;box-shadow:-8px 0 40px rgba(0,0,0,0.15)';
  panel.innerHTML = [
    '<div style="display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,0,0,0.1)">',
    '<h2 style="font-family:\'Playfair Display\',serif;font-size:20px;font-weight:700;color:var(--dark)">Mon Panier</h2>',
    '<button id="gm-close-btn" style="background:none;border:none;cursor:pointer;font-size:22px;color:var(--mid);padding:4px 8px">&#10005;</button>',
    '</div>',
    '<div id="gm-cart-items" style="flex:1;overflow-y:auto;padding:16px 24px"></div>',
    '<div style="padding:20px 24px;border-top:1px solid rgba(0,0,0,0.1);background:var(--cream)">',
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">',
    '<span style="font-size:12px;font-weight:600;color:var(--mid);letter-spacing:0.08em;text-transform:uppercase">Total</span>',
    '<span id="gm-cart-total" style="font-family:\'Playfair Display\',serif;font-size:24px;font-weight:700;color:var(--dark)">$0.00</span>',
    '</div>',
    '<button id="gm-telegram-btn" style="width:100%;padding:14px;background:var(--dark);color:var(--cream);font-family:\'Jost\',sans-serif;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;border:none;cursor:pointer;border-radius:1px;margin-bottom:8px">Commander via Telegram</button>',
    '<button id="gm-continue-btn" style="width:100%;padding:10px;background:transparent;color:var(--mid);font-family:\'Jost\',sans-serif;font-size:12px;border:1px solid rgba(0,0,0,0.15);cursor:pointer">Continuer mes achats</button>',
    '</div>'
  ].join('');
  d.appendChild(overlay);
  d.appendChild(panel);
  panel.querySelector('#gm-close-btn').addEventListener('click', closeCart);
  panel.querySelector('#gm-telegram-btn').addEventListener('click', orderViaTelegram);
  panel.querySelector('#gm-continue-btn').addEventListener('click', closeCart);
  return d;
}

function renderCartItems() {
  var c = document.getElementById('gm-cart-items');
  var t = document.getElementById('gm-cart-total');
  if (!c) return;
  if (cart.length === 0) {
    c.innerHTML = '<div style="text-align:center;padding:60px 0;color:var(--mid)"><p style="font-size:14px;font-weight:300">Votre panier est vide</p></div>';
    if (t) t.textContent = '$0.00';
    return;
  }
  c.innerHTML = cart.map(function(item){
    return '<div style="display:flex;gap:14px;padding:14px 0;border-bottom:1px solid rgba(0,0,0,0.07);align-items:center">'
      +'<div style="flex:1;min-width:0">'
      +'<p style="font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:var(--tan);margin-bottom:3px">'+item.category+'</p>'
      +'<p style="font-size:13px;font-weight:500;color:var(--dark);line-height:1.4">'+item.name+'</p>'
      +'<p style="font-size:13px;font-weight:600;color:var(--accent);margin-top:4px">$'+(item.price*item.qty).toFixed(2)+'</p>'
      +'</div>'
      +'<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">'
      +'<button data-qty-minus="'+item.id+'" style="width:26px;height:26px;border:1px solid rgba(0,0,0,0.2);background:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;color:var(--dark)">&#8722;</button>'
      +'<span style="font-size:13px;font-weight:700;min-width:18px;text-align:center">'+item.qty+'</span>'
      +'<button data-qty-plus="'+item.id+'" style="width:26px;height:26px;border:1px solid rgba(0,0,0,0.2);background:none;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;color:var(--dark)">+</button>'
      +'<button data-remove="'+item.id+'" style="background:none;border:none;cursor:pointer;color:var(--tan);font-size:16px;padding:2px 4px">&#10005;</button>'
      +'</div></div>';
  }).join('');
  c.querySelectorAll('[data-qty-minus]').forEach(function(btn){
    btn.addEventListener('click', function(){ changeQty(parseInt(this.dataset.qtyMinus), -1); });
  });
  c.querySelectorAll('[data-qty-plus]').forEach(function(btn){
    btn.addEventListener('click', function(){ changeQty(parseInt(this.dataset.qtyPlus), 1); });
  });
  c.querySelectorAll('[data-remove]').forEach(function(btn){
    btn.addEventListener('click', function(){ removeFromCart(parseInt(this.dataset.remove)); });
  });
  var total = cart.reduce(function(s,i){ return s + i.price*i.qty; }, 0);
  if (t) t.textContent = '$' + total.toFixed(2);
}

/* ── TELEGRAM ── */
function orderViaTelegram() {
  if (cart.length === 0) { alert('Votre panier est vide !'); return; }
  var total = cart.reduce(function(s,i){ return s+i.price*i.qty; }, 0);
  var lines = cart.map(function(i){ return '• '+i.name+' × '+i.qty+'  —  $'+(i.price*i.qty).toFixed(2); }).join('\n');
  var msg = '🛍 Nouvelle commande Glowmuse\n\n'+lines+'\n\nTotal : $'+total.toFixed(2)+'\n📅 '+new Date().toLocaleString('fr-FR');
  if (TELEGRAM_BOT_TOKEN !== 'VOTRE_BOT_TOKEN') {
    fetch('https://api.telegram.org/bot'+TELEGRAM_BOT_TOKEN+'/sendMessage', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({chat_id:TELEGRAM_CHAT_ID, text:msg})
    }).then(function(r){ return r.json(); }).then(function(data){
      if (data.ok) { cart=[]; saveCart(); updateCartBadge(); closeCart(); showSuccessModal(); }
      else { alert('Erreur Telegram.'); }
    }).catch(function(){ alert('Erreur réseau.'); });
  } else {
    window.open('https://t.me/share/url?url=Glowmuse&text='+encodeURIComponent(msg), '_blank');
    cart=[]; saveCart(); updateCartBadge(); closeCart(); showSuccessModal();
  }
}

function showSuccessModal() {
  var m = document.createElement('div');
  m.style.cssText = 'position:fixed;inset:0;z-index:20000;background:rgba(28,21,16,0.7);display:flex;align-items:center;justify-content:center';
  var inner = document.createElement('div');
  inner.style.cssText = 'background:var(--cream);padding:56px 48px;text-align:center;max-width:420px;width:90%;border-radius:2px;box-shadow:0 20px 60px rgba(0,0,0,0.3)';
  inner.innerHTML = '<div style="font-size:40px;margin-bottom:20px">✨</div>'
    +'<h2 style="font-family:\'Playfair Display\',serif;font-size:26px;font-weight:700;color:var(--dark);margin-bottom:12px">Commande envoyée !</h2>'
    +'<p style="font-size:13px;color:var(--mid);line-height:1.7;font-weight:300">Votre commande a été transmise. Nous vous contacterons pour confirmer la livraison.</p>';
  var closeBtn = document.createElement('button');
  closeBtn.textContent = 'Fermer';
  closeBtn.style.cssText = 'margin-top:28px;padding:12px 36px;background:var(--dark);color:var(--cream);font-family:Jost,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;border:none;cursor:pointer;border-radius:1px';
  closeBtn.addEventListener('click', function(){ m.remove(); });
  inner.appendChild(closeBtn);
  m.appendChild(inner);
  m.addEventListener('click', function(e){ if(e.target===m) m.remove(); });
  document.body.appendChild(m);
}

/* ── SEARCH ── */
function openSearch() {
  var ov = document.getElementById('gm-search-overlay');
  if (!ov) { ov = buildSearch(); document.body.appendChild(ov); }
  ov.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  setTimeout(function(){ var inp=document.getElementById('gm-search-input'); if(inp) inp.focus(); }, 60);
  renderSearch('');
}

function closeSearch() {
  var ov = document.getElementById('gm-search-overlay');
  if (ov) { ov.style.display='none'; document.body.style.overflow=''; }
}

function buildSearch() {
  var ov = document.createElement('div');
  ov.id = 'gm-search-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(28,21,16,0.65);display:none;align-items:flex-start;justify-content:center;padding-top:80px';
  var box = document.createElement('div');
  box.style.cssText = 'width:min(660px,92vw);background:var(--off);border-radius:2px;box-shadow:0 20px 60px rgba(0,0,0,0.3);overflow:hidden';
  var header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;padding:0 20px;border-bottom:1px solid rgba(0,0,0,0.1)';
  var inp = document.createElement('input');
  inp.id = 'gm-search-input';
  inp.type = 'text'; inp.placeholder = 'Rechercher un produit…'; inp.autocomplete = 'off';
  inp.style.cssText = 'flex:1;padding:18px 14px;border:none;background:transparent;font-family:Jost,sans-serif;font-size:15px;color:var(--dark);outline:none;font-weight:300';
  inp.addEventListener('input', function(){ renderSearch(this.value); });
  inp.addEventListener('keydown', function(e){ if(e.key==='Escape') closeSearch(); });
  var closeX = document.createElement('button');
  closeX.innerHTML = '&#10005;';
  closeX.style.cssText = 'background:none;border:none;cursor:pointer;color:var(--mid);font-size:18px;padding:4px 8px';
  closeX.addEventListener('click', closeSearch);
  var results = document.createElement('div');
  results.id = 'gm-search-results';
  results.style.cssText = 'max-height:380px;overflow-y:auto;padding:8px 0';
  header.appendChild(inp); header.appendChild(closeX);
  box.appendChild(header); box.appendChild(results);
  ov.appendChild(box);
  ov.addEventListener('click', function(e){ if(e.target===ov) closeSearch(); });
  return ov;
}

function renderSearch(query) {
  var c = document.getElementById('gm-search-results'); if(!c) return;
  var q = query.trim().toLowerCase();
  var list = q==='' ? PRODUCTS.slice(0,8) : PRODUCTS.filter(function(p){ return p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q); }).slice(0,10);
  if (!list.length) { c.innerHTML='<p style="padding:28px;text-align:center;color:var(--mid);font-size:13px">Aucun résultat pour « '+query+' »</p>'; return; }
  c.innerHTML = '';
  list.forEach(function(p){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 20px;cursor:pointer;transition:background 0.15s';
    row.innerHTML = '<div style="min-width:0;flex:1"><p style="font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:var(--tan);margin-bottom:2px">'+p.category+'</p><p style="font-size:14px;color:var(--dark);font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+p.name+'</p></div>'
      +'<div style="display:flex;align-items:center;gap:14px;flex-shrink:0;margin-left:12px">'
      +'<span style="font-family:\'Playfair Display\',serif;font-size:15px;font-weight:600;color:var(--dark)">$'+p.price.toFixed(2)+'</span>'
      +'<button data-cart-search="'+p.id+'" style="padding:6px 14px;background:var(--dark);color:var(--cream);font-family:Jost,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;border:none;cursor:pointer;border-radius:1px">+ Panier</button>'
      +'</div>';
    row.addEventListener('mouseenter', function(){ this.style.background='rgba(200,168,130,0.12)'; });
    row.addEventListener('mouseleave', function(){ this.style.background='transparent'; });
    row.addEventListener('click', function(e){
      if (e.target.dataset.cartSearch) { addToCart(parseInt(e.target.dataset.cartSearch)); closeSearch(); }
      else { closeSearch(); showPage(p.page); }
    });
    c.appendChild(row);
  });
}

/* ── CONTACT FORM ── */
function sendContactForm() {
  var btn = document.getElementById('btn-contact-send');
  var name    = (document.getElementById('c-name')||{}).value||'';
  var email   = (document.getElementById('c-email')||{}).value||'';
  var message = (document.getElementById('c-message')||{}).value||'';
  if (!name||!email||!message) {
    btn.textContent='Veuillez remplir tous les champs !'; btn.style.background='var(--accent)';
    setTimeout(function(){ btn.textContent='Send Message'; btn.style.background='var(--dark)'; }, 2500);
    return;
  }
  btn.textContent='Envoyé ✓'; btn.style.background='#4a8040'; btn.disabled=true;
  setTimeout(function(){
    btn.textContent='Send Message'; btn.style.background='var(--dark)'; btn.disabled=false;
    ['c-name','c-email','c-subject','c-message'].forEach(function(id){ var el=document.getElementById(id); if(el) el.value=''; });
  }, 3000);
}

/* ── EVENT DELEGATION — LE CŒUR DU SYSTÈME ── */
document.addEventListener('click', function(e) {
  var el = e.target;

  // Hamburger
  if (el === document.getElementById('hamburger') || document.getElementById('hamburger').contains(el)) {
    toggleMenu(); return;
  }

  // Chercher le plus proche élément avec data-page
  var pageEl = el.closest('[data-page]');
  if (pageEl) {
    var target = pageEl.dataset.page;
    if (pageEl.dataset.closeMenu !== undefined) toggleMenu();
    showPage(target);
    return;
  }

  // Add to cart
  var cartEl = el.closest('[data-cart]');
  if (cartEl) {
    addToCart(parseInt(cartEl.dataset.cart)); return;
  }

  // Search btn
  if (el === document.getElementById('btn-search') || (document.getElementById('btn-search') && document.getElementById('btn-search').contains(el))) {
    openSearch(); return;
  }

  // Cart btn
  if (el === document.getElementById('btn-cart') || document.getElementById('btn-cart').contains(el)) {
    openCart(); return;
  }

  // Open cart from offers / gifting pages
  if (el.id === 'btn-open-cart-offers' || el.id === 'btn-open-cart-gifting') {
    openCart(); return;
  }

  // Contact form
  if (el.id === 'btn-contact-send') {
    sendContactForm(); return;
  }
});

/* ── HERO IMAGE LOADER ── */
function loadHeroImage() {
  var el = document.getElementById('hero-bg-img');
  if (!el) return;

  // Liste de sources beauté — on essaie dans l'ordre jusqu'à ce qu'une marche
  var sources = [
    'https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?auto=compress&cs=tinysrgb&w=1400',
    'https://images.pexels.com/photos/4474052/pexels-photo-4474052.jpeg?auto=compress&cs=tinysrgb&w=1400',
    'https://images.pexels.com/photos/3997991/pexels-photo-3997991.jpeg?auto=compress&cs=tinysrgb&w=1400',
    'https://images.pexels.com/photos/3373714/pexels-photo-3373714.jpeg?auto=compress&cs=tinysrgb&w=1400',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1400&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=1400&auto=format&fit=crop'
  ];

  var idx = 0;
  function tryNext() {
    if (idx >= sources.length) return;
    var img = new Image();
    img.onload = function() {
      el.src = sources[idx];
      el.classList.add('loaded');
    };
    img.onerror = function() {
      idx++;
      tryNext();
    };
    img.src = sources[idx];
  }
  tryNext();
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  loadHeroImage();
});

})();