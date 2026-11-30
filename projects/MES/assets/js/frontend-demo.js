// Front-end demo mode: all data stays in this browser (localStorage).
const MES = {
  read(key, fallback=[]) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  write(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  user() { return this.read('mesCurrentUser', null); },
  requests() { return this.read('mesRequests', []); },
  id() { return 'MR-' + Date.now().toString(36).toUpperCase(); }
};
document.addEventListener('DOMContentLoaded', () => {
  const login = document.getElementById('loginForm');
  const register = document.getElementById('registerForm');
  if (register) register.addEventListener('submit', e => {
    e.preventDefault();
    const full_name=document.getElementById('fullName').value.trim(), email=document.getElementById('email').value.trim().toLowerCase(), phone=document.getElementById('phone').value.trim(), password=document.getElementById('password').value, confirm=document.getElementById('confirmPassword').value;
    if(password!==confirm) return alert('كلمتا المرور غير متطابقتين');
    const users=MES.read('mesUsers',[]); if(users.some(u=>u.email===email)) return alert('هذا البريد مسجل بالفعل');
    users.push({id:Date.now(),full_name,email,phone,password}); MES.write('mesUsers',users); alert('تم إنشاء الحساب بنجاح'); location.href='login.html';
  });
  if (login) login.addEventListener('submit', e => {
    e.preventDefault(); const email=document.getElementById('email').value.trim().toLowerCase(), password=document.getElementById('password').value;
    const user=MES.read('mesUsers',[]).find(u=>u.email===email && u.password===password);
    if(!user) return alert('بيانات الدخول غير صحيحة. أنشئ حسابًا تجريبيًا أولًا.');
    const {password:_,...safe}=user; MES.write('mesCurrentUser',safe); location.href='index.html';
  });
  const authMenu=document.getElementById('authMenu'); if(authMenu){ const u=MES.user(); authMenu.innerHTML=u?`<a href="#" id="mesLogout">خروج (${u.full_name})</a>`:'<a href="login.html">دخول</a>'; document.getElementById('mesLogout')?.addEventListener('click',e=>{e.preventDefault();localStorage.removeItem('mesCurrentUser');location.reload();}); }
  const form=document.getElementById('maintenanceForm'); if(form) form.addEventListener('submit',e=>{
    e.preventDefault(); const u=MES.user(); if(!u){alert('يرجى تسجيل الدخول قبل إرسال طلب الصيانة');location.href='login.html';return;}
    const req={request_id:MES.id(),user_id:u.id,hospital:document.getElementById('hospital')?.value||'',governorate:document.getElementById('governorate')?.value||'',department:document.getElementById('department')?.value||'',device_type:document.getElementById('device')?.value||'',serial:document.getElementById('serial')?.value||'',fault:document.getElementById('fault')?.value||'',problem_description:document.getElementById('description')?.value||'',status:'تم الاستلام',created_at:new Date().toLocaleString()};
    const all=MES.requests(); all.push(req); MES.write('mesRequests',all); MES.write('mesLastRequest',req); location.href='request-success.html';
  });
  const container=document.getElementById('requestContainer'); if(container){const u=MES.user(); if(!u){container.innerHTML='<div class="glass-box"><h2>يرجى تسجيل الدخول</h2><a class="btn primary" href="login.html">تسجيل الدخول</a></div>';return;} const list=MES.requests().filter(r=>r.user_id===u.id).reverse(); container.innerHTML=list.length?list.map(r=>`<div class="glass-box" style="margin-bottom:20px"><span class="badge">${r.status}</span><h2>تفاصيل الطلب</h2><p><strong>رقم الطلب:</strong> ${r.request_id}</p><p><strong>الجهاز:</strong> ${r.device_type}</p><p><strong>المستشفى:</strong> ${r.hospital}</p><p><strong>وصف المشكلة:</strong> ${r.problem_description}</p><p><strong>تاريخ الإرسال:</strong> ${r.created_at}</p><button class="btn secondary cancel-btn" data-id="${r.request_id}">إلغاء الطلب</button></div>`).join(''):'<div class="glass-box"><h2>لا توجد طلبات صيانة حتى الآن</h2><a class="btn primary" href="maintenance-request.html">إنشاء طلب صيانة</a></div>'; container.querySelectorAll('.cancel-btn').forEach(b=>b.addEventListener('click',()=>{if(confirm('هل تريد إلغاء الطلب؟')){const all=MES.requests();const r=all.find(x=>x.request_id===b.dataset.id);if(r)r.status='ملغي';MES.write('mesRequests',all);location.reload();}}));}
  const last=MES.read('mesLastRequest',null); if(last && location.pathname.endsWith('request-success.html')){const p=document.querySelector('.page-header p');if(p)p.textContent='تم حفظ طلبك محليًا. رقم الطلب: '+last.request_id;}
});
