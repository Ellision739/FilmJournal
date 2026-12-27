'use strict'
const moods={
 'Впечатлиться':['Фантастика','Приключения','Фэнтези','Боевик'],'Разгадать тайну':['Детектив','Криминал'],
 'Романтика':['Мелодрама'],'Посмеяться':['Комедия'],'Понервничать':['Триллер','Ужасы'],
 'Вдохновиться':['Документальный','История','Музыка'],'Семейный вечер':['Семейный','Мультфильм'],'Поплакать':['Драма']
}
const imdbGenres={Drama:'Драма','Sci-Fi':'Фантастика',Animation:'Мультфильм',Action:'Боевик',Adventure:'Приключения',Comedy:'Комедия',Crime:'Криминал',Documentary:'Документальный',Family:'Семейный',Fantasy:'Фэнтези',History:'История',Horror:'Ужасы',Mystery:'Детектив',Romance:'Мелодрама',Thriller:'Триллер',War:'Военный',Western:'Вестерн',Music:'Музыка'}
function imdbMovie(t){
 const type=t.type==='MOVIE'?'movie':'tv'
 const genres=(t.genres||[]).map(g=>imdbGenres[g]||g)
 const m=baseMovie('im'+t.id,type,t.primaryTitle,t.originalTitle,t.startYear,Math.round(t.runtimeSeconds/60)||0,genres,t.plot,
    t.primaryImage?.url||'https://images.metahub.space/poster/medium/'+t.id+'/img')
 return {...m,imdb:t.id,votes:t.rating?.voteCount||0,audience:publicScore('IMDb',t.rating?.aggregateRating),
    lang:t.spokenLanguages?.[0]?.code,sourceLabel:'IMDbAPI'}
}
async function imdbPage(token,choice,genre){
 const params=new URLSearchParams({limit:40,sortBy:'SORT_BY_USER_RATING_COUNT',sortOrder:'DESC'})
 for(const t of kindsFor(choice))params.append('types',t==='movie'?'MOVIE':'TV_SERIES')
 if(choice==='anime'||choice==='cartoon')params.append('genres','Animation')
 if(choice==='anime')params.set('languageCodes','ja')
 const english=Object.keys(imdbGenres).find(k=>imdbGenres[k]===genre)
 if(english&&!params.has('genres'))params.append('genres',english)
 if(token)params.set('pageToken',token)
 const r=await fetchJSON('https://api.imdbapi.dev/titles?'+params)
 if(!Array.isArray(r.titles))throw Error(tr('IMDbAPI недоступен'))
 return {rows:r.titles.filter(t=>/^tt\d+$/.test(t.id)&&!t.isAdult&&t.primaryTitle).map(imdbMovie),next:r.nextPageToken||''}
}
function freshFeed(){
 return {ids:[],seen:new Set(),links:new Map(),busy:false,stopped:false,error:'',next:1,token:'',turn:0,ends:{},empty:0,refs:[],source:''}
}
let feed=freshFeed(),observer
function resetFeed(){observer?.disconnect();feed=freshFeed()}
function accepts(m){
 return allowed(m)&&(!filter.mood||m.mood===filter.mood||!m.mood&&moods[filter.mood]?.some(g=>m.genres.includes(g)))&&
 (!filter.genre||m.genres.includes(filter.genre))&&(!filter.limit||(m.min?m.min<=+filter.limit:feed.verified?.has(m.id)))&&(!filter.source||m.status==='want')
}
function addFeed(rows,ref=''){
 const fresh=[]
 for(const m of rows){
    if(feed.seen.has(m.id)||!accepts(m))continue
    feed.seen.add(m.id)
    if(ref)feed.links.set(m.id,ref)
    fresh.push(m)
 }
 const sorted=ranked(fresh,feed.links)
 // Leave previous pages in place while scrolling. Break up long runs of one genre.
 let previous=item(feed.ids.at(-1))?.genres[0],run=previous?1:0
 while(sorted.length){
    const change=run>=2?sorted.findIndex(o=>o.m.genres[0]!==previous&&o.score>=sorted[0].score-4):0
    const [{m}]=sorted.splice(Math.max(0,change),1)
    feed.ids.push(m.id)
    run=m.genres[0]===previous?run+1:1
    previous=m.genres[0]
 }
}
function feedStart(){
 if(feed.started)return
 feed.started=true
 const pool=filter.source?all():catalog()
 const initial=ranked(pool.filter(accepts)).map(o=>o.m)
 feed.local=initial.slice(12)
 addFeed(initial.slice(0,12))
 feed.refs=candidates().filter(m=>tmId(m)&&kindsFor(kind).includes(m.type)).slice(0,12)
 feed.stopped=!!filter.source
}
function suggestions(){
 feedStart()
 const rows=feed.ids.map(item).filter(Boolean).filter(accepts)
 const byId=new Map(ranked(rows,feed.links).map(o=>[o.m.id,o]))
 return feed.ids.map(id=>byId.get(id)).filter(Boolean)
}
function feedFooter(){
 if(feed.error)return '<small>'+esc(feed.error)+'</small>'+btn('retryFeed',tr('Повторить'),'refresh')
 if(feed.busy)return '<i></i>'+tr(' Подбираем ещё…')+''
 if(!feed.stopped&&feed.empty>=3)return btn('retryFeed',tr('Искать дальше'),'search')
 if(feed.stopped&&!feed.local.length)return '<small>'+(feed.ids.length?tr('Все доступные варианты показаны'):tr('По этим условиям пока ничего нет'))+'</small>'+btn('reset',tr('Сбросить фильтры'),'','link')
 return btn('moreFeed',tr('Загрузить ещё'),'below','link')
}
function monitorFeed(test=false){
 observer?.disconnect()
 const marker=$('#feedEnd')
 if(page!=='recs'||!marker||(checking&&!test)||feed.busy||feed.error||feed.empty>=3||feed.stopped&&!feed.local.length)return
 const owner=feed
 if(!checking&&!owner.loaded&&!owner.stopped&&!owner.busy){
    queueMicrotask(()=>{if(feed===owner&&!owner.busy&&!owner.error)moreFeed()})
    return
 }
 observer=new IntersectionObserver(entries=>{
    if(feed===owner&&entries.some(e=>e.isIntersecting)&&marker.isConnected)moreFeed()
 },{root:main,rootMargin:'0px 0px 550px 0px'})
 observer.observe(marker)
}
async function nextTmBatch(f){
 const types=kindsFor(kind).filter(t=>!f.ends[t])
 const p=f.next,choice=kind
 const genres=filter.genre||moods[filter.mood]?.[0]||''
 // Combine the general catalogue with matches for a different favourite on each page.
 const anchor=f.refs[f.turn%f.refs.length]
 const fetchType=async t=>{
    const r=await tmdb(discoverPath(t,p,choice,genres,filter.limit))
    return {rows:rowsTm(r,t),t,end:p>=Math.min(500,r.total_pages||1)}
 }
 const [pages,related]=await Promise.all([
    Promise.all(types.map(fetchType)),
    anchor?tmdb(anchor.type+'/'+tmId(anchor)+'/recommendations?language='+locale()+'&page='+(1+Math.floor(f.turn/f.refs.length)))
        .then(r=>rowsTm(r,anchor.type)).catch(()=>[]):[]
 ])
 for(const page of pages)if(page.end)f.ends[page.t]=true
 f.next++;f.turn++
 f.stopped=types.every(t=>f.ends[t])
 return {rows:pages.flatMap(page=>page.rows),related,ref:anchor?displayTitle(anchor):''}
}
async function moreFeed(){
 if(page!=='recs'||feed.busy||feed.stopped&&!feed.local.length)return
 const f=feed
 f.busy=true;f.error=''
 observer?.disconnect()
 const marker=$('#feedEnd')
 if(marker)marker.innerHTML=feedFooter()
 const old=f.ids.length
 try{
    if(f.local.length&&(f.stopped||f.loaded||checking))addFeed(f.local.splice(0,18))
    else{
        let batch
        if(connected){
            batch=await nextTmBatch(f)
            f.source='TMDB'
        }else{
            batch=await imdbPage(f.token,kind,filter.genre||moods[filter.mood]?.[0])
            f.source='IMDbAPI'
            f.stopped=!batch.next||batch.next===f.token;f.token=batch.next
        }
        if(feed!==f||page!=='recs')return
        const rows=[],links=new Map()
        for(const m of batch.related||[]){
            const x=mergeResult(m)
            links.set(x.id,batch.ref)
            rows.push(x)
        }
        for(const m of batch.rows){
            const x=mergeResult(m)
            rows.push(x)
            if(filter.limit&&connected)(f.verified??=new Set()).add(x.id)
        }
        if(feed!==f)return
        for(const [id,title] of links)if(!f.seen.has(id))f.links.set(id,title)
        f.loaded=true
        addFeed(rows)
    }
    f.empty=f.ids.length===old?f.empty+1:0
 }catch(e){
    if(f===feed&&f.local.length)addFeed(f.local.splice(0))
    f.error=connected?e.message:tr('Не удалось загрузить IMDbAPI. Проверь интернет или подключи TMDB.')}
 finally{
    f.busy=false
    if(feed===f&&page==='recs'){
        const grid=$('#feedGrid'),end=$('#feedEnd')
        if(grid&&end){
            const newIds=new Set(f.ids.slice(old))
            grid.insertAdjacentHTML('beforeend',suggestions().filter(o=>newIds.has(o.m.id)).map(o=>card(o.m,o.reason)).join(''))
            end.innerHTML=feedFooter()
            if(!checking)queueMicrotask(refreshScores)
            monitorFeed()
        }
    }
 }
}
