const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh1cml6bWpzZHRwbnlncnphdWZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2NTY4ODYsImV4cCI6MjExMzIzMjg4Nn0.IWtmZxWMB2Ptwhg_rlWIjkfIxulmy17JytJeG3Z5XWQ';
(()=>{
const $=id=>document.getElementById(id), esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let progress=[],updates=[]
let token='', queue=[], students=[], fees=[], marks=[], tab='Students', selected, timer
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
 <h2 class="wide field-title">Swimmer</h2>
 <label>Student’s full name<input required name="name" minlength="2" maxlength="90" value="${esc(s.name)}"></label>
 <label>Age in years<input name="age" type="number" min="4" max="100" required value="${esc(s.age)}"></label>
 <label class="wide" id="parent">Parent or guardian name<input name="guardian" minlength="2" maxlength="90" value="${esc(s.guardian)}"></label>
 <h2 class="wide field-title">Contact details</h2>
 <label>WhatsApp number<input type="tel" name="phone" autocomplete="tel" required placeholder="10 digits or include country code" maxlength="22" value="${esc(s.phone)}"></label>
 <label>Contact email<input name="email" type="email" autocomplete="email" required maxlength="180" value="${esc(s.email)}"></label>
 <h2 class="wide field-title">Training preferences</h2>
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
 $('noteLabel').textContent=online?'City or time zone and coaching goal (never enter a PIN or OTP)':'Swimming experience or questions (optional)'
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
const rpc=(name,args={})=>api('rest/v1/rpc/'+name,args)
if($('checkout')){
 const t=location.hash.slice(1), box=$('checkout')
 rpc('checkout',{t}).then(async order=>{
  if(!order)throw Error()
  const {state,amount,program,payee,vpa}=order
  if(state==='Pending'||state==='Approved'){
   box.innerHTML='<h1>'+(state==='Pending'?'Awaiting verification':'Payment approved')+'</h1><p>'+esc(program)+' · ₹'+amount+'</p><p>Keep this private link to check your status. Do not pay again.</p><a href="/">Return home</a>'
   return
  }
  const link='upi://pay?pa='+encodeURIComponent(vpa)+'&pn='+encodeURIComponent(payee)+'&am='+Number(amount).toFixed(2)+'&cu=INR&tn=Swim%20'+encodeURIComponent(program)
  box.innerHTML=`<h1>${esc(program)} · ₹${amount}</h1>
  <p>Registration received. Save this private page to return after payment.</p>
  ${state==='Rejected'?'<p>Proof declined. Confirm with Satish before making any further payment.</p>':`<canvas id="qr" aria-label="Scan to pay with UPI"></canvas>
  <strong>${esc(payee)}</strong>${esc(vpa)}<p>Check the recipient and amount in your UPI app before paying. If you already paid, skip to uploading proof.</p>
  <a class="btn" href="${esc(link)}">Open UPI app</a>`}
  <form id="proof"><h2>Send payment proof</h2><label>UPI reference or transaction ID<input required name="ref" pattern="[A-Za-z0-9]{8,40}" title="Enter 8–40 letters or digits" autocomplete="off"></label>
  <label>Receipt screenshot (PNG, JPEG or WebP, up to 8 MB)<input required type="file" name="receipt" accept="image/png,image/jpeg,image/webp"></label>
  <small>Show the amount, date, recipient and reference. Hide balances and unrelated details. Never share your PIN.</small><button class="btn">Submit for verification</button></form>`
  if($('qr'))await window.drawQR($('qr'),link,{width:245,margin:4})
  $('proof').onsubmit=async event=>{
   event.preventDefault()
   const form=event.currentTarget,file=form.elements.receipt.files[0],button=form.querySelector('button')
   if(file.size>8388608||!['image/jpeg','image/png','image/webp'].includes(file.type))return notice('Choose a PNG, JPEG or WebP under 8 MB.')
   button.disabled=true
   try{
    const img=await createImageBitmap(file),canvas=document.createElement('canvas')
    const scale=Math.min(1,1800/Math.max(img.width,img.height))
    canvas.width=img.width*scale;canvas.height=img.height*scale
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    img.close()
    const jpeg=canvas.toDataURL('image/jpeg',.83).split(',')[1]
    await rpc('send_proof',{t,ref:form.elements.ref.value.toUpperCase(),jpeg})
    location.reload()
   }catch{button.disabled=false;notice('Unable to confirm upload. Refresh to check status before retrying. Do not pay twice.')}
  }
 }).catch(()=>{box.innerHTML='<h1>Payment unavailable</h1><p>Open the private link from registration or <a href="https://wa.me/919026354993">contact Satish</a>. Do not pay again.</p>'})
 return
}
if($('signup')){
 const program=new URLSearchParams(location.search).get('course')
 fields({program:courses.includes(program)?program:'Placement'})
 $('signup').onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,d=details(form)
 form.querySelector('button').disabled=true;notice('Submitting registration…',true)
 try{
 const ticket=await api('rest/v1/rpc/enroll',{n:d.name,a:+d.age,g:d.guardian,p:d.phone,e:d.email,c:d.program,b:d.batch,info:d.notes})
 if(ticket){location.assign('/payment/#'+ticket);return}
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
const dialog=$('paymentDialog'),body=$('paymentBody')
$('dismiss').onclick=()=>dialog.close()
dialog.onclose=()=>{body.replaceChildren();$('warning').textContent=''}
function payments(rows){
 const visible=queue.filter(q=>rows.some(s=>s.id===q.student))
 $('list').innerHTML='<div class="row"><h2>Payment review</h2><button id="rates">UPI settings</button></div><p>Verify the credit in your bank account before approval. Screenshots alone are not confirmation.</p>'+visible.map(q=>{
 const s=rows.find(x=>x.id===q.student)
 return '<div class="record"><div><b>'+esc(s.name)+' · ₹'+q.amount+'</b>'+esc(q.program)+' · '+esc(q.state)+'<small>'+esc(q.utr)+'</small></div><button data-proof="'+q.id+'">Review proof</button></div>'
 }).join('')+(visible.length?'':'<p>No matching receipts.</p>')
 $('rates').onclick=async()=>{
  try{
   const list=await rpc('coach_rates')
   body.innerHTML=`<h2>UPI settings</h2><form id="ratesForm"><label>UPI ID<input required name="vpa" value="${esc(list[0]?.vpa)}"></label><label>Account holder name<input name="payee" required maxlength="80" value="${esc(list[0]?.payee)}"></label><p>Enter the total due at registration, including joining fees. Leave blank to skip checkout. Changes apply to new registrations only.</p>${courses.filter(c=>c!=='Placement').map(c=>'<label>'+c+' (₹)<input type="number" min="1" max="9999999" step=".01" name="'+c+'" value="'+(list.find(r=>r.program===c)?.amount??'')+'"></label>').join('')}<label><input required type="checkbox"> I verified this UPI account and these fees.</label><button class="btn">Save payment settings</button></form>`
   dialog.showModal()
   $('ratesForm').onsubmit=async e=>{
    e.preventDefault()
    try{await rpc('coach_rates',{settings:Object.fromEntries(new FormData(e.target))});dialog.close();notice('Settings saved for new registrations.',true)}
    catch{$('warning').textContent='Check your UPI ID, payee and fees.'}
   }
  }catch{notice('Could not load payment settings.')}
 }
 for(const button of $('list').querySelectorAll('[data-proof]'))button.onclick=async()=>{
  const pid=button.dataset.proof,q=visible.find(x=>x.id===pid)
  try{
   const image=await rpc('view_proof',{pid})
   if(!image)throw Error()
   body.innerHTML='<h2>'+esc(rows.find(s=>s.id===q.student).name)+' · ₹'+q.amount+'</h2><p>'+esc(q.vpa)+'<br>Reference '+esc(q.utr)+'<br>Submitted '+new Date(q.submitted).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST</p><img alt="Uploaded payment receipt">'+(q.state==='Pending'?'<label><input id="checked" type="checkbox"> I matched the amount and reference to the bank credit. Approval records this payment in the submission month.</label><div class="tools"><button class="btn" id="approve">Approve</button><button id="reject">Reject proof</button></div>':esc(q.state))
   body.querySelector('img').src='data:image/jpeg;base64,'+image
   dialog.showModal()
   if(q.state!=='Pending')return
   for(const choice of ['approve','reject'])$(choice).onclick=async()=>{
    const approve=choice==='approve'
    if(approve&&!$('checked').checked){$('warning').textContent='Verify the bank credit first.';return}
    if(!approve&&!confirm('Reject this proof and allow resubmission?'))return
    try{await rpc('review_payment',{pid,approve});dialog.close();await refresh();notice('Review saved.',true)}
    catch{$('warning').textContent='Refresh and check for an existing payment, duplicate reference or fee mismatch.'}
   }
  }catch{notice('Unable to load receipt.')}
 }
}
function offset(day,n){
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+n)
 return d.toISOString().slice(0,10)
}
function week(){
 const day=$('day').value||today
 const start=offset(day,-((new Date(day).getUTCDay()+6)%7))
 return [start,offset(start,6)]
}
function shortDate(day){return new Date(day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})}
function report(s){
 const [start,end]=week()
 const inside=r=>r.student===s.id&&r.day>=start&&r.day<=end
 const notes=progress.filter(inside).reverse()
 const attendance=marks.filter(inside)
 const sent=updates.some(r=>r.student===s.id&&r.day===start)
 const range=shortDate(start)+' – '+shortDate(end)
 const goal=notes.at(-1)?.goal
 const lines=['Hello '+(s.guardian||s.name)+',','Swimming update for '+s.name+' · '+range]
 if(attendance.length)lines.push('Attendance: '+['Present','Absent','Excused'].map(m=>attendance.filter(r=>r.mark===m).length+' '+m.toLowerCase()).join(', ')+'.')
 for(const r of notes)lines.push(shortDate(r.day)+' · '+r.skill+': '+r.observation)
 if(goal)lines.push('Next goal: '+goal)
 lines.push('Coach Satish')
 return {sent,range,start,notes,text:lines.join('\n\n')}
}
function preview(s){
 const r=report(s)
 $('recipient').textContent=(s.guardian||s.name)+' · '+s.name
 $('destination').value=s.phone.length===10?'91'+s.phone:s.phone
 $('draft').value=r.text
 $('confirmed').checked=false
 $('share').showModal()
}
$('cancelShare').onclick=()=>$('share').close()
$('compose').onsubmit=e=>{
 e.preventDefault()
 const phone=$('destination').value.replace(/^\+/,'')
 window.open('https://wa.me/'+phone+'?text='+encodeURIComponent($('draft').value),'_blank','noopener,noreferrer')
 $('share').close()
 notice('After sending in WhatsApp, return here and mark the update sent.',true)
}
async function sessionAction(s,action){
 const day=$('day').value
 if(!day||day>today)return notice('Select today or an earlier date.')
 if(tab==='Progress'){
  const entry=progress.find(x=>x.day===day&&x.student===s.id)
  const history=progress.filter(x=>x.student===s.id).map(x=>'<li>'+x.day+' · '+esc(x.skill)+' — '+esc(x.observation)+' '+esc(x.goal)+'</li>').join('')
  open(s.name,'<strong class="wide">'+day+' · Shared in the weekly update</strong><label class="wide">Skill practised<input required name="skill" maxlength="70" placeholder="Freestyle breathing" value="'+esc(entry?.skill)+'"></label><label class="wide">What did the swimmer achieve?<textarea required name="observation" rows="3" maxlength="400" placeholder="Swam 25 m with steady breathing.">'+esc(entry?.observation)+'</textarea></label><label class="wide">Next goal (optional)<input name="goal" maxlength="200" value="'+esc(entry?.goal)+'"></label><details class="wide"><summary>Progress history</summary><ul>'+(history||'<li>No entries yet</li>')+'</ul></details>')
 }else if(action==='Review message')preview(s)
 else{
  const r=report(s)
  try{
   if(r.sent)await api('rest/v1/weekly_updates?student=eq.'+s.id+'&day=eq.'+r.start,undefined,'DELETE')
   else await api('rest/v1/weekly_updates',{student:s.id,day:r.start})
   await refresh();notice(r.sent?'Marked unsent.':'Marked sent.',true)
  }catch{notice('Refresh to verify the weekly status.')}
 }
}
function sessionRows(rows){
 const day=$('day').value
 if(!day||day>today){$('list').textContent='Choose today or an earlier date.';return}
 const weekly=tab==='Weekly'
 const [start,end]=week()
 const count=rows.filter(s=>report(s).sent).length
 $('list').innerHTML=(weekly?'<p><strong>'+shortDate(start)+' – '+shortDate(end)+'</strong> · '+count+' of '+rows.length+' marked sent</p><p>Choose any date in the week. Review each draft, send in WhatsApp, then mark it sent here.</p>':'<p>Save one progress note per swimmer per day. Only include details suitable for the family.</p>')+rows.map(s=>{
  const r=report(s),entry=r.notes.find(x=>x.day===day)
  const actions=weekly?[...(r.notes.length?['Review message']:[]),...(r.sent?['Undo sent']:r.notes.length?['Mark sent']:[])]:[entry?'Edit progress':'Add progress']
  const label=weekly?(r.sent?'Sent':r.notes.length?'Ready to review':'Add progress first'):(entry?esc(entry.skill):'No entry')
  return '<div class="record"><div><b>'+esc(s.name)+'</b><small>'+esc(s.program)+' · '+esc(s.batch)+'</small></div><span>'+label+'</span><div class="tools">'+actions.map(a=>'<button data-id="'+s.id+'">'+a+'</button>').join('')+'</div></div>'
 }).join('')+(rows.length?'':'<p>No matching students.</p>')
}
async function refresh(){
 ;[students,fees,marks,progress,updates,queue]=await Promise.all(['students','fees','attendance','progress','weekly_updates'].map(all).concat(rpc('payment_queue')))
 draw()
}
function draw(){
 const monthly=fees.filter(x=>x.period===period())
 const stats=[['Active students',students.filter(x=>x.status==='Active').length],['Pending review',students.filter(x=>x.status==='Pending').length],['Collected · '+$('month').value,money(monthly.reduce((n,x)=>n+Number(x.paid),0))],['Outstanding',money(monthly.reduce((n,x)=>n+x.due-x.paid,0))]]
 $('stats').innerHTML=stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
 $('when').hidden=!['Attendance','Progress','Weekly'].includes(tab);$('monthly').hidden=tab!=='Fees'
 const rows=students.filter(s=>(!$('filter').value||s.status===$('filter').value)&&(!$('group').value||s.batch===$('group').value)&&[s.name,s.email,s.phone,s.program,s.guardian].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()))
 if(['Progress','Weekly'].includes(tab))return sessionRows(rows)
 if(tab==='Payments')return payments(rows)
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
 if(['Progress','Weekly'].includes(tab))return sessionAction(selected,e.target.textContent)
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
 else if(tab==='Progress')await api('rest/v1/progress',{...data,student:selected.id,day:$('day').value})
 else if(tab==='Students')await api('rest/v1/students?id=eq.'+selected.id,details(e.target),'PATCH')
 else{
 if(+data.paid>+data.due){$('error').textContent='Paid amount exceeds the fee charged.';return}
 await api('rest/v1/fees',{...data,student:selected.id,period:period(),updated_at:new Date().toISOString()})
 }
 await refresh();$('editor').close();notice('Changes saved.',true)
 }catch{$('error').textContent='Unable to verify changes. Check the values and refresh before retrying.'}
}
})()
