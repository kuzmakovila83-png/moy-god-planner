const $=id=>document.getElementById(id);
const KEY='moyGodEntriesV1', HKEY='moyGodHabitsV1';
let entries=JSON.parse(localStorage.getItem(KEY)||'[]'), habits=JSON.parse(localStorage.getItem(HKEY)||'[]');
let shown=new Date(), selected=iso(new Date()), activeView='calendarView';
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const colors={Занятие:'#4285c5',Событие:'#df5b78',Задача:'#278b78',Напоминание:'#e28a35'};
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function save(){localStorage.setItem(KEY,JSON.stringify(entries));localStorage.setItem(HKEY,JSON.stringify(habits))}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function dateLabel(s){return new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'long'})}
function renderCalendar(){
 $('monthTitle').textContent=months[shown.getMonth()]+' '+shown.getFullYear();
 const first=new Date(shown.getFullYear(),shown.getMonth(),1), start=(first.getDay()+6)%7, days=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();
 const prevDays=new Date(shown.getFullYear(),shown.getMonth(),0).getDate();let html='';
 for(let i=0;i<42;i++){let d,n,muted=false;if(i<start){d=new Date(shown.getFullYear(),shown.getMonth()-1,prevDays-start+i+1);muted=true}else if(i>=start+days){d=new Date(shown.getFullYear(),shown.getMonth()+1,i-start-days+1);muted=true}else d=new Date(shown.getFullYear(),shown.getMonth(),i-start+1);
 const key=iso(d), count=entries.filter(e=>e.date===key).length, today=key===iso(new Date());
 html+=`<button class="day ${muted?'muted':''} ${key===selected?'selected':''} ${today?'today':''}" data-date="${key}"><span>${d.getDate()}</span><span class="dots">${entries.filter(e=>e.date===key).slice(0,3).map(e=>`<i class="dot" style="background:${key===selected?'white':e.color||colors[e.type]}"></i>`).join('')}</span></button>`;
 }
 $('calendar').innerHTML=html;
 $('calendar').querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{selected=b.dataset.date;const d=new Date(selected+'T12:00:00');shown=new Date(d.getFullYear(),d.getMonth(),1);render()});
 renderDay();
}
function entryCard(e,taskMode=false){return `<div class="card ${e.done?'done':''}"><div class="entry"><div class="stripe" style="background:${e.color||colors[e.type]}"></div><div class="entrybody"><div class="listrow">${taskMode?`<input type="checkbox" data-done="${e.id}" ${e.done?'checked':''}>`:''}<div class="entrytitle">${esc(e.title)}</div></div><div class="meta">${esc(e.type)}${e.time?' · '+esc(e.time):''}${e.end?'–'+esc(e.end):''}${e.person?' · '+esc(e.person):''}${e.place?' · '+esc(e.place):''}${taskMode?' · '+dateLabel(e.date):''}${e.priority&&e.priority!=='Обычный'?' · '+esc(e.priority):''}</div>${e.notes?`<div class="meta" style="margin-top:7px">${esc(e.notes)}</div>`:''}</div><div class="actions"><button class="smallbtn" data-edit="${e.id}">Изм.</button></div></div></div>`}
function renderDay(){const list=entries.filter(e=>e.date===selected).sort((a,b)=>(a.time||'').localeCompare(b.time||''));$('selectedTitle').textContent=dateLabel(selected);$('countPill').textContent=list.length+' запис.';$('dayEntries').innerHTML=list.length?list.map(e=>entryCard(e)).join(''):'<div class="card empty">На этот день пока ничего нет.<br>Нажми ＋, чтобы добавить запись.</div>';bindActions()}
function renderTasks(){const list=entries.filter(e=>e.type==='Задача').sort((a,b)=>a.date.localeCompare(b.date));$('taskCount').textContent=list.filter(e=>!e.done).length+' активных';$('tasksList').innerHTML=list.length?list.map(e=>entryCard(e,true)).join(''):'<div class="card empty">Задач пока нет.</div>';bindActions()}
function renderHabits(){$('habitsList').innerHTML=habits.length?habits.map((h,i)=>`<div class="card habitline"><label class="listrow"><input type="checkbox" data-habit="${i}" ${h.checked?'checked':''}><span>${esc(h.name)}</span></label><button class="smallbtn" data-habitdel="${i}">Удалить</button></div>`).join(''):'<div class="card empty">Добавь привычки, которые хочешь отмечать каждый день.</div>';document.querySelectorAll('[data-habit]').forEach(x=>x.onchange=()=>{habits[+x.dataset.habit].checked=x.checked;save()});document.querySelectorAll('[data-habitdel]').forEach(x=>x.onclick=()=>{habits.splice(+x.dataset.habitdel,1);save();renderHabits()})}
function bindActions(){document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(entries.find(e=>e.id===b.dataset.edit)));document.querySelectorAll('[data-done]').forEach(b=>b.onchange=()=>{const e=entries.find(e=>e.id===b.dataset.done);e.done=b.checked;save();render()})}
function render(){renderCalendar();renderTasks();renderHabits()}
function switchView(v){activeView=v;document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===v));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===v));$('addBtn').style.display=v==='calendarView'||v==='tasksView'?'block':'none'}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('prev').onclick=()=>{shown=new Date(shown.getFullYear(),shown.getMonth()-1,1);renderCalendar()};
$('next').onclick=()=>{shown=new Date(shown.getFullYear(),shown.getMonth()+1,1);renderCalendar()};
$('todayBtn').onclick=()=>{const d=new Date();shown=new Date(d.getFullYear(),d.getMonth(),1);selected=iso(d);renderCalendar()};
function openForm(e){$('entryForm').reset();$('entryId').value=e?.id||'';$('fDate').value=e?.date||selected;$('fType').value=e?.type||'Занятие';$('fTitle').value=e?.title||'';$('fTime').value=e?.time||'';$('fEnd').value=e?.end||'';$('fPerson').value=e?.person||'';$('fPlace').value=e?.place||'';$('fColor').value=e?.color||colors[e?.type]||'#6757d9';$('fPriority').value=e?.priority||'Обычный';$('fNotes').value=e?.notes||'';$('modalTitle').textContent=e?'Изменить запись':'Новая запись';$('deleteEntry').style.display=e?'block':'none';$('entryModal').classList.add('show')}
$('addBtn').onclick=()=>openForm();$('cancelModal').onclick=()=>$('entryModal').classList.remove('show');
$('fType').onchange=()=>{$('fColor').value=colors[$('fType').value]||'#6757d9'};
$('entryForm').onsubmit=ev=>{ev.preventDefault();const id=$('entryId').value||String(Date.now());const old=entries.find(e=>e.id===id);const obj={id,date:$('fDate').value,type:$('fType').value,title:$('fTitle').value.trim(),time:$('fTime').value,end:$('fEnd').value,person:$('fPerson').value.trim(),place:$('fPlace').value.trim(),color:$('fColor').value,priority:$('fPriority').value,notes:$('fNotes').value.trim(),done:old?.done||false};if(old)entries=entries.map(e=>e.id===id?obj:e);else entries.push(obj);selected=obj.date;shown=new Date(selected+'T12:00:00');shown=new Date(shown.getFullYear(),shown.getMonth(),1);save();$('entryModal').classList.remove('show');render();switchView('calendarView')};
$('deleteEntry').onclick=()=>{const id=$('entryId').value;if(confirm('Удалить эту запись?')){entries=entries.filter(e=>e.id!==id);save();$('entryModal').classList.remove('show');render()}};
$('addHabit').onclick=()=>{const name=prompt('Название привычки:');if(name?.trim()){habits.push({name:name.trim(),checked:false});save();renderHabits()}};
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({entries,habits},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='moy-god-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.entries))throw Error();entries=data.entries;habits=Array.isArray(data.habits)?data.habits:[];save();render();alert('Данные восстановлены.')}catch{alert('Не удалось прочитать файл резервной копии.')}e.target.value=''};
$('clearBtn').onclick=()=>{if(confirm('Точно удалить все записи и привычки? Это действие нельзя отменить.')){entries=[];habits=[];save();render()}};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
