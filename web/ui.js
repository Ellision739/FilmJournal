'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 home:'M3 10 12 3 21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z',
 catalog:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
 library:'M4 4V20 M9 4V20 M14 5L20 20',
 diary:'M5 3H20V21H5Q3 21 3 19V5Q3 3 5 3ZM8 3V21M11 8H16M11 12H15',
 recs:'M10 3Q10 11 2 12Q10 13 10 21Q11 13 19 12Q11 11 10 3Z M19 2V8M16 5H22 M19 17V21M17 19H21',
 tiers:'M3 4H21V8H3ZM3 10H17V14H3ZM3 16H13V20H3Z',
 stats:'M4 20V12H7V20ZM11 20V4H14V20ZM18 20V9H21V20Z',
 settings:'M9 5 10 2H14L15 5 18 6 21 6 22 10 20 12 21 15 22 17 19 20 16 19 14 22H10L8 19 5 20 2 17 4 14V10L2 8 5 5 8 6ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5 M16 16L21 21',
 plus:'M12 5V19M5 12H19', check:'M4 12 10 18 21 6', close:'M6 6 18 18M6 18 18 6', right:'M9 5 16 12 9 19',left:'M15 5 8 12 15 19',
 heart:'M12 21 4 13C-3 5 7 0 12 7C17 0 27 5 20 13Z',star:'M12 2 15 8.5 22 10 17 15 18 22 12 18.5 6 22 7 15 2 10 9 8.5Z',
 bookmark:'M6 3H18V21L12 17 6 21Z',play:'M6 3 21 12 6 21Z', clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
 film:'M3 4H21V20H3ZM7 4V20M17 4V20M3 9H7M3 15H7M17 9H21M17 15H21',tv:'M3 5H21V18H3ZM8 21H16M8 1 12 5 16 1',
 edit:'M4 16 17 3 21 7 8 20 3 21ZM14 6 18 10',info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.5',
 dice:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M7 7V8M17 7V8M12 12V13M7 16V17M17 16V17',
 trash:'M3 6H21M9 6V3H15V6M5 6 6 21H18L19 6M10 10V17M14 10V17',down:'M12 3V15M7 10 12 15 17 10M4 15V21H20V15',
 refresh:'M21 10A9 9 0 1 0 20 17M21 4V10H15',calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21',award:'M18 9A6 6 0 1 1 6 9A6 6 0 1 1 18 9M8 14 6 22 12 19 18 22 16 14',
 up:'M5 15 12 8 19 15',below:'M5 9 12 16 19 9',list:'M3 5H6M10 5H21M3 12H6M10 12H21M3 19H6M10 19H21'
}
function ico(key,size=19,fill=false){
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
}
const btn=(a,t='',ic='',cl='',title='')=>`<button type="button" class="${cl} ${t?'':'icon'}" data-a="${esc(a)}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${ic?ico(ic,18,ic==='star'||ic==='heart'&&cl.includes('liked')):''}${t}</button>`
const opt=(k,v,sel)=>`<option value="${esc(k)}" ${sel==k?'selected':''}>${esc(v)}</option>`
const select=(id,list,val,title='')=>`<select id="${id}" aria-label="${esc(title||id)}">${Object.entries(list).map(([k,v])=>opt(k,v,val)).join('')}</select>`
const field=(label,content,cl='')=>content.includes('class="score"')?`<div class="field"><span>${label}</span>${content}</div>`:`<label class="field ${cl}"><span>${label}</span>${content}</label>`
const inp=(id,val='',ph='',attr='')=>`<input id="${id}" value="${esc(val)}" placeholder="${esc(ph)}" ${attr}>`
const area=(id,val='',ph='',rows=3)=>`<textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}">${esc(val)}</textarea>`
const tabs=(pre,map,v,cl='tabs')=>`<div class="${cl}">${Object.entries(map).map(([k,t])=>btn(pre+':'+k,esc(t),'',v===k?'active':'')).join('')}</div>`
const head=(t,sub='',extra='')=>`<div class="between heading"><div><h1>${t}</h1>${sub?'<p>'+sub+'</p>':''}</div><div class="row wrap">${extra}</div></div>`
const section=(t,html,extra='')=>`<section><div class="between sectionTitle"><h2>${t}</h2><div class="row">${extra}</div></div>${html}</section>`
const empty=(title,text,buttons='',icon='film')=>`<div class="empty panel">${ico(icon,34)}<h3>${title}</h3><p>${text}</p><div class="row">${buttons}</div></div>`
const main=$('main'), dialog=$('#modal')
const nav=labels({home:'Главная',catalog:'Каталог',library:'Медиатека',diary:'Дневник',recs:'Рекомендации',tiers:'Тир-листы',stats:'Статистика',settings:'Настройки'})
let page='home',kind='all',mode='feed',heroIndex=0,search='',qRemote='',netStatus='',activeBoard='',season=1,month=today().slice(0,7),filter={},diaryDate='',year='',spin=0,duel=null
let timer,toastTimer,localQuery=''
const localPage=()=>page==='library'||page==='diary'
function filterHere(q){
 localQuery=q
 logLimit=80
 diaryDate=''
 updateClear(q)
 renderPage()
 main.scrollTop=0
}
function updateClear(q){
 const el=$('.search')
 if(!el)return
 if(q&&el.querySelector('kbd'))el.querySelector('kbd').outerHTML=btn('clear','','close','flat',tr('Очистить'))
 if(!q&&el.querySelector('button'))el.querySelector('button').outerHTML='<kbd>Ctrl K</kbd>'
}
function toast(t,undo=null){
 undoLast=undo
 clearTimeout(toastTimer)
 let el=$('#toast')
 ;(dialog.open?dialog:document.body).appendChild(el)
 el.textContent=t;el.className='visible'
 if(undo)el.insertAdjacentHTML('beforeend',btn('undo',tr('Отменить'),'','undo'))
 toastTimer=setTimeout(()=>{el.className='';undoLast=null;el.replaceChildren()},undo?7000:2700)
}
function popup(t,body,wide='',footer=''){
 resetToast()
 if(undoLast){undoLast=null;$('#toast').replaceChildren();$('#toast').className=''}
 let scroll=dialog.querySelector('.details')&&body.includes('class="details"')?dialog.scrollTop:0
 dialog.className=wide
 dialog.innerHTML=`<div class="dialogHead between"><h2>${t}</h2>${btn('close','','close','flat',tr('Закрыть'))}</div><div class="dialogBody">${body}</div>${footer?'<div class="actions">'+footer+'</div>':''}`
 if(!dialog.open){dialog.showModal();scroll=0}
 initialForm=formState()
 dialog.scrollTop=scroll
}
function resetToast(){if(dialog.contains($('#toast')))document.body.appendChild($('#toast'))}
dialog.addEventListener('close',resetToast)
function closePop(){originCard=null;initialForm='';if(discard.open)discard.close();resetToast();dialog.close();dialog.innerHTML='';dialog.className=''}
let onConfirm
function confirmBox(title,body,fn,label=tr('Удалить')){
 onConfirm=fn;popup(title,`<p>${body}</p>`,'small',btn('close',tr('Отмена'))+btn('confirm',label,'','danger'))
}
function allowed(m){return matchesKind(m,kind)}
function goto(p){
 if(page==='recs')resetFeed()
 searchVersion++;searchNext=0;searchBusy=false
 page=p;localQuery='';logLimit=80;diaryPeriod='';filter={};search='';netStatus='';qRemote='';activeBoard='';diaryDate='';mode='feed';year='';clearTimeout(timer)
 closePop();render(true);if(page==='catalog')discover()
}
function frame(){
 $('#side').innerHTML=`<button class="brand" data-a="go:home"><svg width="35" height="35" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="#49e89a"/><path d="M14 9.5V26.5L27 18Z" fill="#0b291a"/></svg>Film<span>Journal</span></button>
 <nav>${Object.keys(nav).filter(k=>k!=='settings').map((k,i)=>(i===4?'<hr>':'')+btn('go:'+k,nav[k],k,page===k?'active':'')).join('')}</nav>
 <div class="sideBottom">${btn('go:settings',nav.settings,'settings',page==='settings'?'active':'')}
 </div>`
 const showSearch=localPage()||['home','catalog'].includes(page)
 const value=localPage()?localQuery:search
 const placeholder=tr(page==='library'?'Поиск в медиатеке…':page==='diary'?'Название, серия или текст записи…':'Фильмы, сериалы, актёры…')
 $('header').hidden=page==='settings'
 if(page==='settings'){$('header').innerHTML='';return}
 $('header').innerHTML=(showSearch?`<div class="search">${ico('search',20)}${inp('search',value,placeholder,'autocomplete="off" maxlength="160" aria-label="'+placeholder+'"')}${value?btn('clear','','close','flat',tr('Очистить')):'<kbd>Ctrl K</kbd>'}</div>
 `:'')+tabs('kind',typeLabels,kind,'switch')+(showSearch&&page!=='diary'?btn('add',tr('Добавить'),'plus','primary'):'')
}
function render(top=false){
 const scroll=main.scrollTop
 frame();renderPage();main.scrollTop=top?0:scroll
}
function renderPage(){
 document.body.dataset.size=db.prefs.size||'medium'
 main.innerHTML=`<div class="page">${({home,catalog:catalogPage,library,diary,recs,tiers,stats,settings})[page]()}</div>`
 if(['catalog','recs'].includes(page)&&!checking)queueMicrotask(refreshScores)
 monitorFeed()
}
function poster(m,cl=''){
 const safe=/^(data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+|https:\/\/(?:avatars\.mds\.yandex\.net|st\.kp\.yandex\.net|image\.openmoviedb\.com|[a-z0-9.-]+\.svc\.cdn\.yandex\.net|m\.media-amazon\.com|cdn\.myanimelist\.net|images\.metahub\.space|covers\.local|upload\.wikimedia\.org|static\.tvmaze\.com|[a-z0-9.-]+\.mzstatic\.com|image\.tmdb\.org)\/[^"<>]+)$/.test(m.poster)
 let hue=[...m.id].reduce((a,c)=>a*13%360+c.charCodeAt(0),16)%360
 return `<div class="art ${cl} " style="--h:${hue}"><div class="typeArt"><small>${esc(m.year||'FILM')}</small><strong>${esc(displayTitle(m))}</strong></div>${safe&&(!checking||m.poster.startsWith('https://covers.local/'))?'<img alt="" loading="lazy" src="'+esc(m.poster)+'">':''}</div>`
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)e.target.remove()},true)
const meta=m=>[m.year||'',m.type==='tv'?tr('Сериал'):tr(m.genres[0])||tr('Фильм')].filter(Boolean).join(' · ')
const star=n=>n?`<span class="star">${ico('star',14,true)} ${n}</span>`:''
function card(m,sub=''){
 return `<article class="card" data-a="detail:${m.id}" tabindex="0" role="button" aria-label="${esc(displayTitle(m))}">
 <div class="cover">${poster(m)}
 ${(page==='catalog'||page==='recs')?audienceBadge(m)+(m.status?btn('detail:'+m.id,'',m.status==='seen'?'check':m.status==='watching'||m.status==='again'?'play':'bookmark','savedBadge',statuses[m.status]):''):(page==='library'?`<button class="mine" data-a="myScore:${m.id}" title="${tr('Моя оценка')}">${ico('star',15,!!m.rating)}${m.rating||'—'}</button>`:star(m.rating))+(m.fav?'<i>'+ico('heart',17,true)+'</i>':'')}
 <div class="quick">${btn('saveTo:'+m.id,'',m.status?'edit':'plus','',m.status?tr('Изменить статус'):tr('Хочу посмотреть'))+btn('rate:'+m.id,'','check','',tr('Просмотрено и оценка'))+(page==='recs'?btn('hideRec:'+m.id,'','close','',tr('Не интересно')):page==='catalog'?'':btn('like:'+m.id,'','heart',m.fav?'liked':'',tr('В избранное')))}</div>
 </div><strong title="${esc(displayTitle(m))}">${esc(displayTitle(m))}</strong><small title="${esc(sub||meta(m))}">${esc(sub||meta(m))}</small></article>`
}
const grid=(list,cl='')=>`<div class="grid ${cl}">${list.map(m=>card(m)).join('')}</div>`
function shelf(title,list,action='',id='shelf'){
 if(!list.length)return ''
 return section(title,`<div class="shelf" id="${id}">${list.map(m=>card(m)).join('')}</div>`,action+btn('scroll:'+id+':-1','','left','round',tr('Назад'))+btn('scroll:'+id+':1','','right','round',tr('Вперёд')))
}
function progressBar(n,d){
 return `<div class="bar"><div style="width:${Math.min(100,n*100/(d||1))}%"></div></div>`
}
