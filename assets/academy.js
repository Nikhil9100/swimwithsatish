const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh1cml6bWpzZHRwbnlncnphdWZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2NTY4ODYsImV4cCI6MjExMzIzMjg4Nn0.IWtmZxWMB2Ptwhg_rlWIjkfIxulmy17JytJeG3Z5XWQ';
(()=>{
const $=id=>document.getElementById(id), esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let token='', students=[], fees=[], marks=[], tab='Students', selected, timer
const root='https://xurizmjsdtpnygrzaufc.supabase.co/'
async function api(path,data,method=data?'POST':'GET'){
 const res=await fetch(root+path,{method,cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+(token||key),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:data?JSON.stringify(data):undefined})
 if(res.status===401&&token){location.reload();throw Error()}
 if(!res.ok)throw Error('Request failed')
 const text=await res.text()
 return text?JSON.parse(text):null
}
function notice(msg='',good=false){$('notice').textContent=msg;$('notice').className=good?'good':''}
const options=(list,v)=>list.map(i=>'<option '+(i===v?'selected':'')+'>'+i+'</option>').join('')
const courses=['Goldfish','Mermaid','Shark','Placement','Online']
function fields(s={}){
 $('fields').innerHTML=`
 <label>Student’s full name<input required name="name" minlength="2" maxlength="90" value="${esc(s.name)}"></label>
 <label>Age in years<input name="age" type="number" min="4" max="100" required value="${esc(s.age)}"></label>
 <label class="wide" id="parent">Parent or guardian name<input name="guardian" minlength="2" maxlength="90" value="${esc(s.guardian)}"></label>
 <label>WhatsApp number<input type="tel" name="phone" autocomplete="tel" required placeholder="10 digits or include country code" maxlength="22" value="${esc(s.phone)}"></label>
 <label>Contact email<input name="email" type="email" autocomplete="email" required maxlength="180" value="${esc(s.email)}"></label>
 <label>Programme<select name="program">${options(courses,s.program||'Placement')}</select></label>
 <label>Preferred batch<select name="batch">${options(['Morning','Evening','Online'],s.batch)}</select></label>
 <small class="wide" id="hint"></small>
 <label class="wide"><span id="noteLabel"></span><textarea name="notes" maxlength="500" rows="3">${esc(s.notes)}</textarea></label>
 ${token?'<label>Status<select name="status">'+options(['Pending','Active','Paused','Archived'],s.status)+'</select></label>':''}`
 const f=$('fields').closest('form').elements
 function sync(){
 const online=f.program.value==='Online'
 $('parent').hidden=!f.age.value||+f.age.value>=18
 f.guardian.required=!$('parent').hidden
 if(online)f.batch.value='Online'
 else if(f.batch.value==='Online')f.batch.value='Morning'
 f.batch.options[2].hidden=!online
 f.batch.disabled=online
 $('hint').textContent=online?'₹99 per hour. Confirm your time and payment with Satish before registering.':'Morning 6–9 am · Evening 6–9 pm. Choose Placement if unsure of your group.'
 $('noteLabel').textContent=online?'City or time zone, UPI transaction reference and coaching goal (never enter a PIN or OTP)':'Swimming experience or questions (optional)'
 f.notes.required=online
 f.name.setCustomValidity(f.name.value.trim().length<2?'Enter the full name.':'')
 const age=+f.age.value, range={Goldfish:[4,10],Mermaid:[14,18],Shark:[14,100]}[f.program.value]
 f.age.setCustomValidity(range&&age&&(age<range[0]||age>range[1])?'Choose Placement or a programme for this age.':'')
 f.phone.setCustomValidity(/^\d{10,15}$/.test(f.phone.value.replace(/[+ ()-]/g,''))?'':'Enter 10–15 digits.')
 }
 $('fields').oninput=sync;sync()
}
function details(form){
 const obj=Object.fromEntries(new FormData(form))
 obj.phone=obj.phone.replace(/[+ ()-]/g,'')
 obj.batch=form.elements.batch.value
 if(+obj.age>=18)obj.guardian=''
 return obj
}
if($('signup')){
 const program=new URLSearchParams(location.search).get('course')
 fields({program:courses.includes(program)?program:'Placement'})
 $('signup').onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,d=details(form)
 form.querySelector('button').disabled=true
 try{
 await api('rest/v1/rpc/apply_student',{n:d.name,a:+d.age,g:d.guardian,p:d.phone,e:d.email,c:d.program,b:d.batch,info:d.notes})
 document.querySelector('.registration').innerHTML='<h1>Request received</h1><p>Thank you, '+esc(d.name)+'. Satish will review your registration. If you already registered for this programme, your original request remains on file. Contact the coach for changes or confirmation.</p><a class="btn" href="https://wa.me/919026354993">Contact Satish</a><p><a href="/">Return home</a></p>'
 notice();window.scrollTo(0,0)
 }catch{notice('Could not submit. Check your details and connection, then try again.');form.querySelector('button').disabled=false}
 }
 return
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
const today=new Date(Date.now()+19800000).toISOString().slice(0,10)
$('day').value=$('day').max=today;$('month').value=today.slice(0,7)
const period=()=>$('month').value+'-01'
const money=n=>'₹'+Number(n).toLocaleString('en-IN')
const fee=id=>fees.find(f=>f.student===id&&f.period===period())
const marked=id=>marks.find(m=>m.student===id&&m.day===$('day').value)?.mark
async function all(table){
 const result=[]
 for(let i=0;;i+=500){
 const rows=await api('rest/v1/'+table+'?select=*&order='+(table==='students'?'created_at.desc,id':table==='fees'?'period.desc,student':'day.desc,student')+'&limit=500&offset='+i)
 result.push(...rows)
 if(rows.length<500)return result
 }
}
async function refresh(){
 ;[students,fees,marks]=await Promise.all(['students','fees','attendance'].map(all))
 draw()
}
function draw(){
 const monthly=fees.filter(x=>x.period===period())
 const stats=[['Active students',students.filter(x=>x.status==='Active').length],['Pending review',students.filter(x=>x.status==='Pending').length],['Collected · '+$('month').value,money(monthly.reduce((n,x)=>n+Number(x.paid),0))],['Outstanding',money(monthly.reduce((n,x)=>n+x.due-x.paid,0))]]
 $('stats').innerHTML=stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('when').hidden=tab!=='Attendance';$('monthly').hidden=tab!=='Fees'
 const rows=students.filter(s=>(!$('filter').value||s.status===$('filter').value)&&(!$('group').value||s.batch===$('group').value)&&[s.name,s.email,s.phone,s.program,s.guardian].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()))
 $('list').innerHTML=rows.map(s=>{
 const f=fee(s.id),m=marked(s.id)
 const label=tab==='Fees'?(f?money(f.paid)+' paid · '+money(f.due-f.paid)+' due':'Fee not set'):tab==='Attendance'?m||'Unmarked':esc(s.phone)
 const actions=tab==='Attendance'?['Present','Absent','Excused',...(m?['Clear']:[])]:[tab==='Fees'?'Edit fees':'View student']
 return '<div class="record"><div><b>'+esc(s.name)+'</b><small>'+esc(s.program)+' · '+esc(s.batch)+' · '+esc(s.status)+'</small></div><span>'+label+'</span><div class="tools">'+actions.map(a=>'<button data-id="'+s.id+'" aria-pressed="'+(m===a)+'">'+a+'</button>').join('')+'</div></div>'
 }).join('')||'<p>No matching students.</p>'
}
$('login').onsubmit=async e=>{
 e.preventDefault();notice('Signing in…',true)
 try{
 const session=await api('auth/v1/token?grant_type=password',Object.fromEntries(new FormData(e.target)))
 if(session.user.id!=='6e012fda-9b82-46b5-91ba-7d4086e6bc98')throw Error()
 token=session.access_token
 await refresh();$('gate').hidden=true;$('desk').hidden=false;$('login').reset();notice()
 timer=setTimeout(()=>location.reload(),session.expires_in*1000)
 }catch{token='';notice('Sign-in failed. Check the coach credentials and connection.')}
}
$('logout').onclick=async()=>{try{await api('auth/v1/logout',{})}finally{location.reload()}}
$('refresh').onclick=()=>refresh().catch(()=>notice('Unable to refresh. Please retry.'))
for(const id of ['search','group','filter','month','day'])$(id).oninput=draw
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;notice();draw()})
$('close').onclick=()=>$('editor').close()
function open(title,html){$('fields').oninput=null;$('heading').textContent=title;$('error').textContent='';$('fields').innerHTML=html;$('editor').showModal()}
$('password').onclick=()=>{selected=null;open('Change password','<label class="wide">New password (12+ characters)<input type="password" name="password" required minlength="12" autocomplete="new-password"></label>')}
$('list').onclick=async e=>{
 const id=e.target.dataset.id
 if(!id)return
 selected=students.find(s=>s.id===id)
 if(tab==='Students'){
 open(selected.name,'');fields(selected)
 const history=fees.filter(x=>x.student===id).map(x=>'<li>'+esc(x.period.slice(0,7))+' · '+money(x.paid)+' of '+money(x.due)+' paid · '+esc(x.note)+'</li>').join('')
 const sessions=marks.filter(x=>x.student===id).map(x=>'<li>'+esc(x.day)+' · '+esc(x.mark)+'</li>').join('')
 $('fields').insertAdjacentHTML('beforeend','<details class="wide"><summary>Fee history</summary><ul>'+(history||'<li>No fees recorded</li>')+'</ul></details><details class="wide"><summary>Attendance history</summary><ul>'+(sessions||'<li>No sessions recorded</li>')+'</ul></details>')
 $('fields').insertAdjacentHTML('beforeend','<p class="wide">Registered '+new Date(selected.created_at).toLocaleDateString('en-IN')+' · '+marks.filter(x=>x.student===id&&x.mark==='Present').length+' sessions attended</p>')
 }else if(tab==='Fees'){
 if(!$('month').value)return notice('Choose a month.')
 const f=fee(id)
 open(selected.name,'<strong class="wide">Monthly totals · '+esc($('month').value)+'</strong><label>Fee charged (₹)<input type="number" required min="0" step=".01" name="due" value="'+(f?.due??'')+'"></label><label>Total paid (₹)<input type="number" required min="0" step=".01" name="paid" value="'+(f?.paid??0)+'"></label><label class="wide">Payment dates, method and references<textarea name="note" maxlength="250">'+esc(f?.note)+'</textarea></label>')
 }else{
 const day=$('day').value,mark=e.target.textContent
 if(!day||day>today)return notice('Choose today or an earlier date.')
 try{
 if(mark==='Clear')await api('rest/v1/attendance?student=eq.'+id+'&day=eq.'+day,undefined,'DELETE')
 else await api('rest/v1/attendance',{student:id,day,mark})
 await refresh();notice('Attendance updated.',true)
 }catch{notice('Could not verify attendance. Refresh before retrying.')}
 }
}
$('edit').onsubmit=async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target))
 try{
 if(!selected)await api('auth/v1/user',data,'PUT')
 else if(tab==='Students')await api('rest/v1/students?id=eq.'+selected.id,details(e.target),'PATCH')
 else{
 if(+data.paid>+data.due){$('error').textContent='Paid amount exceeds the fee charged.';return}
 await api('rest/v1/fees',{...data,student:selected.id,period:period(),updated_at:new Date().toISOString()})
 }
 await refresh();$('editor').close();notice('Changes saved.',true)
 }catch{$('error').textContent='Unable to verify changes. Check the values and refresh before retrying.'}
}
})()
