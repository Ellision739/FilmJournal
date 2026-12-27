'use strict'
function home(){
 let list=all().filter(allowed)
 let slides=({tv:['dark','bad','sherlock','queen'],anime:['spirited','name','bebop','totoro'],cartoon:['wall','up','soul','falls']}[kind]||['space','dune','lala','blade']).map(item)
 let m=slides[heroIndex%slides.length], watching=list.filter(m=>m.type==='tv'&&['watching','again'].includes(m.status)&&nextEp(m))
 const history=events()
 const recency=new Map(distinct(history.map(l=>l.mid)).map((id,i)=>[id,i]))
 watching.sort((a,b)=>(recency.get(a.id)??Infinity)-(recency.get(b.id)??Infinity))
 let rows=watching.map(m=>{
    const k=nextEp(m),label=code(k)
    return `<div class="watch panel" data-a="detail:${m.id}">${poster(m,'thumb')}<div>
    <strong>${esc(displayTitle(m))}</strong>
    <div class="watchInfo"><button class="episodeShortcut" data-a="episode:${m.id}:${k}" title="${tr('Оценить и добавить заметку')}">${label} ${ico('edit',12)}</button>
    <small>${progress(m)} / ${total(m)}</small></div>
    ${progressBar(progress(m),total(m))}</div>${btn('next:'+m.id,'','check','round',tr('Отметить серию')+' · '+label)}</div>`
 }).join('')
 let picks=ranked(catalog().filter(allowed)).map(o=>o.m).filter(x=>x.id!==m.id)
 if(!list.length)picks=seed.filter(x=>allowed(x)&&x.id!==m.id&&!db.hidden.includes(x.id))
 let recent=[...recency.keys()].map(item).filter(allowed)
 const hero=`<div class="hero cosmos">${poster({...m,poster:bySeed[m.id].banner||metaImage(m.id,true)},'heroArt')}
 <div class="heroCopy"><div class="eyebrow">${ico('recs',16)} ${tr('Выбор редакции')}</div>
 <h1>${esc(displayTitle(m))}</h1><div class="meta">${[m.year,...m.genres.slice(0,2).map(tr).map(esc),m.type==='tv'?m.seasons.length+tr(' сез.'):time(m.min)].join('<b>•</b>')}</div>
 <p>${esc(displayPlot(m))}</p><div class="row">${btn('detail:'+m.id,tr('Подробнее'),'info','primary')+btn('saveTo:'+m.id,m.status?statuses[m.status]:tr('Хочу посмотреть'),m.status?'check':'bookmark','glass')}</div></div>
 <div class="dots">${slides.map((x,i)=>btn('slide:'+i,'','',x===m?'current':'',displayTitle(x))).join('')}</div>
 <div class="heroArrows row">${btn('slide:'+((heroIndex+3)%4),'','left','round',tr('Назад'))+btn('slide:'+((heroIndex+1)%4),'','right','round',tr('Вперёд'))}</div></div>`
 return hero+(rows?section(tr('Продолжить просмотр'),'<div class="watchGrid">'+rows+'</div>'):'')+
 shelf(list.length?tr('На этот вечер'):tr('Что посмотреть'),picks,btn('go:recs',tr('Все рекомендации'),'right','link'),'picks')+
 shelf(tr('Недавние просмотры'),recent,btn('go:diary',tr('Дневник'),'right','link'),'recent')+
 (kind==='all'?shelf(tr('Сериалы'),catalog().filter(x=>category(x)==='tv'),btn('series',tr('Все сериалы'),'right','link'),'serie'):'')+
 shelf(tr('В планах'),list.filter(x=>x.status==='want'),'','want')
}
const choices=(a,label=tr('Все'),localize=true)=>Object.fromEntries([['',label],...distinct(a).sort((a,b)=>tr(a).localeCompare(tr(b),lang)).map(x=>[x,localize?tr(x):x])])
function filters(list,lib=false){
 return `<div class="filters row wrap">
 ${select('f_genre',choices(list.flatMap(m=>m.genres),tr('Все жанры')),filter.genre)}
 ${lib?select('f_list',choices(list.flatMap(m=>m.lists),tr('Все коллекции'),false),filter.list):''}
 ${select('f_year',{'':tr('Все годы'),...Object.fromEntries(distinct(list.map(m=>m.year).filter(Boolean)).sort((a,b)=>b-a).map(y=>['y'+y,y]))},filter.year)}
 ${select('f_sort',{'':tr('По умолчанию'),title:tr('По названию'),new:tr('Сначала новые'),rating:lib?tr('По моей оценке'):tr('По оценке зрителей'),time:tr('По длительности'),...(lib?{view:tr('По просмотру'),added:tr('Недавно добавленные')}:{})},filter.sort)}
 ${btn('reset',tr('Сбросить'),'','link')}</div>`
}
function filtered(list){
 let f=filter
 const order=f.sort==='view'?new Map(distinct(events().map(l=>l.mid)).map((id,i)=>[id,i])):null
 const score=m=>page==='catalog'?audience(m)?.value||0:m.rating||0
 const sorters={
    title:(a,b)=>displayTitle(a).localeCompare(displayTitle(b),lang),
    new:(a,b)=>b.year-a.year,
    rating:(a,b)=>score(b)-score(a),
    time:(a,b)=>(a.min||Infinity)-(b.min||Infinity),
    view:(a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity),
    added:(a,b)=>(b.added||0)-(a.added||0)
 }
 const reviews=f.status==='reviews'?new Set(db.logs.filter(l=>l.text).map(l=>l.mid)):null
 const results=list.filter(m=>allowed(m)&&(!f.genre||m.genres.includes(f.genre))&&(!f.year||'y'+m.year===f.year)&&(!f.list||m.lists.includes(f.list))&&(!f.status||m.status===f.status||
    f.status==='fav'&&m.fav||f.status==='unrated'&&!m.rating||f.status==='reviews'&&(reviews.has(m.id)||Object.values(m.eps||{}).some(e=>e.text))))
 return sorters[f.sort]?results.sort(sorters[f.sort]):results
}
function catalogPage(){
 const local=[...seed.map(m=>item(m.id)),...all().filter(m=>!bySeed[m.id])]
 const net=search.trim()?qRemote===search?Object.values(remote):[]:discovered
 const list=[...new Map([...net,...local.filter(m=>match(m,search))].map(m=>[m.id,item(m.id)])).values()]
 const results=filtered(list)
 const status=netStatus||catalogStatus
 const connect=connected?(catalogStatus&&catalogStatus!=='TMDB'&&!catalogBusy?btn('reloadKino',tr('Повторить'),'refresh'):''):btn('keyDialog',tr('Подключить TMDB'),'search')
 return head(search?tr('Результаты поиска'):tr('Каталог'),results.length+tr(' в подборке')+(status?'　·　'+esc(status):''),connect+btn('custom',tr('Своё название'),'plus'))+
 filters(list)+(results.length?grid(results):empty(tr('Пока ничего нет'),tr('Проверь написание, загрузи следующие результаты или создай карточку вручную.'),btn('custom',tr('Создать карточку'),'plus','primary'),'search'))+
 (connected&&(search?searchNext:catalogNext)?'<div class="moreCatalog">'+btn(search?'moreResults':'moreCatalog',catalogBusy||searchBusy?tr('Загрузка…'):tr('Загрузить ещё'),'below')+'</div>':'')
}
function libraryResults(list=all()){
 return filtered(list).filter(m=>match(m,localQuery,[...m.lists,m.notes]))
}
function library(){
 let list=all(),results=libraryResults(list)
 const quick=[['',tr('Все'),'library'],['want',tr('В планах'),'bookmark'],['watching',tr('Смотрю'),'play'],['seen',tr('Просмотрено'),'check'],['fav',tr('Избранное'),'heart']]
 const other={'':tr('Ещё'),pause:statuses.pause,again:statuses.again,drop:statuses.drop,wait:statuses.wait,reviews:tr('С рецензией'),unrated:tr('Без оценки')}
 const more=select('f_status',other,filter.status,tr('Другие фильтры'))
 const scope=list.filter(allowed)
 const shortcuts=`<div class="libraryStrip">${quick.map(([id,title,icon])=>{
    const n=scope.filter(m=>!id||(id==='fav'?m.fav:m.status===id)).length
    return btn('shelfStatus:'+id,title+' <span>'+n+'</span>',icon,(filter.status||'')===id?'active':'')
 }).join('')}${more}${results.some(m=>m.status==='want')?btn('pickPlan',tr('Из планов'),'dice','pickPlan',tr('Случайный выбор из планов')):''}</div>`
 const catalogLink=localQuery.trim()?btn('onlineQuery',tr('Искать в каталоге'),'search'):btn('go:catalog',tr('В каталог'),'search')
 const none=list.length||localQuery?empty(tr('Ничего не найдено'),tr('Попробуй другой запрос или сбрось фильтры.'),btn('clearFilters',tr('Сбросить всё'),'refresh'),'search'):null
 return head(tr('Медиатека'),results.length+tr(' из ')+list.length+tr(' в коллекции'),btn('toggleList','',db.prefs.list?'catalog':'list','',tr('Изменить вид'))+catalogLink)+
 (list.length?shortcuts+filters(list,true):'')+(!results.length?none||empty(tr('Здесь будут твои фильмы и сериалы'),tr('Найди название в каталоге и отметь просмотр или добавь его в планы.'),btn('go:catalog',tr('Открыть каталог'),'catalog','primary'),'library'):
 db.prefs.list?results.map(m=>`<div class="entry panel" data-a="detail:${m.id}">${poster(m,'mini')}<div class="grow"><h3>${esc(displayTitle(m))}</h3><small>${esc(meta(m))}</small></div>${star(m.rating)}${statuses[m.status]}${btn('rate:'+m.id,'','edit','',tr('Оценить'))}</div>`).join(''):
 '<div class="grid">'+results.map(m=>card(m,statuses[m.status]+(m.type==='tv'?' · '+progress(m)+'/'+total(m):''))).join('')+'</div>')
}
function entry(l){
 const m=item(l.mid)
 return `<div class="panel entry" data-a="detail:${m.id}">${poster(m,'mini')}<div class="grow"><div class="row wrap"><h3>${esc(displayTitle(m))}</h3>${star(l.rating)}</div><small>${[dateText(l.date),l.k?code(l.k)+(l.archived?tr(' · архив'):''):l.season?tr('Сезон ')+esc(l.season):m.type==='tv'?tr('Сериал'):tr('Фильм'),l.minutes?time(l.minutes):''].filter(Boolean).join(' · ')}</small>${l.text?'<p class="pre">'+esc(l.text)+'</p>':''}</div>
 ${btn(l.archived?'archived:'+l.id:l.k?'episode:'+m.id+':'+l.k:'rate:'+m.id+':'+l.id,'','edit','flat',tr('Изменить запись'))}</div>`
}
let diaryPeriod=''
const editEvent=l=>l.archived?'archived:'+l.id:l.k?'episode:'+l.mid+':'+l.k:'rate:'+l.mid+':'+l.id
function journalCard(group){
 const l=group[0],m=item(l.mid),multi=group.length>1,score=multi?mean(group.map(e=>e.rating).filter(Boolean)):l.rating
 const duration=sum(group.map(e=>e.minutes))
 const info=[l.k?multi?tr('Серий · ')+group.length:code(l.k):l.season?tr('Сезон ')+l.season:m.type==='tv'?tr('Сериал'):tr(m.genres[0])||tr('Фильм'),m.year||'',duration?time(duration):''].filter(Boolean).map(esc)
 const body=multi?`<div class="episodeLinks">${group.map(e=>btn(editEvent(e),code(e.k)+(e.rating?'  ★ '+e.rating:''),'','',tr('Изменить серию'))).join('')}</div>`:l.text?`<p class="pre">${esc(l.text)}</p>`:''
 return `<article class="entry logCard ${body?'hasText':''}">
 <button class="logArt" data-a="detail:${m.id}" title="${tr('Открыть карточку')}">${poster(m)}</button>
 <div class="grow"><div class="logHeadline"><button data-a="detail:${m.id}">${esc(displayTitle(m))}</button>${m.fav?ico('heart',15,true):''}</div>
 <small>${info.join('<i></i>')}</small>${body}</div>
 <div class="logButtons">${score&&score!=='—'?star(score):''}${multi?'':btn(editEvent(l),'','edit','flat',tr('Изменить запись'))}</div></article>`
}
function journalDays(list){
 if(!list.length&&localQuery.trim())return empty(tr('Ничего не найдено'),tr('Попробуй другой запрос или сбрось фильтры.'),btn('clearFilters',tr('Сбросить всё'),'refresh'),'search')
 if(!list.length)return empty(tr('Записей пока нет'),tr('Отметь просмотр или напиши рецензию в карточке.'),btn('go:library',tr('Медиатека'),'library'),'diary')
 const days=new Map()
 for(const l of list.slice(0,logLimit)){
    if(!days.has(l.date))days.set(l.date,new Map())
    const groups=days.get(l.date),key=l.k&&l.date&&!l.text?l.mid:l.id||l.mid+l.k
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(l)
 }
 return [...days].map(([d,groups])=>{
    const values=[...groups.values()],duration=sum(values.flat().map(e=>e.minutes))
    const label=d?dateText(d,{day:'numeric',month:'long',...(d.slice(0,4)!==today().slice(0,4)?{year:'numeric'}:{})}):tr('Без даты')
    const weekday=d===today()?tr('Сегодня'):d===today(-1)?tr('Вчера'):d?dateText(d,{weekday:'long'}):''
    return `<div class="logDay"><div class="logDate"><h3>${label}</h3><span>${weekday}</span><i></i>${duration?ico('clock',14)+time(duration):''}</div>
    <div class="dayCards">${values.map(journalCard).join('')}</div></div>`
 }).join('')+(list.length>logLimit?btn('moreLogs',tr('Показать ещё'),'below'):'')
}
function journalSummary(list){
 const ranked=list.filter(l=>l.rating).sort((a,b)=>b.rating-a.rating)
 const best=distinct(ranked.map(e=>e.mid)).slice(0,3)
 const metrics=[['film',tr('Фильмы'),list.filter(e=>item(e.mid).type==='movie').length],['tv',tr('Серии'),list.filter(e=>e.k).length],['clock',tr('Время'),time(sum(list.map(e=>e.minutes)))],['star',tr('Средняя оценка'),mean(ranked.map(e=>e.rating))]]
 return `<div class="logSide"><div class="panel journalStats"><h3>${mode==='reviews'?tr('По рецензиям'):tr('За период')}</h3>${metrics.map(([i,t,v])=>`<div>${ico(i,17)} ${t}<strong>${v}</strong></div>`).join('')}</div>
 ${best.length?`<div class="panel bestLog"><h3>${tr('Высшие оценки')}</h3>${best.map(id=>{
    const m=item(id),e=ranked.find(l=>l.mid===id)
    return `<button data-a="detail:${id}">${poster(m,'tiny')}<span>${esc(displayTitle(m))}<small>${e.k?code(e.k):e.season?tr('Сезон ')+e.season:esc(meta(m))}</small></span>${star(e.rating)}</button>`
 }).join('')}</div>`:''}</div>`
}
function diary(){
 const active=events().filter(l=>allowed(item(l.mid)))
 const found=searchDiary(active,localQuery)
 const periods=distinct(active.map(l=>l.date?.slice(0,7)).filter(Boolean))
 const optMonths=Object.fromEntries(periods.map(d=>[d,dateText(d+'-01',{month:'long',year:'numeric'})]))
 if(diaryPeriod==='unknown'?!active.some(l=>!l.date):!periods.includes(diaryPeriod))diaryPeriod=''
 const header=head(tr('Дневник'),'',tabs('mode',{feed:tr('Лента'),calendar:tr('Календарь'),reviews:tr('Рецензии')},mode))
 if(mode!=='calendar'){
    const list=found.filter(l=>(mode!=='reviews'||l.text)&&(!diaryPeriod||(diaryPeriod==='unknown'?!l.date:l.date.startsWith(diaryPeriod))))
    const picker=select('diaryPeriod',{'':tr('За всё время'),...optMonths,...(active.some(l=>!l.date)?{unknown:tr('Без даты')}:{})},diaryPeriod,tr('Период'))
    return `<div class="journal">${header}<div class="diaryBar">${picker}<small>${tr('Записей ·')} ${list.length}</small></div>
    <div class="logLayout"><div class="days">${journalDays(list)}</div>${journalSummary(list)}</div></div>`
 }
 const [y,mo]=month.split('-').map(Number),days=new Date(y,mo,0).getDate()
 const monthEvents=found.filter(l=>l.date.startsWith(month))
 const selected=diaryDate||monthEvents[0]?.date||''
 const cells=Array.from({length:days},(_,i)=>{
    let date=month+'-'+pad(i+1),ev=monthEvents.filter(l=>l.date===date)
    return `<button data-a="day:${date}" class="day ${date===today()?'now':''} ${selected===date?'active':''}"><b>${i+1}</b><div>${distinct(ev.map(l=>l.mid)).slice(0,3).map(id=>poster(item(id),'tiny')).join('')}</div>${ev.length?'<small>'+ev.length+'</small>':''}</button>`
 }).join('')
 let cal=section(dateText(month+'-01',{month:'long',year:'numeric'}),`<div class="calendar">${[tr('Пн'),tr('Вт'),tr('Ср'),tr('Чт'),tr('Пт'),tr('Сб'),tr('Вс')].map(d=>'<small>'+d+'</small>').join('')}${'<div></div>'.repeat((new Date(y,mo-1,1).getDay()+6)%7)}${cells}</div>`,btn('month:-1','','left','round',tr('Назад'))+btn('month:0',tr('Сегодня'))+btn('month:1','','right','round',tr('Вперёд')))
 const list=monthEvents.filter(l=>l.date===selected)
 return `<div class="journal">${header}<div class="calendarLayout"><div class="panel">${cal}</div><div>${journalDays(list)}</div></div></div>`
}
function recs(){
 let r=suggestions(),l=catalog()
 return head(tr('Рекомендации'),candidates().length?tr('По твоим оценкам, любимым жанрам и авторам'):tr('Начнём с популярных. Ставь оценки, и подборка станет точнее.'),(connected?'':btn('keyDialog',tr('Подключить TMDB'),'search'))+btn('duel',tr('Дуэли'),'award')+btn('swipe',tr('Быстрый выбор'),'film'))+
 `<div class="panel picker"><div class="between"><div><h2>${tr('Что посмотреть сегодня?')}</h2><p>${tr('Задай условия и доверь выбор кинорулетке.')}</p></div>${btn('random',tr('Кинорулетка'),'dice','primary')}</div>
 <div class="row wrap">${select('f_mood',choices(Object.keys(moods),tr('Любое настроение')),filter.mood)}
 ${select('f_genre',choices([...Object.values(tmGenres),...l.flatMap(m=>m.genres)],tr('Все жанры')),filter.genre)}
 ${select('f_limit',{'':tr('Любая длина'),'45':tr('До 45 мин'),'90':tr('До 1 ч 30 мин'),'120':tr('До 2 часов'),'150':tr('До 2 ч 30 мин')},filter.limit||'')}
 ${select('f_source',{'':tr('Весь каталог'),want:tr('Хочу посмотреть')},filter.source)}
 ${btn('reset',tr('Сбросить'),'','link')}</div></div>`+
 section(tr('Для тебя'),'<div class="grid" id="feedGrid">'+r.map(o=>card(o.m,o.reason)).join('')+'</div><div id="feedEnd" aria-live="polite">'+feedFooter()+'</div>',
 (db.hidden.length?btn('unhide',tr('Вернуть скрытые'),'refresh','link'):'')+btn('howFeed',tr('Как это работает'),'info','link'))
}
function counted(labels){
 const map=new Map()
 for(const label of labels) map.set(label,(map.get(label)||0)+1)
 return [...map.entries()].sort((a,b)=>b[1]-a[1])
}
function timeline(bars){
 const peak=Math.max(1,...bars.map(b=>b[1])),step=Math.ceil(peak/4),scale=step*4
 const x=i=>bars.length===1?50:100*i/(bars.length-1)
 const y=n=>100-100*n/scale
 const points=bars.map(([,n],i)=>x(i)+','+y(n)).join(' ')
 return `<div class="panel trend"><div class="between"><h3>${tr('Динамика просмотров')}</h3><small>${tr('По датам ·')} ${sum(bars.map(b=>b[1]))}</small></div>
 ${bars.some(b=>b[1])?`<div class="plotScroll"><div class="trendPlot" style="min-width:${bars.length*29}px">
 ${[0,1,2,3,4].map(i=>`<div class="guideLine" style="bottom:${25*i}%"><span>${i*step}</span></div>`).join('')}
 <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="fadeLine" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#4be6a0" stop-opacity=".32"/><stop offset="100%" stop-color="#4be6a0" stop-opacity=".01"/></linearGradient></defs>
 <polygon points="0,100 ${points} 100,100" fill="url(#fadeLine)"/>
 <polyline points="${points}" stroke="#55e4a4" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" vector-effect="non-scaling-stroke" fill="none"/></svg>
 ${bars.map(([label,n],i)=>`<div class="point ${n?'present':''}" style="left:${x(i)}%;top:${y(n)}%" title="${label} · ${n}"><b>${n}</b></div><small style="left:${x(i)}%">${label}</small>`).join('')}
 </div></div>`:noStats(tr('Здесь появятся просмотры с датой'))}</div>`
}
const noStats=t=>`<div class="noStats">${t}</div>`
function mixChart(movies,episodes){
 const n=movies+episodes,percent=Math.round(100*movies/(n||1))
 return `<div class="panel mixChart"><h3>${tr('Фильмы и серии')}</h3><div class="mixContent"><div class="donut" style="--pct:${percent}%;--rest:${n?'#6a978d':'#283a33'}"><div><strong>${n}</strong><small>${tr('просмотров')}</small></div></div>
 <div>${[[tr('Фильмы'),movies,percent],[tr('Серии'),episodes,n?100-percent:0]].map(([label,v,p])=>`<div class="mixItem"><i></i>${label}<b>${v}</b><small>${p}%</small></div>`).join('')}</div></div></div>`
}
function statDetails(field,value){
 const ev=events().filter(l=>allowed(item(l.mid))&&inPeriod(l,year))
 const label=field==='rating'?value+' '+tr('из 10'):tr(value)
 const matched=field==='rating'?ev.filter(l=>l.rating===Number(value)):ev.filter(l=>item(l.mid)[field].includes(value))
 if(!matched.length)return
 const seen=new Set()
 const rows=matched.filter(l=>{
    if(field==='rating')return true
    if(seen.has(l.mid))return false
    seen.add(l.mid)
    return true
 })
 const sub=$('#year').selectedOptions[0].textContent+' · '+typeLabels[kind]+' · '+rows.length
 const body=rows.map(l=>{
    const m=item(l.mid)
    const info=field==='rating'?[dateText(l.date),l.k?code(l.k):l.season?tr('Сезон ')+l.season:'',l.minutes?time(l.minutes):'']:[meta(m),dateText(l.date)]
    return `<button class="statEntry" data-a="detail:${m.id}">${poster(m,'mini')}<span>${esc(displayTitle(m))}<small>${esc(info.filter(Boolean).join(' · '))}</small></span>${field==='rating'?star(l.rating):''}${ico('right',16)}</button>`
 }).join('')
 popup(esc(label),`<small>${esc(sub)}</small><div class="statList">${body}</div>`,'statDialog')
}
function histogram(ratings){
 const counts=Array.from({length:10},(_,i)=>ratings.filter(n=>n===i+1).length)
 return `<div class="panel hist"><div class="between"><h3>${tr('Мои оценки')}</h3><small>${tr('Всего ·')} ${ratings.length}</small></div>
 ${ratings.length?`<div class="histBins">${counts.map((n,i)=>`<button ${n?'data-a="stat:rating:'+(i+1)+'"':'disabled'} title="${i+1} ${tr('из 10 ·')} ${n}"><b>${n||''}</b><i style="height:${n?112*n/Math.max(...counts):2}px"></i><small>${i+1}</small></button>`).join('')}</div>`:noStats(tr('Оцени фильм или серию'))}</div>`
}
function genreChart(watched){
 const genres=counted(watched.flatMap(m=>distinct(m.genres))).slice(0,6)
 return `<div class="panel genres"><div class="between"><h3>${tr('Жанры')}</h3><small>${tr('По названиям')}</small></div>
 ${genres.length?genres.map(([name,n])=>`<button class="genreLine" data-a="stat:genres:${encodeURIComponent(name)}"><span title="${esc(tr(name))}">${esc(tr(name))}</span>${progressBar(n,genres[0][1])}<b>${n}</b></button>`).join(''):noStats(tr('Пока нет жанров'))}</div>`
}
let contributors='actors'
function credits(watched){
 const top=counted(watched.flatMap(m=>distinct(m[contributors]))).slice(0,5)
 return `<div class="panel credits">${tabs('contributors',{actors:tr('Актёры'),directors:tr('Режиссёры и авторы')},contributors)}
 ${top.length?top.map(([name,count],i)=>`<button data-a="stat:${contributors}:${encodeURIComponent(name)}" title="${esc(tr(name))}"><small>${pad(i+1)}</small><span>${esc(tr(name))}</span><b>${count}</b>${ico('right',14)}</button>`).join(''):noStats(tr('Пока нет данных о съёмочной группе'))}</div>`
}
function reviewYear(day=today()){
 const year=day.slice(0,4),md=day.slice(5)
 if(md==='01-01')return String(+year-1)
 return md>='12-24'?year:''
}
const periods=labels({'':'За всё время',d7:'За неделю',m1:'За месяц',m3:'За 3 месяца',m6:'За 6 месяцев',m12:'За 12 месяцев'})
function inPeriod(l,key,now=today()){
 if(!key)return true
 if(!l.date||l.date>now)return false
 if(key.startsWith('y'))return l.date.startsWith(key.slice(1))
 const start=new Date(now+'T12:00:00')
 if(key==='d7')start.setDate(start.getDate()-6)
 else{
    const day=start.getDate()
    start.setDate(1);start.setMonth(start.getMonth()-Number(key.slice(1)))
    start.setDate(Math.min(day,new Date(start.getFullYear(),start.getMonth()+1,0).getDate())+1)
 }
 return l.date>=iso(start)
}
function buckets(ev){
 const dates=ev.filter(l=>l.date&&(l.k||item(l.mid).type==='movie')).map(l=>l.date)
 if(year==='d7')return Array.from({length:7},(_,i)=>{let d=today(i-6);return [dateText(d,{weekday:'short'}),dates.filter(x=>x===d).length]})
 if(year==='m1')return Array.from({length:5},(_,i)=>{
    const a=today((i-4)*7-6),b=today((i-4)*7)
    return [a.slice(8)+'–'+b.slice(8),dates.filter(x=>x>=a&&x<=b).length]
 })
 const years=distinct(dates.map(x=>x.slice(0,4))).sort()
 if(!year&&years.length>1)return years.map(y=>[y,dates.filter(x=>x.startsWith(y)).length])
 const end=year.startsWith('m')?new Date():new Date(Number(year.slice(1)||years[0]||today().slice(0,4)),11,1)
 const count=year.startsWith('m')?Number(year.slice(1))+1:12
 return Array.from({length:count},(_,i)=>{
    const d=iso(new Date(end.getFullYear(),end.getMonth()-count+1+i,1))
    return [dateText(d,{month:'short'}),dates.filter(x=>x.startsWith(d.slice(0,7))).length]
 })
}
function stats(){
 const list=events().filter(l=>allowed(item(l.mid))),ev=list.filter(l=>inPeriod(l,year)),movies=ev.filter(l=>item(l.mid).type==='movie')
 const watched=distinct(ev.map(l=>l.mid)).map(item),ratings=ev.map(l=>l.rating).filter(Boolean)
 const yearOpts={...periods,...Object.fromEntries(distinct([today(),...events().map(l=>l.date)].filter(Boolean).map(d=>d.slice(0,4))).sort().reverse().map(y=>['y'+y,lang==='en'?y:'За '+y+' год']))}
 const topRatings=new Map()
 for(const l of ev)if(l.rating&&!l.season&&!l.k&&!topRatings.has(l.mid))topRatings.set(l.mid,l.rating)
 const top=[...topRatings].sort((a,b)=>b[1]-a[1]).map(([id,rating])=>({...item(id),rating}))
 const bars=buckets(ev),episodes=ev.filter(l=>l.k).length
 const vals=[[tr('Фильмы'),movies.length,'film'],[tr('Серии'),episodes,'tv'],[tr('Время просмотра'),time(sum(ev.map(l=>l.minutes))),'clock'],[tr('Средняя оценка'),mean(ratings),'star']]
 return '<div class="analytics">'+head(tr('Статистика'),tr('По дневнику · время просмотра приблизительное'),select('year',yearOpts,year)+(reviewYear()?btn('yearReview',tr('Итоги ')+reviewYear(),'film','primary recapOpen'):''))+
 `<div class="kpis">${vals.map(([v,n,i])=>`<div class="panel"><div>${ico(i,17)} ${v}</div><b>${n}</b></div>`).join('')}</div>
 <div class="statPlots">${timeline(bars)+mixChart(movies.length,episodes)}</div>
 <div class="statBreakdown">${genreChart(watched)+histogram(ratings)+credits(watched)}</div>`+
 shelf(tr('С высокими оценками'),top,'','top')+'</div>'
}
