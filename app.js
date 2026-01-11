// LocalStorage-backed real UI prototype (browser-openable)
const db = JSON.parse(localStorage.getItem('gct_db')||'{}');
db.users ||= [];
db.pool ||= [];
db.adminBalance ||= 0;
localStorage.setItem('gct_db', JSON.stringify(db));

let current = null;

function save(){ localStorage.setItem('gct_db', JSON.stringify(db)); }

function show(id){
  document.querySelectorAll('section').forEach(s=>s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function acctNo(){ return Math.floor(1000000000 + Math.random()*9000000000).toString(); }

function register(){
  const name=r_name.value.trim(), email=r_email.value.trim(), pass=r_pass.value;
  if(!name||!email||!pass) return alert('Fill all fields');
  if(db.users.find(u=>u.email===email)) return alert('Email exists');
  const user={name,email,pass,acct:acctNo(),balance:0,status:'ACTIVE'};
  db.users.push(user); save();
  alert('Registered. Login now.');
  show('login');
}

function login(){
  const email=l_email.value.trim(), pass=l_pass.value;
  current = db.users.find(u=>u.email===email && u.pass===pass);
  if(!current) return alert('Invalid login');
  renderUser(); show('dashboard');
}

function renderUser(){
  u_name.textContent=current.name;
  u_acct.textContent=current.acct;
  u_bal.textContent=current.balance;
  renderPool();
  renderAdmin();
}

function contribute(){
  if(db.pool.length>=11) return alert('Pool full');
  const amt=Number(plan.value);
  db.pool.push({email:current.email, amt});
  save(); renderPool();
  if(db.pool.length===11) settle();
}

function settle(){
  const firstEmail=db.pool[0].email;
  const first=db.users.find(u=>u.email===firstEmail);
  const total=db.pool.slice(1,10).reduce((s,p)=>s+p.amt,0);
  const charges=10500; // fixed breakdown total
  const tenPercent=total*0.10;
  const credit=total-tenPercent-charges;
  first.balance+=credit;
  db.adminBalance+=tenPercent+charges+db.pool[10].amt;
  db.pool=[];
  save(); renderUser();
  alert('Pool cycle completed.');
}

function withdraw(){
  const amt=Number(w_amt.value);
  if(amt<1000) return alert('Minimum withdrawal is ₦1000');
  if(amt>current.balance) return alert('Insufficient balance');
  current.balance-=amt; save(); renderUser();
  alert('Withdrawal requested (prototype).');
}

function renderPool(){
  pool.innerHTML='';
  db.pool.forEach((p,i)=>{
    const li=document.createElement('li');
    li.textContent=`Position ${i+1}: ${p.email} — ₦${p.amt}`;
    pool.appendChild(li);
  });
}

function renderAdmin(){
  admin_users.innerHTML='';
  db.users.forEach(u=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${u.name}</td><td>${u.email}</td><td>${u.acct}</td><td>₦${u.balance}</td><td>${u.status}</td>`;
    admin_users.appendChild(tr);
  });
  a_bal.textContent=db.adminBalance;
}
