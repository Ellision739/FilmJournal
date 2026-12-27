'use strict'
const uid=()=> 'x'+crypto.randomUUID().replaceAll('-','')
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const pad=n=>String(n).padStart(2,'0')
function today(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return iso(d)}
const dateText=(s,opt={day:'numeric',month:'long',year:'numeric'})=>s?new Date(s+'T12:00:00').toLocaleDateString(locale(),opt):tr('Без даты')
const norm=s=>String(s||'').toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9+ぁ-龯가-힣]/g,'')
const split=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean)
const distinct=a=>[...new Set(a)]
const sum=a=>a.reduce((x,y)=>x+y,0)
const time=n=>!n?'—':(n>=60?Math.floor(n/60)+tr(' ч '):'')+(n%60?n%60+tr(' мин'):'')
const mean=a=>a.length?(sum(a)/a.length).toFixed(1):'—'
const keys=m=>m.seasons.flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1)))
const code=k=>k?'S'+pad(k.split('.')[0])+'E'+pad(k.split('.')[1]):''
const nextEp=m=>keys(m).find(k=>!m.eps?.[k])
const progress=m=>Object.keys(m.eps||{}).length
const total=m=>sum(m.seasons)
const palette=['#ff8585','#ffb47a','#f7da84','#9cdda0','#81bfff','#b7a4ee']
const board=(name,kind='all')=>({id:uid(),name,kind,shape:'2:3',labels:true,cover:'',custom:{},rows:['S','A','B','C','D','F'].map((name,i)=>({name,color:palette[i],ids:[]})),pool:[]})
function blank(){
 return {version:1,items:{},logs:[],boards:[],hidden:[],prefs:{size:'medium',welcomed:false}}
}
let db=blank(), remote={}, saving=Promise.resolve()
const item=id=>db.items[id]||bySeed[id]||remote[id]||networkTitles.get(id)||discovered.find(m=>m.id===id)
const all=()=>Object.values(db.items).reverse()
const catalog=()=>distinct([...seed.map(x=>x.id),...Object.keys(db.items),...Object.keys(remote),...discovered.map(m=>m.id)]).map(item)
const personal=(m,status='want')=>({...m,status,rating:0,fav:false,lists:[],eps:{},notes:'',added:Date.now()})
function ensure(id){
 if(!db.items[id]){
    db.items[id]=personal(item(id))
    cacheCover(id)
 }
 return db.items[id]
}
async function cacheCover(id){
 let m=item(id),url=m.poster,owner=db
 if(checking||!/^https:/.test(url)||url.startsWith('https://covers.local/'))return
 try{
    let data=await native('image',url)
    let saved=await native('storeCover',data)
    if(saved&&!restoring&&db===owner&&db.items[id]?.poster===url){db.items[id].poster=saved;save()}
 }catch{}
}
function coverObjects(data){
 return [...Object.values(data.items),...data.boards.flatMap(b=>[...Object.values(b.custom||{}),{get poster(){return b.cover||''},set poster(v){b.cover=v}}])]
}
async function backupPayload(){
 const data=structuredClone(db)
 for(let m of coverObjects(data)){
    if(m.poster.startsWith('https://covers.local/'))m.poster=await native('exportCover',m.poster)
 }
 return JSON.stringify(data)
}
async function loadPayload(data){
 for(let m of coverObjects(data)){
    if(m.poster.startsWith('data:image/'))m.poster=await native('storeCover',m.poster)
 }
 return data
}
let commitState=0,restoring=false
function closeState(){return restoring?1:commitState||(dirtyForm()?2:0)}
function save(msg){
 commitState=1
 const json=JSON.stringify(db)
 saving=saving.catch(()=>{}).then(()=>native('commit',json))
 const ticket=saving
 ticket.then(()=>{
    if(ticket!==saving)return
    commitState=0
    if(msg)toast(msg)
 },e=>{
    if(ticket===saving)commitState=3
    reportError(tr('Изменения не сохранены. ')+e.message)
 })
 return saving
}
async function restoreState(data){
 const lock=document.createElement('dialog')
 lock.className='small'
 lock.innerHTML='<div class="dialogBody">'+tr('Загрузка…')+'</div>'
 lock.addEventListener('cancel',e=>e.preventDefault())
 document.body.appendChild(lock)
 lock.showModal()
 restoring=true
 try{
    await loadPayload(data)
    await saving.catch(()=>{})
    await native('commit',JSON.stringify(data))
    db=data
    commitState=0
 }finally{restoring=false;lock.close();lock.remove()}
}
function oneTypo(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false
 if(a.length>b.length)[a,b]=[b,a]
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function searchTerms(m){
 return [m.title,displayTitle(m),...m.directors.map(tr),...m.actors.map(tr),...m.genres.map(tr),m.orig,...m.directors,...m.actors,...m.genres,m.year].map(norm)
}
const matchesWord=(v,word)=>v.includes(word)||!/[0-9]/.test(word)&&oneTypo(word,v)
function match(m,q,extra=[]){
 if(!q.trim())return true
 const source=searchTerms(m).concat(extra.map(norm))
 return q.trim().split(/\s+/).map(norm).every(word=>source.some(v=>matchesWord(v,word)))
}
function searchDiary(entries,q){
 if(!q.trim())return entries
 const words=q.trim().split(/\s+/).map(norm)
 const remaining=new Map()
 return entries.filter(l=>{
    if(!remaining.has(l.mid)){
        const terms=searchTerms(item(l.mid))
        remaining.set(l.mid,words.filter(word=>!terms.some(t=>matchesWord(t,word))))
    }
    const missing=remaining.get(l.mid)
    if(!missing.length)return true
    const values=[l.text,code(l.k),l.date,l.season?tr('Сезон ')+l.season:''].map(norm)
    return missing.every(word=>values.some(v=>v.includes(word)))
 })
}
function logView(m,date,rating=0,text='',extra={}){
 let l={id:uid(),mid:m.id,date,rating,text,minutes:m.type==='movie'?m.min:0,...extra}
 db.logs.unshift(l)
 if(rating)m.rating=rating
 return l
}
function setEpisode(m,k,date,rating=0,text=''){m.eps[k]={date,rating,text}}
function restartSeries(m){
 for(let [k,v] of Object.entries(m.eps))db.logs.unshift({id:uid(),mid:m.id,archived:k,date:v.date,rating:v.rating,text:v.text||'',minutes:m.min})
 m.eps={}
 m.status='again'
}
function epStatus(m){
 m.status=total(m)&&!nextEp(m)?'seen':m.status==='again'?'again':'watching'
}
function events(){
 return [...db.logs.map(l=>l.archived?{...l,k:l.archived}:l),...all().flatMap(m=>Object.entries(m.eps).map(([k,v])=>({...v,k,mid:m.id,minutes:m.min,text:v.text||''})))]
 .sort((a,b)=>b.date.localeCompare(a.date))
}
function removeTitle(id){
 db.logs=db.logs.filter(l=>l.mid!==id)
 for(let b of db.boards){
    b.pool=b.pool.filter(k=>k!==id)
    b.rows.forEach(r=>r.ids=r.ids.filter(k=>k!==id))
 }
 delete db.items[id]
}
function preference(m){
 const ep=Object.values(m.eps||{}).map(v=>v.rating).filter(Boolean)
 const score=m.rating||(ep.length?sum(ep)/ep.length:0)
 return (score?score-6:0)+(m.fav?4:0)-(m.status==='drop'?3:0)
}
const candidates=()=>all().filter(m=>preference(m)>0).sort((a,b)=>preference(b)-preference(a))
function ranked(list,links=new Map()){
 const weights=new Map(),origins=new Map()
 const add=(m,key,w)=>{
    weights.set(key,(weights.get(key)||0)+w)
    if(w>0&&w>(origins.get(key)?.w||0))origins.set(key,{w,m})
 }
 const traits=m=>[...m.genres.map(g=>['g',g,1]),...m.directors.map(d=>['d',d,3]),...m.actors.map(a=>['a',a,1.6])]
 for(const m of all()){
    const taste=preference(m)
    if(taste)for(const [prefix,key,w] of traits(m))add(m,prefix+norm(key),w*taste)
 }
 const hidden=new Set(db.hidden),watched=new Set(events().map(l=>l.mid))
 for(const id of hidden){
    const m=item(id)
    if(m)for(const [prefix,key,w] of traits(m))add(m,prefix+norm(key),-w)
 }
 return list.filter(m=>!hidden.has(m.id)&&!watched.has(m.id)&&(!m.status||m.status==='want'||m.status==='wait')).map(m=>{
    const ref=links.get(m.id)
    const rating=audience(m)?.value
    let score=(rating?rating-6:0)+Math.min(2,Math.log10(1+(m.votes||0))*.4)+(m.status==='want'?1.5:0)
    let reason=rating?tr('Зрители оценили на ')+Number(rating).toFixed(1):tr(m.mood||m.genres[0])||tr('Из каталога')
    let best=0
    if(ref){score+=6;reason=tr('После «')+ref+(lang==='en'?'”':'»');best=5}
    for(const [prefix,value] of traits(m)){
        const key=prefix+norm(value),weight=weights.get(key)||0
        score+=Math.sign(weight)*Math.sqrt(Math.abs(weight))
        if(weight>best){
            best=weight
            reason=prefix==='d'?tr('Режиссёр · ')+tr(value):prefix==='a'?tr('В ролях · ')+tr(value):tr('Как «')+displayTitle(origins.get(key).m)+(lang==='en'?'” · ':'» · ')+tr(value).toLowerCase()
        }
    }
    return {m,score,reason}
 }).sort((a,b)=>b.score-a.score)
}
function example(){
 db=blank()
 for(let [id,n,d,t] of [
    ['lala',8,-65,'Последняя сцена меняет весь фильм. Хочется снова послушать саундтрек.'],
    ['dream',10,-46,''],['space',9,-34,'В этот раз больше всего запомнилась сцена с сообщениями с Земли.'],
    ['island',8,-18,''],['hotel',9,-7,'На паузе каждый кадр выглядит как открытка.'],['blade',9,-3,''],['queen',9,-11,''],
    ['dune',10,-1,'В кинотеатре особенно впечатлил звук.']]){
    let m=ensure(id)
    m.status='seen';m.fav=n>=9
    if(m.type==='tv')keys(m).forEach((k,i)=>setEpisode(m,k,today(d+i-6),7+i%4))
    m.lists=n>=9?['Любимые истории']:[]
    logView(m,today(d),n,t)
 }
 for(let [id,n] of [['strange',11],['dark',7],['bad',26]]){
    let m=ensure(id);m.status='watching'
    keys(m).slice(0,n).forEach((k,i)=>setEpisode(m,k,today((i-n)*2),7+i%4))
 }
 for(let id of ['sherlock','true','arrival','prestige','whip','matrix'])ensure(id)
 let b=board('Мой топ кино','movie');b.rows[0].ids=['dream','dune'];b.rows[1].ids=['space','blade','hotel'];b.rows[2].ids=['island','lala']
 db.boards.push(b)
 return db
}
function checkState(s){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const str=x=>typeof x==='string'
 const strings=x=>Array.isArray(x)&&x.every(str)
 const okay=x=>{if(!x)throw Error(tr('Файл FilmJournal повреждён или имеет неподдерживаемый формат'))}
 const id=x=>str(x)&&/^[a-zA-Z0-9_-]+$/.test(x)&&!(x in Object.prototype)
 const date=x=>str(x)&&(!x||/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x)))
 const rating=x=>Number.isInteger(x)&&x>=0&&x<=10
 okay(s?.version===1&&obj(s.items)&&Array.isArray(s.logs)&&Array.isArray(s.boards)&&strings(s.hidden)&&obj(s.prefs))
 const ref=k=>id(k)&&Object.hasOwn(s.items,k)
 for(let [k,m] of Object.entries(s.items)){
    okay(id(k)&&k===m.id&&['movie','tv'].includes(m.type)&&Object.hasOwn(statuses,m.status)&&m.title&&str(m.title)&&rating(m.rating)&&Number.isInteger(m.year)&&Number.isInteger(m.min))
    okay([m.lists,m.directors,m.actors,m.genres].every(strings)&&Array.isArray(m.seasons)&&m.seasons.every(n=>Number.isInteger(n)&&n>=0&&n<=2000)&&total(m)<=20000&&obj(m.eps))
    okay(str(m.poster)&&str(m.orig)&&str(m.plot)&&str(m.notes))
    const validKeys=new Set(keys(m))
    for(let [key,v] of Object.entries(m.eps))okay(validKeys.has(key)&&date(v.date)&&rating(v.rating)&&(v.text===undefined||str(v.text)))
 }
 for(let l of s.logs)okay(id(l.id)&&ref(l.mid)&&date(l.date)&&rating(l.rating)&&str(l.text)&&Number.isFinite(l.minutes)&&(!l.archived||/^\d+\.\d+$/.test(l.archived))&&(!l.criteria||Array.isArray(l.criteria)&&l.criteria.every(rating))&&(!l.season||Number.isInteger(l.season)))
 for(let b of s.boards){
    okay(id(b.id)&&str(b.name)&&Object.hasOwn(typeLabels,b.kind)&&Array.isArray(b.rows)&&b.rows.length&&Array.isArray(b.pool))
    okay(!b.cover||str(b.cover))
    okay(!b.shape||['2:3','1:1','16:9'].includes(b.shape))
    okay(!b.custom||obj(b.custom))
    for(const [key,c] of Object.entries(b.custom||{}))okay(id(key)&&key===c.id&&str(c.title)&&str(c.poster))
    const exists=k=>ref(k)||id(k)&&Object.hasOwn(b.custom||{},k)
    okay(b.rows.every(r=>str(r.name)&&/^#[0-9a-f]{6}$/i.test(r.color)&&Array.isArray(r.ids)&&r.ids.every(exists))&&b.pool.every(exists))
 }
 return s
}
