/* =========================================================================
   Motorcycle Spare Parts Shop Management System (POS)
   Plain HTML / CSS / JavaScript. Data is stored in the browser's
   localStorage. No frameworks, no charts - simple and functional.
   ========================================================================= */

const DB_KEY = "speedyPartsDB";
let DB = null;
let currentUser = null;
let cart = [];
let priceMode = "retail";
let lastSale = null;
let currentReport = "daily";

/* ------------------------- Utilities ------------------------- */
function uid(prefix){
  return (prefix||"id") + "_" + Date.now().toString(36) + Math.floor(Math.random()*1000);
}
function money(n){
  n = Number(n)||0;
  return "Rs " + n.toLocaleString("en-PK", {maximumFractionDigits:2});
}
function todayStr(){
  return new Date().toISOString().slice(0,10);
}
function nowStr(){
  return new Date().toLocaleString();
}
function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(()=> t.classList.add("hidden"), 2200);
}
function save(){
  localStorage.setItem(DB_KEY, JSON.stringify(DB));
}

/* ------------------------- Seed Demo Data ------------------------- */
function seedDemoData(){
  const categories = ["Engine Parts","Brake Parts","Clutch Parts","Chain & Sprocket","Electrical Parts",
    "Cables","Tires & Tubes","Body Parts","Lights & Indicators","Engine Oil & Lubricants","Accessories"]
    .map(name => ({id: uid("cat"), name}));

  const brands = ["Honda","Yamaha","Suzuki","Hi-Speed","Other Brands"]
    .map(name => ({id: uid("brand"), name}));

  const cat = n => categories.find(c=>c.name===n).id;
  const br = n => brands.find(b=>b.name===n).id;

  const products = [
    {name:"Piston Kit 70cc", code:"ENG-001", barcode:"8901001", category:cat("Engine Parts"), brand:br("Honda"), model:"CD-70 / Pridor", purchasePrice:850, wholesalePrice:1050, retailPrice:1250, stock:22, lowStockThreshold:5, status:"Active", image:""},
    {name:"Engine Gasket Set", code:"ENG-002", barcode:"8901002", category:cat("Engine Parts"), brand:br("Yamaha"), model:"YB-125Z", purchasePrice:400, wholesalePrice:520, retailPrice:650, stock:15, lowStockThreshold:5, status:"Active", image:""},
    {name:"Front Brake Shoe", code:"BRK-001", barcode:"8901003", category:cat("Brake Parts"), brand:br("Honda"), model:"CD-70", purchasePrice:220, wholesalePrice:300, retailPrice:380, stock:30, lowStockThreshold:8, status:"Active", image:""},
    {name:"Rear Brake Drum", code:"BRK-002", barcode:"8901004", category:cat("Brake Parts"), brand:br("Suzuki"), model:"GS-150", purchasePrice:900, wholesalePrice:1150, retailPrice:1400, stock:6, lowStockThreshold:5, status:"Active", image:""},
    {name:"Clutch Plate Set", code:"CLU-001", barcode:"8901005", category:cat("Clutch Parts"), brand:br("Honda"), model:"CG-125", purchasePrice:650, wholesalePrice:820, retailPrice:1000, stock:18, lowStockThreshold:5, status:"Active", image:""},
    {name:"Chain Sprocket Kit", code:"CHN-001", barcode:"8901006", category:cat("Chain & Sprocket"), brand:br("Hi-Speed"), model:"Universal 70cc", purchasePrice:1100, wholesalePrice:1400, retailPrice:1700, stock:12, lowStockThreshold:4, status:"Active", image:""},
    {name:"Chain Lock Link", code:"CHN-002", barcode:"8901007", category:cat("Chain & Sprocket"), brand:br("Other Brands"), model:"Universal", purchasePrice:50, wholesalePrice:80, retailPrice:120, stock:60, lowStockThreshold:15, status:"Active", image:""},
    {name:"CDI Unit", code:"ELE-001", barcode:"8901008", category:cat("Electrical Parts"), brand:br("Yamaha"), model:"YBR-125", purchasePrice:1200, wholesalePrice:1500, retailPrice:1850, stock:9, lowStockThreshold:3, status:"Active", image:""},
    {name:"Ignition Coil", code:"ELE-002", barcode:"8901009", category:cat("Electrical Parts"), brand:br("Honda"), model:"CD-70", purchasePrice:500, wholesalePrice:650, retailPrice:800, stock:14, lowStockThreshold:5, status:"Active", image:""},
    {name:"Clutch Cable", code:"CAB-001", barcode:"8901010", category:cat("Cables"), brand:br("Hi-Speed"), model:"Universal", purchasePrice:120, wholesalePrice:170, retailPrice:220, stock:40, lowStockThreshold:10, status:"Active", image:""},
    {name:"Speedometer Cable", code:"CAB-002", barcode:"8901011", category:cat("Cables"), brand:br("Other Brands"), model:"Universal", purchasePrice:100, wholesalePrice:150, retailPrice:190, stock:25, lowStockThreshold:8, status:"Active", image:""},
    {name:"Tyre 2.75-18", code:"TYR-001", barcode:"8901012", category:cat("Tires & Tubes"), brand:br("Other Brands"), model:"Universal", purchasePrice:1800, wholesalePrice:2100, retailPrice:2500, stock:10, lowStockThreshold:4, status:"Active", image:""},
    {name:"Tube 2.75-18", code:"TYR-002", barcode:"8901013", category:cat("Tires & Tubes"), brand:br("Other Brands"), model:"Universal", purchasePrice:280, wholesalePrice:360, retailPrice:450, stock:35, lowStockThreshold:10, status:"Active", image:""},
    {name:"Side Panel Set", code:"BOD-001", barcode:"8901014", category:cat("Body Parts"), brand:br("Suzuki"), model:"GS-150", purchasePrice:1400, wholesalePrice:1750, retailPrice:2100, stock:4, lowStockThreshold:3, status:"Active", image:""},
    {name:"Fuel Tank Cap", code:"BOD-002", barcode:"8901015", category:cat("Body Parts"), brand:br("Honda"), model:"CG-125", purchasePrice:350, wholesalePrice:450, retailPrice:560, stock:11, lowStockThreshold:4, status:"Active", image:""},
    {name:"Headlight Assembly", code:"LGT-001", barcode:"8901016", category:cat("Lights & Indicators"), brand:br("Yamaha"), model:"YBR-125", purchasePrice:950, wholesalePrice:1200, retailPrice:1450, stock:7, lowStockThreshold:3, status:"Active", image:""},
    {name:"Indicator Light Pair", code:"LGT-002", barcode:"8901017", category:cat("Lights & Indicators"), brand:br("Other Brands"), model:"Universal", purchasePrice:200, wholesalePrice:280, retailPrice:350, stock:20, lowStockThreshold:6, status:"Active", image:""},
    {name:"Engine Oil 1L (20W50)", code:"OIL-001", barcode:"8901018", category:cat("Engine Oil & Lubricants"), brand:br("Hi-Speed"), model:"Universal", purchasePrice:550, wholesalePrice:680, retailPrice:800, stock:50, lowStockThreshold:12, status:"Active", image:""},
    {name:"Chain Lubricant Spray", code:"OIL-002", barcode:"8901019", category:cat("Engine Oil & Lubricants"), brand:br("Other Brands"), model:"Universal", purchasePrice:300, wholesalePrice:400, retailPrice:500, stock:2, lowStockThreshold:6, status:"Active", image:""},
    {name:"Handle Grip Set", code:"ACC-001", barcode:"8901020", category:cat("Accessories"), brand:br("Other Brands"), model:"Universal", purchasePrice:150, wholesalePrice:220, retailPrice:280, stock:28, lowStockThreshold:8, status:"Active", image:""}
  ].map(p => ({id: uid("prod"), ...p}));

  const suppliers = [
    {id: uid("sup"), name:"Al-Karam Auto Parts", phone:"0300-1234567", address:"Shahrah-e-Faisal, Karachi", outstandingBalance:0},
    {id: uid("sup"), name:"Punjab Motors Traders", phone:"0321-9876543", address:"Bund Road, Lahore", outstandingBalance:0},
    {id: uid("sup"), name:"Speedy Imports Co.", phone:"0333-5551122", address:"Hall Road, Lahore", outstandingBalance:0}
  ];

  const customers = [
    {id: uid("cus"), name:"Walk-in Customer", phone:"-", address:"-", type:"Retail", dueBalance:0, locked:true},
    {id: uid("cus"), name:"Bilal Motors (Wholesale)", phone:"0300-1112233", address:"Band Road, Lahore", type:"Wholesale", dueBalance:0},
    {id: uid("cus"), name:"Ahmed Ali", phone:"0312-4445566", address:"Model Town, Lahore", type:"Retail", dueBalance:0}
  ];

  const users = [
    {id: uid("usr"), name:"Shop Admin", username:"admin", password:"admin123", role:"Admin"},
    {id: uid("usr"), name:"Shop Manager", username:"manager", password:"manager123", role:"Manager"},
    {id: uid("usr"), name:"Cashier Boy", username:"cashier", password:"cashier123", role:"Cashier"}
  ];

  const expenses = [
    {id: uid("exp"), date: todayStr(), category:"Shop Rent", description:"Monthly shop rent", amount:35000},
    {id: uid("exp"), date: todayStr(), category:"Electricity Bills", description:"July electricity bill", amount:8500},
    {id: uid("exp"), date: todayStr(), category:"Salaries", description:"Staff salary advance", amount:15000}
  ];

  DB = {
    categories, brands, products, suppliers, customers, users, expenses,
    purchases: [], sales: [], returns: [], stockLog: [],
    settings: {shopName:"Motorcycle Spare Parts Shop", address:"Main Bazaar, Lahore, Pakistan",
      phone:"0300-0000000", footer:"Thank you for shopping with us!", theme:"light"},
    counters: {invoice: 1000, po: 500}
  };

  // seed one demo purchase
  const p1 = products[0], p2 = products[3];
  const poNo = "PO-" + (DB.counters.po++);
  DB.purchases.push({
    id: uid("pur"), poNo, date: todayStr(), supplier: suppliers[0].id,
    items: [
      {productId:p1.id, name:p1.name, qty:10, cost:p1.purchasePrice, total:10*p1.purchasePrice},
      {productId:p2.id, name:p2.name, qty:5, cost:p2.purchasePrice, total:5*p2.purchasePrice}
    ],
    total: 10*p1.purchasePrice + 5*p2.purchasePrice,
    paid: 5000, due: (10*p1.purchasePrice + 5*p2.purchasePrice) - 5000
  });
  suppliers[0].outstandingBalance = DB.purchases[0].due;

  // seed two demo sales
  const s1items = [{productId:p1.id, name:p1.name, qty:2, price:p1.retailPrice, total:2*p1.retailPrice}];
  const s1total = s1items.reduce((a,i)=>a+i.total,0);
  DB.sales.push({
    id: uid("sale"), invoiceNo:"INV-"+(DB.counters.invoice++), date: todayStr(),
    customer: customers[2].id, customerType:"Retail", items:s1items,
    subtotal:s1total, discount:0, tax:0, total:s1total, payment:"Cash", paid:s1total, due:0
  });

  const p3 = products[9];
  const s2items = [{productId:p3.id, name:p3.name, qty:6, price:p3.wholesalePrice, total:6*p3.wholesalePrice}];
  const s2total = s2items.reduce((a,i)=>a+i.total,0);
  DB.sales.push({
    id: uid("sale"), invoiceNo:"INV-"+(DB.counters.invoice++), date: todayStr(),
    customer: customers[1].id, customerType:"Wholesale", items:s2items,
    subtotal:s2total, discount:50, tax:0, total:s2total-50, payment:"Credit", paid:500, due:(s2total-50-500)
  });
  customers[1].dueBalance = DB.sales[1].due;

  save();
}

function loadDB(){
  const raw = localStorage.getItem(DB_KEY);
  if(raw){
    try{ DB = JSON.parse(raw); return; }catch(e){ /* fallthrough to reseed */ }
  }
  seedDemoData();
}

/* ------------------------- Auth ------------------------- */
function doLogin(){
  const u = document.getElementById("loginUsername").value.trim();
  const p = document.getElementById("loginPassword").value;
  const user = DB.users.find(x => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
  const err = document.getElementById("loginError");
  if(!user){
    err.textContent = "Invalid username or password.";
    return;
  }
  err.textContent = "";
  currentUser = user;
  sessionStorage.setItem("speedyPartsSession", JSON.stringify(user));
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  document.getElementById("userChip").textContent = user.name + " (" + user.role + ")";
  applyRolePermissions();
  boot();
}
function doLogout(){
  sessionStorage.removeItem("speedyPartsSession");
  currentUser = null;
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("loginUsername").value = "";
  document.getElementById("loginPassword").value = "";
}
function applyRolePermissions(){
  const role = currentUser.role;
  const hideForCashier = ["dashboard","purchases","suppliers","expenses","reports","users","settings"];
  const hideForManager = ["users"];
  document.querySelectorAll(".nav-btn").forEach(btn=>{
    const s = btn.dataset.section;
    btn.classList.remove("hidden");
    if(role === "Cashier" && hideForCashier.includes(s)) btn.classList.add("hidden");
    if(role === "Manager" && hideForManager.includes(s)) btn.classList.add("hidden");
  });
}

/* ------------------------- Navigation ------------------------- */
function goSection(section){
  document.querySelectorAll(".section").forEach(s=>s.classList.add("hidden"));
  document.getElementById("sec-"+section).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.remove("active"));
  const btn = document.querySelector('.nav-btn[data-section="'+section+'"]');
  if(btn) btn.classList.add("active");
  const titles = {pos:"Point of Sale", dashboard:"Dashboard", products:"Product Management",
    categories:"Categories", brands:"Brands", purchases:"Purchase Management", suppliers:"Supplier Management",
    customers:"Customer Management", inventory:"Inventory Management", expenses:"Expense Management",
    salesreturn:"Sales Return", reports:"Reports", users:"User Management", settings:"Settings"};
  document.getElementById("sectionTitle").textContent = titles[section] || section;

  if(section === "pos") renderPOS();
  if(section === "dashboard") renderDashboard();
  if(section === "products") renderProductsTable();
  if(section === "categories") renderCategoriesTable();
  if(section === "brands") renderBrandsTable();
  if(section === "purchases") renderPurchasesTable();
  if(section === "suppliers") renderSuppliersTable();
  if(section === "customers") renderCustomersTable();
  if(section === "inventory") renderInventoryTable();
  if(section === "expenses") renderExpensesTable();
  if(section === "salesreturn") renderSalesForReturn();
  if(section === "reports") renderReport();
  if(section === "users") renderUsersTable();
  if(section === "settings") loadSettingsForm();

  if(window.innerWidth <= 1000) document.getElementById("sidebar").classList.remove("show");
}
function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("show");
  document.getElementById("sidebar").classList.toggle("collapsed");
}

/* ------------------------- Generic Modal ------------------------- */
function openModal(html){
  document.getElementById("modalBox").innerHTML = html;
  document.getElementById("modalOverlay").classList.remove("hidden");
}
function closeModal(){
  document.getElementById("modalOverlay").classList.add("hidden");
  document.getElementById("modalBox").innerHTML = "";
}

/* ------------------------- Dropdown option builders ------------------------- */
function categoryOptions(selected){
  return DB.categories.map(c => `<option value="${c.id}" ${c.id===selected?"selected":""}>${c.name}</option>`).join("");
}
function brandOptions(selected){
  return DB.brands.map(b => `<option value="${b.id}" ${b.id===selected?"selected":""}>${b.name}</option>`).join("");
}
function supplierOptions(selected){
  return DB.suppliers.map(s => `<option value="${s.id}" ${s.id===selected?"selected":""}>${s.name}</option>`).join("");
}
function customerOptions(selected){
  return DB.customers.map(c => `<option value="${c.id}" ${c.id===selected?"selected":""}>${c.name} (${c.type})</option>`).join("");
}
function productOptions(selected){
  return DB.products.map(p => `<option value="${p.id}" ${p.id===selected?"selected":""}>${p.name} [${p.code}]</option>`).join("");
}
function categoryName(id){ const c = DB.categories.find(x=>x.id===id); return c ? c.name : "-"; }
function brandName(id){ const b = DB.brands.find(x=>x.id===id); return b ? b.name : "-"; }
function supplierName(id){ const s = DB.suppliers.find(x=>x.id===id); return s ? s.name : "-"; }
function customerName(id){ const c = DB.customers.find(x=>x.id===id); return c ? c.name : "Walk-in"; }
function productById(id){ return DB.products.find(p=>p.id===id); }

/* =========================================================================
   PRODUCTS
   ========================================================================= */
function openProductModal(id){
  const p = id ? productById(id) : null;
  openModal(`
    <h3>${p? "Edit" : "Add"} Product</h3>
    <div class="form-row">
      <div class="form-group"><label>Product Name</label><input type="text" id="pf_name" value="${p? p.name:""}"></div>
      <div class="form-group"><label>Code / Part Number</label><input type="text" id="pf_code" value="${p? p.code:""}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Barcode</label><input type="text" id="pf_barcode" value="${p? p.barcode:""}"></div>
      <div class="form-group"><label>Compatible Model</label><input type="text" id="pf_model" value="${p? p.model:""}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Category</label><select id="pf_category">${categoryOptions(p?p.category:null)}</select></div>
      <div class="form-group"><label>Brand</label><select id="pf_brand">${brandOptions(p?p.brand:null)}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Purchase Price</label><input type="number" id="pf_purchase" value="${p? p.purchasePrice:0}"></div>
      <div class="form-group"><label>Wholesale Price</label><input type="number" id="pf_wholesale" value="${p? p.wholesalePrice:0}"></div>
      <div class="form-group"><label>Retail Price</label><input type="number" id="pf_retail" value="${p? p.retailPrice:0}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Stock Quantity</label><input type="number" id="pf_stock" value="${p? p.stock:0}"></div>
      <div class="form-group"><label>Low Stock Threshold</label><input type="number" id="pf_threshold" value="${p? p.lowStockThreshold:5}"></div>
      <div class="form-group"><label>Status</label>
        <select id="pf_status">
          <option ${p&&p.status==="Active"?"selected":""}>Active</option>
          <option ${p&&p.status==="Inactive"?"selected":""}>Inactive</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>Product Image URL (optional)</label><input type="text" id="pf_image" value="${p? p.image:""}" placeholder="https://..."></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveProduct('${p?p.id:""}')">Save Product</button>
    </div>
  `);
}
function saveProduct(id){
  const data = {
    name: document.getElementById("pf_name").value.trim(),
    code: document.getElementById("pf_code").value.trim(),
    barcode: document.getElementById("pf_barcode").value.trim(),
    model: document.getElementById("pf_model").value.trim(),
    category: document.getElementById("pf_category").value,
    brand: document.getElementById("pf_brand").value,
    purchasePrice: Number(document.getElementById("pf_purchase").value)||0,
    wholesalePrice: Number(document.getElementById("pf_wholesale").value)||0,
    retailPrice: Number(document.getElementById("pf_retail").value)||0,
    stock: Number(document.getElementById("pf_stock").value)||0,
    lowStockThreshold: Number(document.getElementById("pf_threshold").value)||5,
    status: document.getElementById("pf_status").value,
    image: document.getElementById("pf_image").value.trim()
  };
  if(!data.name || !data.code){ showToast("Name and Code are required."); return; }
  if(id){
    const p = productById(id);
    Object.assign(p, data);
  } else {
    DB.products.push({id: uid("prod"), ...data});
  }
  save();
  closeModal();
  renderProductsTable();
  showToast("Product saved.");
}
function deleteProduct(id){
  if(!confirm("Delete this product?")) return;
  DB.products = DB.products.filter(p=>p.id!==id);
  save();
  renderProductsTable();
}
function renderProductsTable(){
  const search = (document.getElementById("productSearch")?.value || "").toLowerCase();
  const body = document.getElementById("productsBody");
  const rows = DB.products.filter(p =>
    p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search) || (p.barcode||"").includes(search)
  ).map(p => `
    <tr>
      <td>${p.image? `<img class="thumb" src="${p.image}">` : "📦"}</td>
      <td>${p.name}</td>
      <td>${p.code}</td>
      <td>${p.barcode||"-"}</td>
      <td>${categoryName(p.category)}</td>
      <td>${brandName(p.brand)}</td>
      <td>${p.model||"-"}</td>
      <td>${money(p.purchasePrice)}</td>
      <td>${money(p.wholesalePrice)}</td>
      <td>${money(p.retailPrice)}</td>
      <td>${p.stock <= p.lowStockThreshold ? `<span class="badge badge-red">${p.stock}</span>` : p.stock}</td>
      <td>${p.status==="Active"?`<span class="badge badge-green">Active</span>`:`<span class="badge badge-gray">Inactive</span>`}</td>
      <td>
        <button class="tbtn" title="Edit" onclick="openProductModal('${p.id}')">✏️</button>
        <button class="tbtn" title="Delete" onclick="deleteProduct('${p.id}')">🗑️</button>
      </td>
    </tr>
  `).join("");
  body.innerHTML = rows || `<tr><td colspan="13" style="text-align:center;color:var(--text-muted)">No products found.</td></tr>`;
}

/* =========================================================================
   CATEGORIES
   ========================================================================= */
function openCategoryModal(id){
  const c = id ? DB.categories.find(x=>x.id===id) : null;
  openModal(`
    <h3>${c?"Edit":"Add"} Category</h3>
    <div class="form-group"><label>Category Name</label><input type="text" id="cf_name" value="${c?c.name:""}"></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveCategory('${c?c.id:""}')">Save</button>
    </div>
  `);
}
function saveCategory(id){
  const name = document.getElementById("cf_name").value.trim();
  if(!name){ showToast("Category name required."); return; }
  if(id){ DB.categories.find(x=>x.id===id).name = name; }
  else { DB.categories.push({id: uid("cat"), name}); }
  save(); closeModal(); renderCategoriesTable();
}
function deleteCategory(id){
  if(!confirm("Delete this category?")) return;
  DB.categories = DB.categories.filter(c=>c.id!==id);
  save(); renderCategoriesTable();
}
function renderCategoriesTable(){
  const body = document.getElementById("categoriesBody");
  body.innerHTML = DB.categories.map(c => `
    <tr>
      <td>${c.name}</td>
      <td>${DB.products.filter(p=>p.category===c.id).length}</td>
      <td>
        <button class="tbtn" onclick="openCategoryModal('${c.id}')">✏️</button>
        <button class="tbtn" onclick="deleteCategory('${c.id}')">🗑️</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">No categories.</td></tr>`;
}

/* =========================================================================
   BRANDS
   ========================================================================= */
function openBrandModal(id){
  const b = id ? DB.brands.find(x=>x.id===id) : null;
  openModal(`
    <h3>${b?"Edit":"Add"} Brand</h3>
    <div class="form-group"><label>Brand Name</label><input type="text" id="bf_name" value="${b?b.name:""}"></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveBrand('${b?b.id:""}')">Save</button>
    </div>
  `);
}
function saveBrand(id){
  const name = document.getElementById("bf_name").value.trim();
  if(!name){ showToast("Brand name required."); return; }
  if(id){ DB.brands.find(x=>x.id===id).name = name; }
  else { DB.brands.push({id: uid("brand"), name}); }
  save(); closeModal(); renderBrandsTable();
}
function deleteBrand(id){
  if(!confirm("Delete this brand?")) return;
  DB.brands = DB.brands.filter(b=>b.id!==id);
  save(); renderBrandsTable();
}
function renderBrandsTable(){
  const body = document.getElementById("brandsBody");
  body.innerHTML = DB.brands.map(b => `
    <tr>
      <td>${b.name}</td>
      <td>${DB.products.filter(p=>p.brand===b.id).length}</td>
      <td>
        <button class="tbtn" onclick="openBrandModal('${b.id}')">✏️</button>
        <button class="tbtn" onclick="deleteBrand('${b.id}')">🗑️</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">No brands.</td></tr>`;
}

/* =========================================================================
   POINT OF SALE
   ========================================================================= */
function renderPOS(){
  // populate category filter
  const catSel = document.getElementById("posCategoryFilter");
  catSel.innerHTML = `<option value="">All Categories</option>` + categoryOptions(null);
  // populate customer list
  const cusSel = document.getElementById("posCustomer");
  cusSel.innerHTML = `<option value="">Walk-in Customer</option>` +
    DB.customers.filter(c=>!c.locked).map(c=>`<option value="${c.id}">${c.name} (${c.type})</option>`).join("");

  document.getElementById("posSearch").oninput = renderPOSGrid;
  document.getElementById("posCategoryFilter").onchange = renderPOSGrid;

  renderPOSGrid();
  renderCart();
}
function renderPOSGrid(){
  const search = document.getElementById("posSearch").value.toLowerCase();
  const catFilter = document.getElementById("posCategoryFilter").value;
  const grid = document.getElementById("posGrid");
  const items = DB.products.filter(p => p.status === "Active" &&
    (p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search) || (p.barcode||"").includes(search)) &&
    (!catFilter || p.category === catFilter)
  );
  grid.innerHTML = items.map(p => {
    const price = priceMode === "wholesale" ? p.wholesalePrice : p.retailPrice;
    const low = p.stock <= p.lowStockThreshold;
    return `
      <button class="pos-card" onclick="addToCart('${p.id}')" ${p.stock<=0?"disabled style='opacity:.4;cursor:not-allowed'":""}>
        ${p.image? `<img src="${p.image}">` : ""}
        <div class="pname">${p.name}</div>
        <div class="pcode">${p.code}</div>
        <div class="pprice">${money(price)}</div>
        <div class="pstock ${low?'low':''}">Stock: ${p.stock}</div>
      </button>
    `;
  }).join("") || `<p class="empty-msg">No products match your search.</p>`;
}
function setPriceMode(mode){
  priceMode = mode;
  document.querySelectorAll(".mode-btn").forEach(b=>b.classList.toggle("active", b.dataset.mode===mode));
  // update prices of items already in cart
  cart.forEach(item=>{
    const p = productById(item.productId);
    if(p) item.price = mode==="wholesale" ? p.wholesalePrice : p.retailPrice;
  });
  renderPOSGrid();
  renderCart();
}
function addToCart(productId){
  const p = productById(productId);
  if(!p || p.stock <= 0){ showToast("Product out of stock."); return; }
  const existing = cart.find(i=>i.productId===productId);
  const price = priceMode==="wholesale" ? p.wholesalePrice : p.retailPrice;
  if(existing){
    if(existing.qty + 1 > p.stock){ showToast("Not enough stock available."); return; }
    existing.qty++;
  } else {
    cart.push({productId, name:p.name, qty:1, price, stock:p.stock});
  }
  renderCart();
}
function changeQty(index, val){
  const p = productById(cart[index].productId);
  let qty = Number(val);
  if(qty < 1) qty = 1;
  if(qty > p.stock){ showToast("Not enough stock available."); qty = p.stock; }
  cart[index].qty = qty;
  renderCart();
}
function removeFromCart(index){
  cart.splice(index,1);
  renderCart();
}
function clearCart(){
  cart = [];
  document.getElementById("posDiscount").value = 0;
  document.getElementById("posTax").value = 0;
  document.getElementById("posPaid").value = 0;
  renderCart();
}
function cartTotals(){
  const subtotal = cart.reduce((a,i)=>a+i.qty*i.price,0);
  const discount = Number(document.getElementById("posDiscount")?.value)||0;
  const taxPct = Number(document.getElementById("posTax")?.value)||0;
  const taxAmt = (subtotal - discount) * (taxPct/100);
  const total = Math.max(0, subtotal - discount + taxAmt);
  return {subtotal, discount, taxPct, taxAmt, total};
}
function renderCart(){
  const body = document.getElementById("cartBody");
  document.getElementById("cartEmptyMsg").classList.toggle("hidden", cart.length>0);
  body.innerHTML = cart.map((i,idx)=>`
    <tr>
      <td>${i.name}</td>
      <td><input type="number" min="1" value="${i.qty}" onchange="changeQty(${idx}, this.value)"></td>
      <td>${money(i.price)}</td>
      <td>${money(i.qty*i.price)}</td>
      <td><button class="tbtn" onclick="removeFromCart(${idx})">✖</button></td>
    </tr>
  `).join("");
  const t = cartTotals();
  document.getElementById("sumSubtotal").textContent = money(t.subtotal);
  document.getElementById("sumTotal").textContent = money(t.total);
  const payMethod = document.getElementById("posPayment").value;
  const paidInput = document.getElementById("posPaid");
  if(payMethod !== "Credit" && !paidInput.dataset.userEdited){
    paidInput.value = t.total.toFixed(0);
  }
  const paid = Number(paidInput.value)||0;
  const due = Math.max(0, t.total - paid);
  document.getElementById("sumDue").textContent = money(due);
}
document.addEventListener("input", function(e){
  if(e.target && e.target.id === "posPaid") e.target.dataset.userEdited = "1";
});

function completeSale(){
  if(cart.length === 0){ showToast("Cart is empty."); return; }
  for(const i of cart){
    const p = productById(i.productId);
    if(!p || i.qty > p.stock){ showToast(`Not enough stock for ${i.name}`); return; }
  }
  const t = cartTotals();
  const paid = Number(document.getElementById("posPaid").value)||0;
  const due = Math.max(0, t.total - paid);
  const payment = document.getElementById("posPayment").value;
  const customerId = document.getElementById("posCustomer").value;

  const sale = {
    id: uid("sale"),
    invoiceNo: "INV-" + (DB.counters.invoice++),
    date: todayStr(),
    time: nowStr(),
    customer: customerId || null,
    customerType: priceMode === "wholesale" ? "Wholesale" : "Retail",
    items: cart.map(i=>({productId:i.productId, name:i.name, qty:i.qty, price:i.price, total:i.qty*i.price})),
    subtotal: t.subtotal, discount: t.discount, taxPct: t.taxPct, taxAmt: t.taxAmt,
    total: t.total, payment, paid, due, cashier: currentUser.name
  };

  // deduct stock + log
  cart.forEach(i=>{
    const p = productById(i.productId);
    p.stock -= i.qty;
    DB.stockLog.push({id:uid("stk"), date: todayStr(), productId:p.id, productName:p.name, type:"Sale", qty:-i.qty, note:"Sale "+sale.invoiceNo});
  });

  // update customer due balance if applicable
  if(customerId && due > 0){
    const c = DB.customers.find(x=>x.id===customerId);
    if(c) c.dueBalance = (c.dueBalance||0) + due;
  }

  DB.sales.push(sale);
  save();
  lastSale = sale;
  clearCart();
  document.getElementById("posPaid").dataset.userEdited = "";
  showReceipt(sale);
  showToast("Sale completed: " + sale.invoiceNo);
}

/* ------------------------- Receipt (80mm thermal) ------------------------- */
function buildReceiptHTML(sale){
  const s = DB.settings;
  const itemsRows = sale.items.map(i => `
    <tr>
      <td>${i.name}<br><span style="font-size:10px">${i.qty} x ${money(i.price)}</span></td>
      <td class="right">${money(i.total)}</td>
    </tr>
  `).join("");
  return `
    <h2>${s.shopName}</h2>
    <p>${s.address}</p>
    <p>Ph: ${s.phone}</p>
    <hr>
    <p class="center">Invoice: ${sale.invoiceNo}<br>${sale.time || sale.date}</p>
    <p>Customer: ${customerName(sale.customer)} | ${sale.customerType} Sale<br>Cashier: ${sale.cashier||""}</p>
    <hr>
    <table>${itemsRows}</table>
    <hr>
    <table>
      <tr><td>Subtotal</td><td class="right">${money(sale.subtotal)}</td></tr>
      <tr><td>Discount</td><td class="right">${money(sale.discount)}</td></tr>
      <tr><td>Tax (${sale.taxPct||0}%)</td><td class="right">${money(sale.taxAmt||0)}</td></tr>
      <tr class="rtot"><td>TOTAL</td><td class="right">${money(sale.total)}</td></tr>
      <tr><td>Paid (${sale.payment})</td><td class="right">${money(sale.paid)}</td></tr>
      <tr><td>Due</td><td class="right">${money(sale.due)}</td></tr>
    </table>
    <hr>
    <p>${s.footer}</p>
    <p>--- ${sale.customerType} Receipt ---</p>
  `;
}
function showReceipt(sale){
  document.getElementById("receiptPrintArea").innerHTML = buildReceiptHTML(sale);
  document.getElementById("receiptOverlay").classList.remove("hidden");
}
function closeReceipt(){
  document.getElementById("receiptOverlay").classList.add("hidden");
}
function printReceipt(){
  window.print();
}
function shareWhatsapp(){
  if(!lastSale){ return; }
  const sale = lastSale;
  let text = `*${DB.settings.shopName}*\nInvoice: ${sale.invoiceNo}\nDate: ${sale.date}\n\n`;
  sale.items.forEach(i=> text += `${i.name} x${i.qty} = ${money(i.total)}\n`);
  text += `\nTotal: ${money(sale.total)}\nPaid: ${money(sale.paid)}\nDue: ${money(sale.due)}\n\nThank you for shopping with us!`;
  const phone = sale.customer ? (DB.customers.find(c=>c.id===sale.customer)?.phone || "") : "";
  const cleanPhone = (phone||"").replace(/[^0-9]/g,"");
  const url = "https://wa.me/" + (cleanPhone||"") + "?text=" + encodeURIComponent(text);
  window.open(url, "_blank");
}

/* =========================================================================
   PURCHASES
   ========================================================================= */
let purchaseTempItems = [];
function openPurchaseModal(){
  purchaseTempItems = [];
  openModal(`
    <h3>New Purchase Order</h3>
    <div class="form-group"><label>Supplier</label><select id="pu_supplier">${supplierOptions(null)}</select></div>
    <div class="form-row">
      <div class="form-group"><label>Product</label><select id="pu_product">${productOptions(null)}</select></div>
      <div class="form-group"><label>Qty</label><input type="number" id="pu_qty" value="1" min="1"></div>
      <div class="form-group"><label>Cost</label><input type="number" id="pu_cost" value="0"></div>
    </div>
    <button class="btn btn-outline" onclick="addPurchaseItem()">+ Add Item</button>
    <table class="data-table" style="margin-top:10px"><thead><tr><th>Product</th><th>Qty</th><th>Cost</th><th>Total</th><th></th></tr></thead><tbody id="pu_items_body"></tbody></table>
    <div class="form-group" style="margin-top:10px"><label>Paid Amount</label><input type="number" id="pu_paid" value="0"></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="savePurchase()">Save Purchase</button>
    </div>
  `);
  const prodSel = document.getElementById("pu_product");
  prodSel.onchange = () => {
    const p = productById(prodSel.value);
    document.getElementById("pu_cost").value = p ? p.purchasePrice : 0;
  };
  if(prodSel.value) prodSel.onchange();
}
function addPurchaseItem(){
  const productId = document.getElementById("pu_product").value;
  const p = productById(productId);
  const qty = Number(document.getElementById("pu_qty").value)||1;
  const cost = Number(document.getElementById("pu_cost").value)||0;
  purchaseTempItems.push({productId, name:p.name, qty, cost, total:qty*cost});
  renderPurchaseTempItems();
}
function removePurchaseItem(idx){
  purchaseTempItems.splice(idx,1);
  renderPurchaseTempItems();
}
function renderPurchaseTempItems(){
  document.getElementById("pu_items_body").innerHTML = purchaseTempItems.map((i,idx)=>`
    <tr><td>${i.name}</td><td>${i.qty}</td><td>${money(i.cost)}</td><td>${money(i.total)}</td>
    <td><button class="tbtn" onclick="removePurchaseItem(${idx})">✖</button></td></tr>
  `).join("");
}
function savePurchase(){
  if(purchaseTempItems.length===0){ showToast("Add at least one item."); return; }
  const supplierId = document.getElementById("pu_supplier").value;
  const paid = Number(document.getElementById("pu_paid").value)||0;
  const total = purchaseTempItems.reduce((a,i)=>a+i.total,0);
  const due = Math.max(0, total-paid);
  const purchase = {
    id: uid("pur"), poNo: "PO-" + (DB.counters.po++), date: todayStr(),
    supplier: supplierId, items: purchaseTempItems, total, paid, due
  };
  // update stock
  purchaseTempItems.forEach(i=>{
    const p = productById(i.productId);
    p.stock += i.qty;
    p.purchasePrice = i.cost;
    DB.stockLog.push({id:uid("stk"), date: todayStr(), productId:p.id, productName:p.name, type:"Purchase", qty:i.qty, note:"Purchase "+purchase.poNo});
  });
  // update supplier balance
  const sup = DB.suppliers.find(s=>s.id===supplierId);
  if(sup) sup.outstandingBalance = (sup.outstandingBalance||0) + due;

  DB.purchases.push(purchase);
  save();
  closeModal();
  renderPurchasesTable();
  showToast("Purchase saved and stock updated.");
}
function renderPurchasesTable(){
  const body = document.getElementById("purchasesBody");
  body.innerHTML = DB.purchases.slice().reverse().map(p=>`
    <tr>
      <td>${p.poNo}</td><td>${p.date}</td><td>${supplierName(p.supplier)}</td>
      <td>${p.items.length} item(s)</td><td>${money(p.total)}</td><td>${money(p.paid)}</td>
      <td>${p.due>0?`<span class="badge badge-red">${money(p.due)}</span>`:`<span class="badge badge-green">Paid</span>`}</td>
      <td><button class="tbtn" onclick='viewPurchase("${p.id}")'>👁️</button></td>
    </tr>
  `).join("") || `<tr><td colspan="8" style="text-align:center;color:var(--text-muted)">No purchases yet.</td></tr>`;
}
function viewPurchase(id){
  const p = DB.purchases.find(x=>x.id===id);
  const rows = p.items.map(i=>`<tr><td>${i.name}</td><td>${i.qty}</td><td>${money(i.cost)}</td><td>${money(i.total)}</td></tr>`).join("");
  openModal(`
    <h3>Purchase ${p.poNo}</h3>
    <p>Supplier: ${supplierName(p.supplier)} | Date: ${p.date}</p>
    <table class="data-table"><thead><tr><th>Product</th><th>Qty</th><th>Cost</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
    <p style="margin-top:10px">Total: ${money(p.total)} | Paid: ${money(p.paid)} | Due: ${money(p.due)}</p>
    <div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">Close</button></div>
  `);
}

/* =========================================================================
   SUPPLIERS
   ========================================================================= */
function openSupplierModal(id){
  const s = id ? DB.suppliers.find(x=>x.id===id) : null;
  openModal(`
    <h3>${s?"Edit":"Add"} Supplier</h3>
    <div class="form-group"><label>Name</label><input type="text" id="sf_name" value="${s?s.name:""}"></div>
    <div class="form-group"><label>Phone</label><input type="text" id="sf_phone" value="${s?s.phone:""}"></div>
    <div class="form-group"><label>Address</label><input type="text" id="sf_address" value="${s?s.address:""}"></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveSupplier('${s?s.id:""}')">Save</button>
    </div>
  `);
}
function saveSupplier(id){
  const data = {
    name: document.getElementById("sf_name").value.trim(),
    phone: document.getElementById("sf_phone").value.trim(),
    address: document.getElementById("sf_address").value.trim()
  };
  if(!data.name){ showToast("Supplier name required."); return; }
  if(id){ Object.assign(DB.suppliers.find(x=>x.id===id), data); }
  else { DB.suppliers.push({id: uid("sup"), outstandingBalance:0, ...data}); }
  save(); closeModal(); renderSuppliersTable();
}
function deleteSupplier(id){
  if(!confirm("Delete this supplier?")) return;
  DB.suppliers = DB.suppliers.filter(s=>s.id!==id);
  save(); renderSuppliersTable();
}
function paySupplier(id){
  const s = DB.suppliers.find(x=>x.id===id);
  const amt = Number(prompt("Enter payment amount towards " + s.name + " (Outstanding: " + money(s.outstandingBalance) + ")", "0"));
  if(!amt || amt<=0) return;
  s.outstandingBalance = Math.max(0, s.outstandingBalance - amt);
  if(!s.paymentHistory) s.paymentHistory = [];
  s.paymentHistory.push({date: todayStr(), amount: amt});
  save(); renderSuppliersTable();
  showToast("Payment recorded.");
}
function viewSupplierHistory(id){
  const s = DB.suppliers.find(x=>x.id===id);
  const history = s.paymentHistory || [];
  const rows = history.slice().reverse().map(h=>`<tr><td>${h.date}</td><td>${money(h.amount)}</td></tr>`).join("");
  const purchases = DB.purchases.filter(p=>p.supplier===id);
  const purchaseRows = purchases.map(p=>`<tr><td>${p.poNo}</td><td>${p.date}</td><td>${money(p.total)}</td><td>${money(p.paid)}</td><td>${money(p.due)}</td></tr>`).join("");
  openModal(`
    <h3>${s.name} - History</h3>
    <p>Current Outstanding Balance: <b>${money(s.outstandingBalance)}</b></p>
    <h4>Purchase History</h4>
    <table class="data-table"><thead><tr><th>PO No</th><th>Date</th><th>Total</th><th>Paid</th><th>Due</th></tr></thead>
    <tbody>${purchaseRows || '<tr><td colspan="5" style="text-align:center">No purchases yet.</td></tr>'}</tbody></table>
    <h4>Payment History</h4>
    <table class="data-table"><thead><tr><th>Date</th><th>Amount Paid</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="2" style="text-align:center">No payments recorded yet.</td></tr>'}</tbody></table>
    <div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">Close</button></div>
  `);
}
function renderSuppliersTable(){
  const body = document.getElementById("suppliersBody");
  body.innerHTML = DB.suppliers.map(s=>`
    <tr>
      <td>${s.name}</td><td>${s.phone}</td><td>${s.address}</td>
      <td>${s.outstandingBalance>0?`<span class="badge badge-red">${money(s.outstandingBalance)}</span>`:`<span class="badge badge-green">Clear</span>`}</td>
      <td>
        <button class="tbtn" title="Payment History" onclick="viewSupplierHistory('${s.id}')">📒</button>
        <button class="tbtn" onclick="openSupplierModal('${s.id}')">✏️</button>
        <button class="tbtn" onclick="paySupplier('${s.id}')">💵</button>
        <button class="tbtn" onclick="deleteSupplier('${s.id}')">🗑️</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No suppliers.</td></tr>`;
}

/* =========================================================================
   CUSTOMERS
   ========================================================================= */
function openCustomerModal(id){
  const c = id ? DB.customers.find(x=>x.id===id) : null;
  openModal(`
    <h3>${c?"Edit":"Add"} Customer</h3>
    <div class="form-group"><label>Name</label><input type="text" id="cuf_name" value="${c?c.name:""}"></div>
    <div class="form-group"><label>Phone</label><input type="text" id="cuf_phone" value="${c?c.phone:""}"></div>
    <div class="form-group"><label>Address</label><input type="text" id="cuf_address" value="${c?c.address:""}"></div>
    <div class="form-group"><label>Default Sale Type</label>
      <select id="cuf_type">
        <option ${c&&c.type==="Retail"?"selected":""}>Retail</option>
        <option ${c&&c.type==="Wholesale"?"selected":""}>Wholesale</option>
      </select>
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveCustomer('${c?c.id:""}')">Save</button>
    </div>
  `);
}
function saveCustomer(id){
  const data = {
    name: document.getElementById("cuf_name").value.trim(),
    phone: document.getElementById("cuf_phone").value.trim(),
    address: document.getElementById("cuf_address").value.trim(),
    type: document.getElementById("cuf_type").value
  };
  if(!data.name){ showToast("Customer name required."); return; }
  if(id){ Object.assign(DB.customers.find(x=>x.id===id), data); }
  else { DB.customers.push({id: uid("cus"), dueBalance:0, ...data}); }
  save(); closeModal(); renderCustomersTable();
}
function deleteCustomer(id){
  const c = DB.customers.find(x=>x.id===id);
  if(c && c.locked){ showToast("Cannot delete default Walk-in customer."); return; }
  if(!confirm("Delete this customer?")) return;
  DB.customers = DB.customers.filter(c=>c.id!==id);
  save(); renderCustomersTable();
}
function payCustomer(id){
  const c = DB.customers.find(x=>x.id===id);
  const amt = Number(prompt("Enter payment received from " + c.name + " (Due: " + money(c.dueBalance) + ")", "0"));
  if(!amt || amt<=0) return;
  c.dueBalance = Math.max(0, c.dueBalance - amt);
  save(); renderCustomersTable();
  showToast("Payment recorded.");
}
function viewLedger(id){
  const c = DB.customers.find(x=>x.id===id);
  const sales = DB.sales.filter(s=>s.customer===id);
  const rows = sales.map(s=>`<tr><td>${s.invoiceNo}</td><td>${s.date}</td><td>${money(s.total)}</td><td>${money(s.paid)}</td><td>${money(s.due)}</td></tr>`).join("");
  openModal(`
    <h3>Ledger: ${c.name}</h3>
    <p>Total Due Balance: <b>${money(c.dueBalance)}</b></p>
    <table class="data-table"><thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Paid</th><th>Due</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5" style="text-align:center">No purchase history.</td></tr>'}</tbody></table>
    <div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">Close</button></div>
  `);
}
function renderCustomersTable(){
  const body = document.getElementById("customersBody");
  body.innerHTML = DB.customers.map(c=>`
    <tr>
      <td>${c.name}</td><td>${c.phone}</td><td>${c.address}</td><td>${c.type}</td>
      <td>${c.dueBalance>0?`<span class="badge badge-red">${money(c.dueBalance)}</span>`:`<span class="badge badge-green">Clear</span>`}</td>
      <td>
        <button class="tbtn" title="Ledger" onclick="viewLedger('${c.id}')">📒</button>
        <button class="tbtn" onclick="openCustomerModal('${c.id}')">✏️</button>
        <button class="tbtn" onclick="payCustomer('${c.id}')">💵</button>
        <button class="tbtn" onclick="deleteCustomer('${c.id}')">🗑️</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No customers.</td></tr>`;
}

/* =========================================================================
   INVENTORY
   ========================================================================= */
function openStockModal(){
  openModal(`
    <h3>Stock In / Out / Adjustment / Transfer</h3>
    <div class="form-group"><label>Product</label><select id="st_product">${productOptions(null)}</select></div>
    <div class="form-group"><label>Type</label>
      <select id="st_type">
        <option>Stock In</option><option>Stock Out</option><option>Adjustment</option><option>Transfer</option>
      </select>
    </div>
    <div class="form-group"><label>Quantity</label><input type="number" id="st_qty" value="1" min="1"></div>
    <div class="form-group"><label>Note</label><input type="text" id="st_note" placeholder="Reason / destination etc."></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveStockMove()">Save</button>
    </div>
  `);
}
function saveStockMove(){
  const productId = document.getElementById("st_product").value;
  const type = document.getElementById("st_type").value;
  const qty = Number(document.getElementById("st_qty").value)||0;
  const note = document.getElementById("st_note").value.trim();
  const p = productById(productId);
  if(!p || qty<=0){ showToast("Invalid entry."); return; }
  let delta = 0;
  if(type === "Stock In" || type === "Adjustment") delta = qty;
  if(type === "Stock Out" || type === "Transfer") delta = -qty;
  if(p.stock + delta < 0){ showToast("Stock cannot go negative."); return; }
  p.stock += delta;
  DB.stockLog.push({id:uid("stk"), date: todayStr(), productId:p.id, productName:p.name, type, qty:delta, note});
  save();
  closeModal();
  renderInventoryTable();
  showToast("Stock updated.");
}
function renderInventoryTable(){
  const body = document.getElementById("inventoryBody");
  body.innerHTML = DB.stockLog.slice().reverse().map(l=>`
    <tr><td>${l.date}</td><td>${l.productName}</td><td>${l.type}</td>
    <td style="color:${l.qty<0?'var(--danger)':'var(--success)'}">${l.qty>0?'+':''}${l.qty}</td><td>${l.note||"-"}</td></tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No stock movements yet.</td></tr>`;
}

/* =========================================================================
   EXPENSES
   ========================================================================= */
function openExpenseModal(id){
  const e = id ? DB.expenses.find(x=>x.id===id) : null;
  openModal(`
    <h3>${e?"Edit":"Add"} Expense</h3>
    <div class="form-group"><label>Date</label><input type="date" id="ef_date" value="${e?e.date:todayStr()}"></div>
    <div class="form-group"><label>Category</label>
      <select id="ef_category">
        ${["Shop Rent","Electricity Bills","Salaries","Internet Bills","Transportation","Miscellaneous Expenses"]
          .map(c=>`<option ${e&&e.category===c?"selected":""}>${c}</option>`).join("")}
      </select>
    </div>
    <div class="form-group"><label>Description</label><input type="text" id="ef_desc" value="${e?e.description:""}"></div>
    <div class="form-group"><label>Amount</label><input type="number" id="ef_amount" value="${e?e.amount:0}"></div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveExpense('${e?e.id:""}')">Save</button>
    </div>
  `);
}
function saveExpense(id){
  const data = {
    date: document.getElementById("ef_date").value || todayStr(),
    category: document.getElementById("ef_category").value,
    description: document.getElementById("ef_desc").value.trim(),
    amount: Number(document.getElementById("ef_amount").value)||0
  };
  if(id){ Object.assign(DB.expenses.find(x=>x.id===id), data); }
  else { DB.expenses.push({id: uid("exp"), ...data}); }
  save(); closeModal(); renderExpensesTable();
}
function deleteExpense(id){
  if(!confirm("Delete this expense?")) return;
  DB.expenses = DB.expenses.filter(e=>e.id!==id);
  save(); renderExpensesTable();
}
function renderExpensesTable(){
  const body = document.getElementById("expensesBody");
  body.innerHTML = DB.expenses.slice().reverse().map(e=>`
    <tr>
      <td>${e.date}</td><td>${e.category}</td><td>${e.description||"-"}</td><td>${money(e.amount)}</td>
      <td>
        <button class="tbtn" onclick="openExpenseModal('${e.id}')">✏️</button>
        <button class="tbtn" onclick="deleteExpense('${e.id}')">🗑️</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No expenses recorded.</td></tr>`;
}

/* =========================================================================
   SALES RETURN
   ========================================================================= */
function renderSalesForReturn(){
  const search = (document.getElementById("returnSearch")?.value || "").toLowerCase();
  const body = document.getElementById("returnBody");
  const rows = DB.sales.filter(s => s.invoiceNo.toLowerCase().includes(search) || customerName(s.customer).toLowerCase().includes(search))
    .slice().reverse().map(s=>`
    <tr>
      <td>${s.invoiceNo}</td><td>${s.date}</td><td>${customerName(s.customer)}</td><td>${s.customerType}</td>
      <td>${money(s.total)}</td>
      <td><button class="tbtn" onclick="openReturnModal('${s.id}')">↩️ Return</button></td>
    </tr>
  `).join("");
  body.innerHTML = rows || `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No sales found.</td></tr>`;
}
function openReturnModal(saleId){
  const s = DB.sales.find(x=>x.id===saleId);
  const rows = s.items.map((i,idx)=>`
    <tr>
      <td>${i.name}</td><td>${i.qty}</td><td>${money(i.price)}</td>
      <td><input type="number" min="0" max="${i.qty}" value="0" id="ret_qty_${idx}" style="width:60px"></td>
    </tr>
  `).join("");
  openModal(`
    <h3>Return Items - ${s.invoiceNo}</h3>
    <table class="data-table"><thead><tr><th>Item</th><th>Sold Qty</th><th>Price</th><th>Return Qty</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="processReturn('${s.id}')">Confirm Return</button>
    </div>
  `);
}
function processReturn(saleId){
  const s = DB.sales.find(x=>x.id===saleId);
  const items = [];
  s.items.forEach((i,idx)=>{
    const qty = Number(document.getElementById("ret_qty_"+idx).value)||0;
    if(qty>0) items.push({productId:i.productId, name:i.name, qty, price:i.price, total:qty*i.price});
  });
  if(items.length===0){ showToast("Enter a return quantity."); return; }
  items.forEach(i=>{
    const p = productById(i.productId);
    if(p){
      p.stock += i.qty;
      DB.stockLog.push({id:uid("stk"), date: todayStr(), productId:p.id, productName:p.name, type:"Return", qty:i.qty, note:"Return for "+s.invoiceNo});
    }
  });
  const totalReturned = items.reduce((a,i)=>a+i.total,0);
  DB.returns.push({id: uid("ret"), saleId:s.id, invoiceNo:s.invoiceNo, date: todayStr(), items, totalReturned});
  // reduce customer due if applicable
  if(s.customer){
    const c = DB.customers.find(x=>x.id===s.customer);
    if(c) c.dueBalance = Math.max(0, (c.dueBalance||0) - totalReturned);
  }
  save();
  closeModal();
  renderSalesForReturn();
  showToast("Return processed: " + money(totalReturned));
}

/* =========================================================================
   DASHBOARD
   ========================================================================= */
function renderDashboard(){
  const today = todayStr();
  const totalSales = DB.sales.reduce((a,s)=>a+s.total,0);
  const todaySales = DB.sales.filter(s=>s.date===today).reduce((a,s)=>a+s.total,0);
  const totalPurchases = DB.purchases.reduce((a,p)=>a+p.total,0);
  const todayPurchases = DB.purchases.filter(p=>p.date===today).reduce((a,p)=>a+p.total,0);
  const totalExpenses = DB.expenses.reduce((a,e)=>a+e.amount,0);
  // profit = sales revenue - cost of goods sold (using purchase price) - expenses
  let cogs = 0;
  DB.sales.forEach(s=> s.items.forEach(i=>{
    const p = productById(i.productId);
    cogs += (p? p.purchasePrice : 0) * i.qty;
  }));
  const totalProfit = totalSales - cogs - totalExpenses;

  const cards = [
    {label:"Total Sales", value: money(totalSales)},
    {label:"Today's Sales", value: money(todaySales)},
    {label:"Total Purchases", value: money(totalPurchases)},
    {label:"Today's Purchases", value: money(todayPurchases)},
    {label:"Total Profit", value: money(totalProfit)},
    {label:"Total Expenses", value: money(totalExpenses)}
  ];
  document.getElementById("dashCards").innerHTML = cards.map(c=>`
    <div class="dash-card"><div class="label">${c.label}</div><div class="value">${c.value}</div></div>
  `).join("");

  const low = DB.products.filter(p=>p.stock <= p.lowStockThreshold);
  document.getElementById("dashLowStock").innerHTML = low.map(p=>`
    <tr><td>${p.name}</td><td>${p.code}</td><td style="color:var(--danger)">${p.stock}</td><td>${p.lowStockThreshold}</td></tr>
  `).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">All stock levels are healthy.</td></tr>`;

  const recent = DB.sales.slice().reverse().slice(0,8);
  document.getElementById("dashRecentSales").innerHTML = recent.map(s=>`
    <tr><td>${s.invoiceNo}</td><td>${customerName(s.customer)}</td><td>${s.customerType}</td><td>${money(s.total)}</td><td>${s.date}</td></tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No sales yet.</td></tr>`;
}

/* =========================================================================
   REPORTS
   ========================================================================= */
function inRange(dateStr, from, to){
  if(from && dateStr < from) return false;
  if(to && dateStr > to) return false;
  return true;
}
function renderReport(){
  const from = document.getElementById("reportFrom").value;
  const to = document.getElementById("reportTo").value;
  const head = document.getElementById("reportHead");
  const body = document.getElementById("reportBody");
  let headHtml = "", rows = [];

  if(currentReport === "daily" || currentReport === "monthly"){
    const groups = {};
    DB.sales.filter(s=>inRange(s.date, from, to)).forEach(s=>{
      const key = currentReport === "daily" ? s.date : s.date.slice(0,7);
      if(!groups[key]) groups[key] = {orders:0, total:0};
      groups[key].orders++; groups[key].total += s.total;
    });
    headHtml = `<tr><th>${currentReport==="daily"?"Date":"Month"}</th><th>Orders</th><th>Total Sales</th></tr>`;
    rows = Object.keys(groups).sort().reverse().map(k=>`<tr><td>${k}</td><td>${groups[k].orders}</td><td>${money(groups[k].total)}</td></tr>`);
  }
  else if(currentReport === "purchase"){
    headHtml = `<tr><th>PO No</th><th>Date</th><th>Supplier</th><th>Total</th><th>Paid</th><th>Due</th></tr>`;
    rows = DB.purchases.filter(p=>inRange(p.date, from, to)).map(p=>`<tr><td>${p.poNo}</td><td>${p.date}</td><td>${supplierName(p.supplier)}</td><td>${money(p.total)}</td><td>${money(p.paid)}</td><td>${money(p.due)}</td></tr>`);
  }
  else if(currentReport === "profit"){
    const sales = DB.sales.filter(s=>inRange(s.date, from, to));
    const revenue = sales.reduce((a,s)=>a+s.total,0);
    let cogs = 0;
    sales.forEach(s=> s.items.forEach(i=>{ const p = productById(i.productId); cogs += (p?p.purchasePrice:0)*i.qty; }));
    const exp = DB.expenses.filter(e=>inRange(e.date, from, to)).reduce((a,e)=>a+e.amount,0);
    headHtml = `<tr><th>Metric</th><th>Amount</th></tr>`;
    rows = [
      `<tr><td>Total Revenue</td><td>${money(revenue)}</td></tr>`,
      `<tr><td>Cost of Goods Sold</td><td>${money(cogs)}</td></tr>`,
      `<tr><td>Gross Profit</td><td>${money(revenue-cogs)}</td></tr>`,
      `<tr><td>Total Expenses</td><td>${money(exp)}</td></tr>`,
      `<tr class="rtot"><td><b>Net Profit</b></td><td><b>${money(revenue-cogs-exp)}</b></td></tr>`
    ];
  }
  else if(currentReport === "expense"){
    headHtml = `<tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr>`;
    rows = DB.expenses.filter(e=>inRange(e.date, from, to)).map(e=>`<tr><td>${e.date}</td><td>${e.category}</td><td>${e.description||"-"}</td><td>${money(e.amount)}</td></tr>`);
  }
  else if(currentReport === "customer"){
    headHtml = `<tr><th>Customer</th><th>Type</th><th>Total Purchased</th><th>Due Balance</th></tr>`;
    rows = DB.customers.map(c=>{
      const total = DB.sales.filter(s=>s.customer===c.id && inRange(s.date, from, to)).reduce((a,s)=>a+s.total,0);
      return `<tr><td>${c.name}</td><td>${c.type}</td><td>${money(total)}</td><td>${money(c.dueBalance)}</td></tr>`;
    });
  }
  else if(currentReport === "supplier"){
    headHtml = `<tr><th>Supplier</th><th>Total Purchased</th><th>Outstanding Balance</th></tr>`;
    rows = DB.suppliers.map(s=>{
      const total = DB.purchases.filter(p=>p.supplier===s.id && inRange(p.date, from, to)).reduce((a,p)=>a+p.total,0);
      return `<tr><td>${s.name}</td><td>${money(total)}</td><td>${money(s.outstandingBalance)}</td></tr>`;
    });
  }
  else if(currentReport === "stock"){
    headHtml = `<tr><th>Product</th><th>Code</th><th>Category</th><th>Current Stock</th><th>Stock Value (Cost)</th></tr>`;
    rows = DB.products.map(p=>`<tr><td>${p.name}</td><td>${p.code}</td><td>${categoryName(p.category)}</td><td>${p.stock}</td><td>${money(p.stock*p.purchasePrice)}</td></tr>`);
  }
  else if(currentReport === "lowstock"){
    headHtml = `<tr><th>Product</th><th>Code</th><th>Stock</th><th>Threshold</th></tr>`;
    rows = DB.products.filter(p=>p.stock<=p.lowStockThreshold).map(p=>`<tr><td>${p.name}</td><td>${p.code}</td><td>${p.stock}</td><td>${p.lowStockThreshold}</td></tr>`);
  }

  head.innerHTML = headHtml;
  body.innerHTML = rows.join("") || `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No data for selected range.</td></tr>`;
}
document.addEventListener("click", function(e){
  if(e.target.classList && e.target.classList.contains("rtab")){
    document.querySelectorAll(".rtab").forEach(b=>b.classList.remove("active"));
    e.target.classList.add("active");
    currentReport = e.target.dataset.r;
    renderReport();
  }
});
function exportReportCSV(){
  const table = document.getElementById("reportTable");
  let csv = [];
  table.querySelectorAll("tr").forEach(tr=>{
    const cells = Array.from(tr.children).map(td=>'"'+td.textContent.replace(/"/g,'""')+'"');
    csv.push(cells.join(","));
  });
  const blob = new Blob([csv.join("\n")], {type:"text/csv"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "report_" + currentReport + "_" + todayStr() + ".csv";
  a.click();
}
function printReport(){
  const table = document.getElementById("reportTable").outerHTML;
  const w = window.open("", "_blank");
  w.document.write(`<html><head><title>Report</title>
    <style>body{font-family:Arial;padding:20px} table{width:100%;border-collapse:collapse} td,th{border:1px solid #ccc;padding:6px;font-size:12px;text-align:left}</style>
    </head><body><h2>${DB.settings.shopName} - Report</h2>${table}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(()=>w.print(), 300);
}

/* =========================================================================
   USERS
   ========================================================================= */
function openUserModal(id){
  const u = id ? DB.users.find(x=>x.id===id) : null;
  openModal(`
    <h3>${u?"Edit":"Add"} User</h3>
    <div class="form-group"><label>Full Name</label><input type="text" id="uf_name" value="${u?u.name:""}"></div>
    <div class="form-group"><label>Username</label><input type="text" id="uf_username" value="${u?u.username:""}"></div>
    <div class="form-group"><label>Password</label><input type="text" id="uf_password" value="${u?u.password:""}"></div>
    <div class="form-group"><label>Role</label>
      <select id="uf_role">
        <option ${u&&u.role==="Admin"?"selected":""}>Admin</option>
        <option ${u&&u.role==="Manager"?"selected":""}>Manager</option>
        <option ${u&&u.role==="Cashier"?"selected":""}>Cashier</option>
      </select>
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveUser('${u?u.id:""}')">Save</button>
    </div>
  `);
}
function saveUser(id){
  const data = {
    name: document.getElementById("uf_name").value.trim(),
    username: document.getElementById("uf_username").value.trim(),
    password: document.getElementById("uf_password").value,
    role: document.getElementById("uf_role").value
  };
  if(!data.name || !data.username || !data.password){ showToast("All fields are required."); return; }
  if(id){ Object.assign(DB.users.find(x=>x.id===id), data); }
  else { DB.users.push({id: uid("usr"), ...data}); }
  save(); closeModal(); renderUsersTable();
}
function deleteUser(id){
  if(DB.users.length<=1){ showToast("At least one user must remain."); return; }
  if(!confirm("Delete this user?")) return;
  DB.users = DB.users.filter(u=>u.id!==id);
  save(); renderUsersTable();
}
function renderUsersTable(){
  const body = document.getElementById("usersBody");
  body.innerHTML = DB.users.map(u=>`
    <tr>
      <td>${u.name}</td><td>${u.username}</td><td>${u.role}</td>
      <td>
        <button class="tbtn" onclick="openUserModal('${u.id}')">✏️</button>
        <button class="tbtn" onclick="deleteUser('${u.id}')">🗑️</button>
      </td>
    </tr>
  `).join("");
}

/* =========================================================================
   SETTINGS
   ========================================================================= */
function loadSettingsForm(){
  const s = DB.settings;
  document.getElementById("setShopName").value = s.shopName;
  document.getElementById("setShopAddress").value = s.address;
  document.getElementById("setShopPhone").value = s.phone;
  document.getElementById("setShopFooter").value = s.footer;
}
function saveSettings(){
  DB.settings.shopName = document.getElementById("setShopName").value.trim();
  DB.settings.address = document.getElementById("setShopAddress").value.trim();
  DB.settings.phone = document.getElementById("setShopPhone").value.trim();
  DB.settings.footer = document.getElementById("setShopFooter").value.trim();
  save();
  showToast("Settings saved.");
}
function backupData(){
  const blob = new Blob([JSON.stringify(DB, null, 2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "speedyparts_backup_" + todayStr() + ".json";
  a.click();
}
function restoreData(evt){
  const file = evt.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e){
    try{
      const parsed = JSON.parse(e.target.result);
      DB = parsed;
      save();
      showToast("Backup restored successfully.");
      goSection("dashboard");
    }catch(err){
      showToast("Invalid backup file.");
    }
  };
  reader.readAsText(file);
}
function resetAllData(){
  if(!confirm("This will erase all current data and restore demo data. Continue?")) return;
  localStorage.removeItem(DB_KEY);
  seedDemoData();
  showToast("Demo data restored.");
  goSection("dashboard");
}

/* =========================================================================
   THEME + CLOCK + BOOT
   ========================================================================= */
function toggleTheme(){
  document.body.classList.toggle("dark");
  DB.settings.theme = document.body.classList.contains("dark") ? "dark" : "light";
  save();
}
function tickClock(){
  document.getElementById("clock").textContent = new Date().toLocaleString();
}

function boot(){
  goSection("pos");
  tickClock();
  setInterval(tickClock, 1000);
}

/* Nav button clicks */
document.addEventListener("DOMContentLoaded", function(){
  loadDB();
  if(DB.settings.theme === "dark") document.body.classList.add("dark");

  document.querySelectorAll(".nav-btn").forEach(btn=>{
    btn.addEventListener("click", ()=> goSection(btn.dataset.section));
  });
  document.getElementById("posPayment").addEventListener("change", function(){
    document.getElementById("posPaid").dataset.userEdited = "";
    renderCart();
  });

  // auto-login if session exists
  const sess = sessionStorage.getItem("speedyPartsSession");
  if(sess){
    try{
      currentUser = JSON.parse(sess);
      document.getElementById("loginScreen").classList.add("hidden");
      document.getElementById("appShell").classList.remove("hidden");
      document.getElementById("userChip").textContent = currentUser.name + " (" + currentUser.role + ")";
      applyRolePermissions();
      boot();
    }catch(e){ /* ignore, show login */ }
  }

  // allow Enter key on login
  document.getElementById("loginPassword").addEventListener("keyup", e=>{ if(e.key==="Enter") doLogin(); });
});
