'use strict'
let scoreFlush
let connected=false,discovered=[],catalogStatus='',catalogNext='',catalogBusy=false,onlineRevision=0
const tmdb=async path=>JSON.parse(await native('tmdb',path))
const tmId=m=>films[m.id]?.[0]||Number(m.tmdbId)||0
const networkTitles=new Map()
let searchNext=0,searchBusy=false,searchVersion=0
const publicScore=(source,n)=>Number(n)>0&&Number(n)<=10?{source,value:+Number(n).toFixed(1),checked:Date.now()}:null
const imdbId=m=>films[m.id]?'tt'+films[m.id][1]:/^tt\d+$/.test(m.imdb)?m.imdb:''
const validScore=s=>s&&['TMDB','КП','IMDb','TVmaze','MAL'].includes(s.source)&&s.value>0&&s.value<=10
const ratingsCache=new Map()
function readScores(){
 try{
    for(const [id,s] of JSON.parse(localStorage.getItem('scores')||'[]'))if(validScore(s))ratingsCache.set(id,s)
 }catch{}
}
function audience(m){
 const s=ratingsCache.get(imdbId(m)||m.id)
 return [s,m.audience].filter(validScore).sort((a,b)=>(b.source==='TMDB')-(a.source==='TMDB')||b.checked-a.checked)[0]
}
function audienceBadge(m){
 const s=audience(m)
 return `<span class="audience" title="${s?tr('Оценка зрителей · ')+(s.source==='КП'?tr('Кинопоиск'):s.source)+tr(' из 10'):tr('Пока нет зрительской оценки')}">${ico('star',15,!!s)}${s?Number(s.value).toFixed(1):'—'}</span>`
}
function remember(m){
 if(!validScore(m.audience))return
 const id=imdbId(m)||m.id
 ratingsCache.delete(id);ratingsCache.set(id,m.audience)
 clearTimeout(scoreFlush)
 scoreFlush=setTimeout(()=>{try{localStorage.setItem('scores',JSON.stringify([...ratingsCache].slice(-1500)))}catch{}},200)
}
const tmGenres={28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',99:'Документальный',18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефильм',53:'Триллер',10752:'Военный',37:'Вестерн',10759:'Приключения',10762:'Детский',10763:'Новости',10764:'Реалити',10765:'Фантастика',10766:'Мыльная опера',10767:'Ток-шоу',10768:'Военный'}
const genreIds=(g,t)=>Object.entries(tmGenres).filter(([id,label])=>label===g&&(t==='tv'?+id>=10759&&+id!==10770||[16,35,80,99,18,10751,9648,37].includes(+id):+id<10759||+id===10770)).map(([id])=>id).join('|')
function tmMovie(r,type=r.media_type){
 const tv=type==='tv',id='tm'+type+r.id
 const genres=distinct((r.genre_ids||r.genres?.map(g=>g.id)||[]).map(id=>tmGenres[id]).filter(Boolean))
 const people=a=>distinct((a||[]).map(p=>p.name).filter(Boolean)).slice(0,12)
 const directors=people(tv?r.created_by:r.credits?.crew?.filter(p=>p.job==='Director'))
 const seasons=[]
 for(const s of r.seasons||[]){
    if(s.season_number>=1&&s.season_number<=200&&s.episode_count>0&&s.episode_count<=2000)seasons[s.season_number-1]=s.episode_count
 }
 const min=tv?r.episode_run_time?.[0]||r.last_episode_to_air?.runtime:r.runtime
 const m=baseMovie(id,type,(tv?r.name:r.title)||r.original_title||r.original_name,tv?r.original_name:r.original_title,
    tv?r.first_air_date:r.release_date,min,genres,r.overview,r.poster_path?'https://image.tmdb.org/t/p/w500'+r.poster_path:'',
    directors,people(r.credits?.cast),sum(Array.from(seasons,n=>n||0))<=20000?Array.from(seasons,n=>n||0):[])
 return {...m,tmdbId:r.id,imdb:r.external_ids?.imdb_id||r.imdb_id||'',sourceLabel:'TMDB',lang:r.original_language,
    audience:publicScore('TMDB',r.vote_average),votes:r.vote_count||0,popularity:r.popularity||0}
}
function rowsTm(r,type){
 if(!Array.isArray(r.results))throw Error(tr('TMDB вернул неполный ответ.'))
 return r.results.filter(x=>x.id&&!x.adult&&['tv','movie'].includes(x.media_type||type)&&(x.title||x.name)).map(x=>tmMovie(x,x.media_type||type))
}
function mergeResult(m){
 const imdb=imdbId(m),tm=tmId(m)
 const same=db.items[m.id]||bySeed[m.id]||[...seed,...all()].find(x=>x.type===m.type&&(
    tm&&tmId(x)===tm||imdb&&imdbId(x)===imdb||m.year&&x.year===m.year&&
    (!tm||!tmId(x))&&(!imdb||!imdbId(x))&&(norm(x.title)===norm(m.title)||m.orig&&norm(x.orig)===norm(m.orig))))
 const target=same?item(same.id):networkTitles.get(m.id)||m
 if(tm)target.tmdbId=tm
 if(imdb)target.imdb=imdb
 if(!target.poster||!target.status&&m.poster&&tm)target.poster=m.poster||target.poster
 if(m.audience){target.audience=m.audience;remember(target)}
 if(!same)networkTitles.set(m.id,target)
 return target
}
async function loadTmDetails(m){
 const r=await tmdb(m.type+'/'+tmId(m)+'?language='+locale()+'&append_to_response=credits,external_ids')
 if(r.id!==tmId(m))throw Error(tr('Неверная карточка'))
 const full=tmMovie(r,m.type)
 const props={detailed:true,tmdbId:r.id,sourceLabel:'TMDB'}
 for(const k of ['min','plot','poster','actors','directors','genres','seasons','audience','imdb','lang']){
    if(!full[k]||Array.isArray(full[k])&&!full[k].length)continue
    if(k==='seasons'&&m.seasons.length||m.status&&m[k]?.length&&!['imdb','lang'].includes(k))continue
    props[k]=full[k]
 }
 const updated={...m,...props}
 remember(updated)
 return updated
}
function tmSearch(q,p){
 const type=['movie','tv'].includes(kind)?kind:'multi'
 return tmdb('search/'+type+'?language='+locale()+'&include_adult=false&page='+p+'&query='+encodeURIComponent(q)).then(r=>type==='multi'?r:{...r,results:r.results.map(x=>({...x,media_type:type}))})
}
async function findOnline(q,update){
 if(!connected)return searchWeb(q,update)
 const version=searchVersion
 try{
    const r=await tmSearch(q,1),found=rowsTm(r)
    if(version===searchVersion)searchNext=r.total_pages>1?2:0
    if(found.length||r.total_pages>1)return found
 }catch(e){
    if(page==='catalog'&&q===search.trim()&&version===searchVersion){
        netStatus=e.message+tr(' Ищем в других источниках.')
        renderPage()
    }
    try{return await searchWeb(q,update)}catch{throw e}
 }
 return searchWeb(q,update)
}
async function moreResults(){
 if(!searchNext||searchBusy)return
 const version=searchVersion,q=search
 searchBusy=true;renderPage()
 try{
    const r=await tmSearch(q.trim(),searchNext)
    if(page!=='catalog'||q!==search||version!==searchVersion)return
    for(const m of rowsTm(r).map(mergeResult))remote[m.id]=m
    searchNext=searchNext<Math.min(500,r.total_pages)?searchNext+1:0
 }catch(e){if(version===searchVersion)toast(e.message)}
 finally{if(version===searchVersion){searchBusy=false;renderPage()}}
}
function discoverPath(type,p,choice,genre='',limit='',mood=''){
 const qp=new URLSearchParams({language:locale(),sort_by:'popularity.desc',include_adult:'false',page:p})
 const genreId=genreIds(genre,type)
 if(genreId)qp.set('with_genres',genreId)
 if(choice==='anime'||choice==='cartoon'){
    qp.set('with_genres',genreId&&genreId!=='16'?'16,'+genreId:'16')
    if(choice==='anime')qp.set('with_original_language','ja')
 }else if(choice!=='all')qp.set('without_genres','16')
 if(limit){qp.set('with_runtime.lte',limit);qp.set('with_runtime.gte','1')}
 return 'discover/'+type+'?'+qp
}
const kindsFor=k=>k==='movie'||k==='tv'?[k]:['movie','tv']
let catalogRevision=0
function newCatalog(){
 catalogRevision++;catalogBusy=false;catalogNext=0;discovered=[];catalogStatus=''
}
async function discover(more=false,force=false){
 if(!connected||catalogBusy||(!more&&!force&&discovered.length)||(more&&!catalogNext))return
 const rev=catalogRevision,p=more?catalogNext:1,choice=kind
 catalogBusy=true;catalogStatus=tr('Загружаем популярное…')
 if(page==='catalog'&&!search)renderPage()
 try{
    const responses=await Promise.all(kindsFor(choice).map(async type=>{
        const r=await tmdb(discoverPath(type,p,choice))
        return {items:rowsTm(r,type),pages:r.total_pages}
    }))
    if(rev!==catalogRevision)return
    const rows=responses.flatMap(r=>r.items).sort((a,b)=>b.popularity-a.popularity).map(mergeResult)
    discovered=[...new Map([...(more?discovered:[]),...rows].map(m=>[m.id,m])).values()]
    catalogNext=responses.some(r=>p<Math.min(500,r.pages))?p+1:0
    catalogStatus='TMDB'
 }catch(e){if(rev===catalogRevision)catalogStatus=e.message}
 finally{if(rev===catalogRevision){catalogBusy=false;if(page==='catalog'&&!search)renderPage()}}
}
function updateBadges(){
 for(const card of $$('main .card')){
    const m=item(card.dataset.a.split(':')[1])
    const badge=card.querySelector('.audience')
    if(m&&badge)badge.outerHTML=audienceBadge(m)
 }
}
const requested=new Map()
let refreshing=false
async function refreshScores(){
 if(checking||refreshing||!['catalog','recs'].includes(page))return
 const rev=onlineRevision
 const ids=distinct($$('main .card').map(el=>imdbId(item(el.dataset.a.split(':')[1]))).filter(Boolean)).filter(id=>{
    const old=ratingsCache.get(id)
    return !(Date.now()-requested.get(id)<120000)&&(!old||Date.now()-old.checked>86400000)
 })
 if(!ids.length)return
 refreshing=true
 for(const id of ids)requested.set(id,Date.now())
 let errors=0
 try{
    const missing=ids.filter(id=>!ratingsCache.has(id)||Date.now()-ratingsCache.get(id).checked>86400000)
    for(let i=0;i<missing.length&&rev===onlineRevision;i+=5){
        const batch=missing.slice(i,i+5)
        try{
            const r=await fetchJSON('https://api.imdbapi.dev/titles:batchGet?'+batch.map(id=>'titleIds='+id).join('&'))
            if(rev!==onlineRevision)return
            for(const t of r.titles||[])if(batch.includes(t.id))remember({id:t.id,imdb:t.id,audience:publicScore('IMDb',t.rating?.aggregateRating)})
            if(['catalog','recs'].includes(page)&&filter.sort!=='rating')updateBadges()
        }catch{if(++errors>=2)break}
    }
    if(errors>=2&&!connected)catalogStatus=tr('Не удалось обновить рейтинги IMDb')
 }finally{
    refreshing=false
    if(page==='catalog')renderPage()
    else if(page==='recs')queueMicrotask(refreshScores)
 }
}
function connectDialog(step=0){
 const steps=[tr('Аккаунт'),tr('Заявка'),tr('Токен')]
 const stepNav=steps.map((s,i)=>btn('keyStep:'+i,'<b>'+(i+1)+'</b>'+s,'',i===step?'active':'')).join('')
 const body=[
 `<div class="guideBanner"><span>THE MOVIE DATABASE</span><h2>${tr('Подключи мировой каталог кино')}</h2><p>${tr('Поиск по русским и оригинальным названиям, постеры, сезоны и рекомендации. Понадобится аккаунт TMDB.')}</p></div>
 <div class="step"><b>1</b><div><h3>${tr('Зарегистрируйся на компьютере')}</h3><p>${tr('Нажми «Создать аккаунт». Введи имя пользователя, пароль и почту. Подтверди адрес по ссылке из письма и войди в аккаунт.')}</p>${btn('keySite:signup',tr('Создать аккаунт'),'right','link')}</div></div>
 <div class="step"><b>2</b><div><h3>${tr('Открой раздел API')}</h3><p>${tr('Нажми на аватар → Settings (Настройки) → API. Можно сразу перейти по кнопке ниже. Если токен уже есть, перейди к шагу 3.')}</p>${btn('keySite',tr('Открыть настройки API'),'right','link')}</div></div>`,
 `<h2>${tr('Как заполнить заявку')}</h2><p>${tr('В разделе API найди Request an API Key и нажми Create или click here. Для личного некоммерческого использования выбери Developer. Прочитай условия и подтверди согласие, если принимаешь их.')}</p>
 <div class="formHint"><b>Application Name</b><span>FilmJournal</span><b>Type of Use</b><span>${tr('Personal / Desktop, если такой вариант доступен')}</span><b>Application URL</b><span>${tr('Укажи свою страницу проекта. Для локального FilmJournal можно попробовать https://cine.local/ — это адрес интерфейса внутри приложения. Если сайт просит публичный адрес, укажи свою страницу проекта.')}</span>
 <b>Application Summary</b><span lang="en">A personal Windows movie diary to find movies and TV shows, display posters, track my own ratings and get recommendations.</span></div>
 <p>${tr('В Contact Information заполни обязательные поля своими данными и нажми Submit. Дождись выдачи ключа. Личные данные вводи только на сайте TMDB.')}</p>${btn('keySite',tr('Открыть заявку на TMDB'),'right','link')}`,
 `<h2>${tr('Скопируй токен для чтения')}</h2><p>${tr('Снова открой Settings → API. Найди блок с таким заголовком и скопируй строку целиком.')}</p>
 <div class="tokenSample"><b>API Read Access Token</b><code>eyJhbGciOi… ••••••••••••</code></div>
 ${btn('keySite',tr('Открыть настройки API'),'right','link')}
 <label class="field">${tr('Токен TMDB')}<input id="kinoKey" type="password" maxlength="3000" autocomplete="off" spellcheck="false" placeholder="${tr('Вставь API Read Access Token')}"></label>
 <p id="keyMessage" role="status">${tr('Подойдёт и API Key (v3) из 32 символов. Проверим загрузку фильма и сохраним ключ в текущем профиле Windows. В резервную копию он не попадёт.')}</p>`
 ][step]
 popup(tr('Подключение TMDB'),'<div class="keySteps">'+stepNav+'</div>'+body,'guide apiGuide',
 (step?btn('keyStep:'+(step-1),tr('Назад'),'left'):btn('close',tr('Позже')))+(step===2?btn('connectKino',tr('Проверить и сохранить'),'check','primary'):btn('keyStep:'+(step+1),tr('Дальше'),'right','primary')))
 dialog.scrollTop=0
}
async function connectKino(){
 const input=$('#kinoKey'),message=$('#keyMessage'),button=$('[data-a="connectKino"]')
 if(!input.value.trim()){input.focus();message.textContent=tr('Вставь ключ из личного кабинета.');return}
 button.disabled=true;input.disabled=true;message.textContent=tr('Проверяем загрузку карточки фильма…')
 try{
    await native('connect',input.value)
    input.value=''
    if(input.isConnected)closePop()
    changeConnection(true)
    toast(tr('TMDB подключён'))
 }catch(e){message.textContent=e.message;message.style.color='#ffac9e'}
 finally{button.disabled=false;input.disabled=false}
}
function changeConnection(state){
 connected=state;onlineRevision++;requested.clear();newCatalog();resetFeed();searchNext=0
 render()
 if(search&&page==='catalog')runSearch(search)
 else if(state&&page==='catalog')discover()
}
