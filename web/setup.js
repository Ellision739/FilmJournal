'use strict'
const sizes=labels({small:'Маленькие',medium:'Средние',large:'Большие',xl:'Очень большие'})
function upgrade(s){
 const prefs=s.prefs
 const legacy=!prefs.size
 s.prefs={language:prefs.language==='en'?'en':'ru',size:Object.hasOwn(sizes,prefs.size)?prefs.size:prefs.compact?'small':'medium',welcomed:!!prefs.welcomed,list:!!prefs.list}
 for(const m of Object.values(s.items)){
    if(films[m.id]&&/^(?:hero|set\d-\d|grid-\d+)\.jpg$/.test(m.poster))m.poster=bySeed[m.id].poster
    if(legacy&&demo&&['sherlock','true','arrival','prestige','whip','matrix'].includes(m.id))m.lists=m.lists.filter(l=>l!=='На выходные')
 }
 for(const b of s.boards){b.custom??={};b.labels??=true;b.shape||='2:3';b.cover||=''}
 return s
}
function artRefresh(){
 if(!checking)for(const m of all())if(m.poster.startsWith('https://')&&!m.poster.startsWith('https://covers.local/'))cacheCover(m.id)
}
// Record the first display before opening the dialog. Esc, X and Alt+F4 all count.
async function welcomeOnce(){
 if(db.prefs.welcomed)return
 db.prefs.welcomed=true
 await save()
 setupGuide()
}
function setupGuide(){
 const intro=[
 ['search',tr('Найди фильм или сериал'),tr('Ищи по названию через Ctrl + K. Выбери «Аниме» или «Мультфильмы», чтобы сузить список.')],
 ['check',tr('Отметь просмотр'),tr('В карточке выбери дату и оценку. В сериале нажми номер серии, чтобы отметить её или все предыдущие.')],
 ['tiers',tr('Собери свой рейтинг'),tr('Создай тир-лист из медиатеки или загрузи свои картинки. Дневник и статистика обновятся после просмотра.')]
 ]
 const guide=`<div class="guideBanner"><span>FILMJOURNAL</span><h1>${tr('Твой дневник кино')}</h1><p>${tr('Постеры и описания загружаются автоматически. Для расширенного каталога можно подключить TMDB. Твои оценки и записи остаются на этом компьютере.')}</p></div>`+
 intro.map(([ic,title,body])=>`<div class="step"><b>${ico(ic,24)}</b><div><h3>${title}</h3><p>${body}</p></div></div>`).join('')
 popup(tr('Знакомство с приложением'),guide,'guide',(connected?'':btn('keyDialog',tr('Подключить TMDB'),'search'))+btn('close',tr('Начать'),'right','primary'))
}
function settings(){
 return head(tr('Настройки'))+`<div class="two settings"><div>
 <div class="panel box langBox"><h2>${tr('Язык интерфейса')}</h2>${tabs('language',{ru:'Русский',en:'English'},db.prefs.language||'ru')}</div>
 <div class="panel box"><h2>${tr('Размер постеров')}</h2><p>${tr('В каталоге, медиатеке и подборках')}</p>
 <div class="sizeOptions">${Object.entries(sizes).map(([v,t],i)=>`<label><input type="radio" name="size" value="${v}" ${db.prefs.size===v?'checked':''}><i style="width:${22+8*i}px">${ico('film',16)}</i>${t}</label>`).join('')}</div>
 </div>
 <div class="panel box"><h2>TMDB</h2><p>${connected?tr('Подключено. Каталог загружает рейтинги TMDB, постеры и описания.'):tr('Подключи токен TMDB для поиска по русским названиям, загрузки постеров и оценок TMDB. Без ключа доступны дополнительные источники.')}</p>
 <div class="row wrap">${btn('keyDialog',connected?tr('Заменить ключ'):tr('Подключить TMDB'),'search',connected?'':'primary')+(connected?btn('disconnectKino',tr('Отключить'),'','flat'):'')}</div><hr>
 ${btn('intro',tr('Как пользоваться приложением'),'info','link')}</div></div>
 <div><div class="panel box"><h2>${tr('Резервная копия')}</h2><p>${tr('Сохраняет медиатеку, оценки, дневник, локальные обложки, настройки и тир-листы в один файл. При восстановлении текущие данные заменятся. Токен не переносится.')}</p>
 <div class="row wrap">${btn('backup',tr('Сохранить копию'),'down')+btn('restore',tr('Восстановить'),'refresh')}</div></div>
 <div class="panel box"><h2>${tr('Список для чтения')}</h2><p>${tr('Сохрани список фильмов и сериалов с оценками и рецензиями. Его можно открыть в браузере без интернета или распечатать.')}</p>
 ${btn('html',tr('Сохранить список'),'down')}</div>
 <details class="panel"><summary>${tr('Источники и перенос старых списков')}</summary>
 <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p><p> ${tr('Дополнительные источники — IMDbAPI, Apple, TVmaze, русская Википедия, Викиданные и Jikan для аниме. Постеры загружаются из этих источников и через Metahub по IMDb ID. TVmaze и Википедия — CC BY-SA.')}</p>${btn('import',tr('Добавить старый список CSV'),'plus','link')}</details></div></div>`
}
function readingList(){
 const entries=new Map()
 for(const l of events()){
    if(l.k&&!l.text&&!l.rating)continue
    if(!entries.has(l.mid))entries.set(l.mid,[])
    entries.get(l.mid).push(l)
 }
 return `<!doctype html><html lang="${lang}"><meta charset="UTF-8"><title>${tr('Моя медиатека')}</title>
 <style>body{font:16px/1.5 "Segoe UI",sans-serif;background:#f4f8f6;max-width:920px;margin:50px auto;color:#18362e;padding:0 20px}article{padding:18px 22px;background:white;border-left:4px solid #289568;margin:14px 0;break-inside:avoid}h2{font-size:20px;margin:0}small{color:#497465}p{white-space:pre-wrap;overflow-wrap:anywhere}b{float:right} @media print{body{background:white;margin:0}}</style><h1>${tr('Моя медиатека')}</h1><p>FilmJournal · ${dateText(today())} ${tr('· Всего записей —')} ${all().length}</p>
 ${all().sort((a,b)=>displayTitle(a).localeCompare(displayTitle(b),lang)).map(m=>`<article><b>${m.rating?m.rating+' / 10':tr('Без оценки')}</b><h2>${esc(displayTitle(m))} ${m.fav?'♥':''}</h2><small>${esc([m.year||'',typeLabels[category(m)],statuses[m.status],m.type==='tv'?progress(m)+tr(' из ')+total(m)+tr(' серий'):'',...m.genres.map(tr)].filter(Boolean).join(' · '))}</small>${m.notes?'<p>'+esc(m.notes)+'</p>':''}${(entries.get(m.id)||[]).map(l=>`<p>${dateText(l.date)} ${l.k?' · '+code(l.k):''} ${l.season?tr(' · Сезон ')+l.season:''} ${l.rating?' · '+l.rating+'/10':''}<br>${esc(l.text)}</p>`).join('')}</article>`).join('')}</html>`
}
