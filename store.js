const $ = s => document.querySelector(s);
const paths = {
  truck:'M2 5h12v12H8m-4 0H2V5m12 4h5l3 4v4h-2m-4 0h-2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  return:'M8 4 3 9l5 5M3 9h12a5 5 0 1 1 0 10H7',
  size:'M2 16 16 2l6 6L8 22ZM6 12l3 3m1-7 3 3m1-7 3 3',
  arrow:'M3 12h18m-7-7 7 7-7 7', diagonal:'M5 19 19 5M6 5h13v13',
  menu:'M2 8h20M2 16h20', down:'M6 9l6 6 6-6', close:'M5 5l14 14M19 5 5 19',
  bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
  heart:'M12 21 3.5 12C-2 5 7 0 12 6c5-6 14-1 8.5 6Z',
  search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  plus:'M4 12h16M12 4v16'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));

const apparel=['XS','S','M','L','XL'];
const products=[
 ['Arc Sunglasses','Onyx',8490,'Eyewear','A curved frame with dark lenses and wide, tapered arms.'],
 ['Drift Shell Jacket','Espresso',14990,'Outerwear','A relaxed nylon shell with a high collar and adjustable hem.',apparel],
 ['Orbit Sling','Black',6490,'Bags','A soft crescent bag with an adjustable strap and zip closure.'],
 ['Form Ring','Silver',5490,'Rings','A rounded signet with a polished silver finish.',['US 6','US 7','US 8','US 9','US 10']],
 ['Field Cap','Mocha',3490,'Headwear','A washed cotton cap with an adjustable back.'],
 ['Core Oversized Tee','Bone',4490,'T-Shirts','Heavyweight cotton with dropped shoulders and a boxy fit.',apparel],
 ['Index Watch','Steel',18990,'Watches','A dark dial framed by a brushed steel bracelet.'],
 ['Transit Duffel','Olive',11990,'Travel','A roomy nylon weekender with short handles.']
].map(([name,color,price,category,description,sizes],id)=>({id,name,color,price,category,description,sizes}));
const money = n=>'₹'+n.toLocaleString('en-IN');
const art = id=>`<span class="art" style="--img:url(assets/${id<4?'collection':'classics'}.png);--x:${id%2*100}%;--y:${id%4>1?100:0}%"></span>`;
const categories=['Outerwear','Eyewear','Bags','Watches','Headwear','T-Shirts','Travel','Rings'];
const links = names=>names.map(name=>`<button class="row" data-shop="${name}">${name}${icon('diagonal')}</button>`).join('');
$('#categories').innerHTML=categories.map((name,i)=>`
  <button data-shop="${name}">
    <span style="--image:url(assets/${i<4?'categories':'more'}.png);--x:${i%2*100}%;--y:${i%4>1?100:0}%"></span>
    ${name}
  </button>`).join('');
let saved=JSON.parse(localStorage.getItem('vantaSaved')||'[]');
let bag=JSON.parse(localStorage.getItem('vantaBag')||'[]');
const dialog=$('dialog'), content=$('#content');
function update(){
  localStorage.setItem('vantaBag',JSON.stringify(bag));
  localStorage.setItem('vantaSaved',JSON.stringify(saved));
  $('#count').textContent='('+bag.reduce((sum,b)=>sum+b.qty,0)+')';
  $('.tools [data-panel="Wishlist"]').classList.toggle('has-items',!!saved.length);
  document.querySelectorAll('[data-save]').forEach(btn=>{
    const active=saved.includes(+btn.dataset.save);
    btn.classList.toggle('saved',active);
    btn.setAttribute('aria-pressed',active);
  });
}
function cards(items){
  return items.map(({id,name,color,price})=>`<article>
    <div class="visual">
      <button class="photo" data-item="${id}" aria-label="View ${name}">${art(id)}</button>
      <button class="save" data-save="${id}" aria-label="Save ${name}">${icon('heart')}</button>
      <button class="plus" data-item="${id}" aria-label="Quick shop ${name}">${icon('plus')}</button>
    </div>
    <div class="row"><button data-item="${id}">${name}</button><span>${money(price)}</span></div>
    <small>${color}</small></article>`).join('');
}
function collection(name){
  const toggle=$('#arrivals .section-head button');
  toggle.dataset.shop=name==='All Products'?'New Arrivals':'All Products';
  toggle.innerHTML=(name==='All Products'?'New Arrivals':'View All')+icon('diagonal');
  $('.cards').parentElement.hidden=['All Products','Best Sellers'].includes(name);
  let items=products;
  if(name==='New Arrivals') items=products.slice(0,4);
  if(name==='Best Sellers') items=products.slice(4);
  if(categories.includes(name)) items=products.filter(p=>p.category===name);
  $('#arrivals h2').textContent=name;
  $('#grid').innerHTML=cards(items);
  update();
}
collection('New Arrivals');
$('.cards').innerHTML=cards(products.slice(4));
update();
function show(title,html){
  $('#panelTitle').textContent=title;
  content.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('[data-close]').focus();
}
function item(id){
  const p=products[id];
  show(p.name,`${art(id)}<div class="row">${p.color}<strong>${money(p.price)}</strong></div>
  <p>${p.description}</p>
  ${p.sizes?`<label>Size<select id="size">${p.sizes.map(s=>'<option>'+s+'</option>').join('')}</select></label>`:''}
  <button class="cta dark" data-add="${id}">Add to Bag ${icon('bag')}</button>
  <button data-save="${id}">${icon('heart')} Wishlist</button>
  ${$('#faq').innerHTML.slice($('#faq').innerHTML.indexOf('<details'))}`);
  update();
}
const list=items=>items.map(p=>`<button class="row" data-item="${p.id}">${art(p.id)}<span>${p.name}<small>${p.color}</small></span>${money(p.price)}</button>`).join('')||'<p>No matching pieces.</p>';
function cart(checkout){
  const total=bag.reduce((n,b)=>n+products[b.id].price*b.qty,0);
  const rows=bag.map(({id,size,qty},i)=>`<div class="row">${art(id)}<span>${products[id].name}<small>${size} ${money(products[id].price*qty)}</small></span>
  ${checkout?'× '+qty:`<div class="qty"><button aria-label="Decrease quantity" data-minus="${i}">−</button>${qty}<button aria-label="Increase quantity" data-more="${i}">+</button></div>`}</div>`).join('');
  show(checkout?'Checkout':'Shopping Bag',total?rows+`<div class="row">Standard shipping <span>Free</span></div>
  <div class="row">Total <strong>${money(total)}</strong></div>
  ${checkout?'<p>Demo checkout. No payment will be taken and no items will ship.</p><button class="cta dark" data-panel="Demo order complete">Place Demo Order</button><button data-panel="Shopping Bag">Return to Bag</button>':'<button class="cta dark" data-panel="Checkout">Checkout</button>'}`:'<p>Your bag is empty.</p>'+links(['New Arrivals']));
}
function panel(name){
  switch(name){
    case 'Menu':
    case 'Shop':
      show(name,links(['All Products','New Arrivals','Best Sellers',...categories])+'<button class="row" data-panel="Shop the Sets">Shop the Sets</button><button class="row" data-journal>Journal</button><button class="row" data-panel="About">About Vanta</button>'); break;
    case 'Shop the Sets':
      show(name,sets.map(([title,a,b],i)=>`
        <button class="pair" data-pair="${i}">
          <img src="assets/set${i}.png" alt="">
          <span class="row">${title}<span>${money(products[a].price+products[b].price)}</span></span>
        </button>`).join(''));break;
    case 'Search':
      show(name,'<input type="search" aria-label="Search products" placeholder="Search products"><div id="results">'+list(products)+'</div>');
      $('input[type=search]').focus();
      $('input[type=search]').oninput=e=>{
        const query=e.target.value.trim().toLowerCase();
        $('#results').innerHTML=list(products.filter(p=>[p.name,p.color,p.category].join(' ').toLowerCase().includes(query)));
      }; break;
    case 'Wishlist':
      show(name,saved.length?list(saved.map(id=>products[id])):'<p>Tap the heart on a piece to save it here.</p>'+links(['New Arrivals'])); break;
    case 'Shopping Bag': cart(false); break;
    case 'Checkout': cart(true); break;
    case 'Demo order complete':
      bag=[];update();show(name,'<p>No real order was placed.</p>'+links(['New Arrivals']));break;
    case 'Shop the Look': show(name,list(products.slice(2,4)));break;
    case 'About':show(name,'<p>VANTA is a concept store for everyday wear and objects. The first drop pairs relaxed silhouettes with sculptural accessories in espresso, onyx and silver.</p><p>Products, prices and store policies are illustrative.</p>'+links(['All Products']));break;
    case 'Privacy':show(name,'<p>Your wishlist and bag stay in this browser. Clear site data to remove them. This demo does not collect contact or payment details.</p>');
  }
}
document.addEventListener('click',e=>{
  if(e.target===dialog && e.clientX<dialog.getBoundingClientRect().left)dialog.close();
  const btn=e.target.closest('button,a');
  if(!btn)return;
  const d=btn.dataset;
  if(d.panel){e.preventDefault();panel(d.panel)}
  if('close' in d)dialog.close();
  if(d.shop){
    e.preventDefault();dialog.close();
    collection(d.shop);$('#arrivals').scrollIntoView();
  }
  if(d.item)item(+d.item);
  if(d.save){
    const id=+d.save;
    saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];
    update();
  }
  if(d.add){
    const id=+d.add,size=$('#size')?.value||'';
    const entry=bag.find(b=>b.id===id&&b.size===size);
    if(entry)entry.qty++;else bag.push({id,size,qty:1});
    update();cart(false);
  }
  if(d.minus||d.more){
    const i=+(d.minus??d.more);
    bag[i].qty+=d.more?1:-1;
    if(!bag[i].qty)bag.splice(i,1);
    update();cart(false);
  }
});
document.querySelectorAll('.controls button').forEach(btn=>btn.onclick=()=>{
  const second=$('.hero').classList.toggle('second');
  $('#current').textContent=second?'02':'01';
  $('h1').textContent=second?'In Detail':'Off Duty';
  $('.copy p').textContent=second?'Sculptural silver. Soft nylon.':'Elevated essentials for life in motion.';
  const cta=$('#shopDrop');
  cta.innerHTML=(second?'Shop the Look':'Shop the Drop')+icon('arrow');
  if(second){delete cta.dataset.shop;cta.dataset.panel='Shop the Look'}
  else{delete cta.dataset.panel;cta.dataset.shop='New Arrivals';cta.href='#arrivals'}
});
$('form').onsubmit=e=>{
  e.preventDefault();e.target.reset();
  $('#notice').textContent='Signup preview complete. Your email was not stored.';
};



const sets=[
  ['City Layers',1,2],
  ['Weekend Away',4,7],
  ['Silver Details',3,6]
];
const look=[
  {id:5,x:44,y:27},
  {id:4,x:51,y:4.5},
  {id:2,x:42,y:43}
];
function lookButtons(pins){
  return look.map(({id,x,y},index)=>`
    <button data-look="${index}" aria-label="Show ${products[id].name}"
      ${pins?`style="left:${x}%;top:${y}%"`:''}></button>`).join('');
}
$('#hotspots').innerHTML=lookButtons(true);
$('#look-dots').innerHTML=lookButtons(false);
function selectLook(index){
  const p=products[look[index].id];
  document.querySelectorAll('[data-look]').forEach(button=>{
    button.setAttribute('aria-pressed',Number(button.dataset.look)===index);
  });
  $('#featured').innerHTML=`
    <span class="packshot" style="--pos:${index*50}%"></span>
    <h3>${p.name} (${p.color})</h3>
    <p>${money(p.price)}</p>
    <div class="sizes">${(p.sizes||['One size']).map(s=>`<span>${s}</span>`).join('')}</div>
    <button data-item="${p.id}">View this product</button>`;
}
document.querySelectorAll('[data-look]').forEach(button=>{
  button.onclick=()=>selectLook(Number(button.dataset.look));
});
selectLook(0);
const posts=[
  {title:'How to wear an oversized tee',topic:'Style notes',items:[5,0],body:[
    'Start with the shoulder seam. On a relaxed tee it lands a few centimetres down the arm, letting the sleeve fall away from the body. Look for cotton with enough weight to hold that line.',
    'With wide trousers, try a single fold at the front of the waistband. Leave the back loose. That small change shows where the trousers start and keeps the fabric moving as you walk.',
    'For a warm afternoon, pair bone cotton with espresso trousers and dark frames. When it cools down, an open shell keeps the light centre of the outfit visible.'
  ]},
  {title:'A weekend in one bag',topic:'Travel',items:[7,5,4],body:[
    'Pack for the first evening before you think about the second morning. Choose one pair of trousers you can wear to dinner and again on the trip home. Wear the heavier shoes out the door.',
    'Lay a clean tee flat at the bottom of the duffel. Roll socks into the corners and put toiletries in a separate pouch near the zip. A folded shirt goes on top so you can lift it out when you arrive.',
    'Keep a cap, headphones and a charger together at one end. On the return trip, use a spare cotton tote to separate worn clothes from the pieces you never reached for.'
  ]},
  {title:'Pairing silver with black',topic:'Objects',items:[3,0,6],body:[
    'Set a polished ring next to a pair of black frames in daylight. The ring picks up a dark reflection along its edge, while the frames catch a thin line of white. That shared contrast makes the two pieces feel connected.',
    'Try a curved signet with wraparound sunglasses. The shape repeats at a different scale, so the pairing works even with a plain cotton tee.',
    'If you add a steel watch, wear the ring on the opposite hand. A little space gives each piece room to catch the light when you move.'
  ]}
];
const cover=i=>`<span class="cover" style="--pos:${i*50}%"></span>`;
$('#posts').innerHTML=posts.map((post,i)=>`<button data-post="${i}">${cover(i)}
  <small>${post.topic} · 1 min read</small>
  <span class="row">${post.title}${icon('diagonal')}</span></button>`).join('');

document.addEventListener('click',event=>{
  const target=event.target.closest('button,a');
  if(!target)return;
  const d=target.dataset;
  if(d.post){
    const post=posts[d.post];
    show(post.title,`<div class="reading">${cover(d.post)}<small>${post.topic}</small>
      ${post.body.map(text=>'<p>'+text+'</p>').join('')}</div>
      <h3>Shop the story</h3>${list(post.items.map(id=>products[id]))}`);
  }
  if(d.pair){
    const [title,a,b]=sets[d.pair];
    show(title,list([products[a],products[b]])+
      `<div class="row">Set total <strong>${money(products[a].price+products[b].price)}</strong></div>
      <p>Select a piece to view details and add it to your bag.</p>`);
  }
  if(d.service)$('#faq').querySelectorAll('details')[d.service].open=true;
  if('journal' in d){dialog.close();$('#journal').scrollIntoView()}
});

