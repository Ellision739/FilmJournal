'use strict'
let editing='',draftCover='',returnTo='',episodeKey='',editingLog='',rating=0,editSeason=0
function scorePicker(value=0){
 rating=value
 return `<div class="score">${Array.from({length:10},(_,i)=>btn('score:'+(i+1),i+1,'',i===value-1?'lit':'')).join('')}</div>`
}
const dateField=(date=today())=>field(tr('Дата просмотра · можно очистить'),inp('date',date,'','type="date" max="'+today()+'"'))
function readDate(){
 const date=$('#date').value
 if(date>today())throw Error(tr('Дата просмотра ещё не наступила'))
 return date
}
const loadingDetails=new WeakSet()
function details(id,reset=true){
 originCard=null
 const m=item(id)
 editing=id
 if(reset){season=+(nextEp(m)||'1.1').split('.')[0];dialog.scrollTop=0}
 const list=db.logs.filter(l=>l.mid===id&&!l.archived)
 const people=a=>a.map(x=>btn('person:'+encodeURIComponent(tr(x)),esc(tr(x)),'','link')).join('')
 let tv=m.type==='tv'
 let related=catalog().filter(r=>r.id!==id&&r.type===m.type&&r.genres.some(g=>m.genres.includes(g))).slice(0,5)
 const b=db.boards.flatMap(b=>b.rows.filter(r=>r.ids.includes(id)).map(r=>esc(b.name)+' · '+esc(r.name)))
 popup(tv?tr('Сериал'):tr('Фильм'),`<div class="details">${poster(m)}
 <div><h1>${esc(displayTitle(m))}</h1>${m.orig!==displayTitle(m)?'<p>'+esc(m.orig)+'</p>':''}
 <div class="meta wrap">${esc([m.year,...m.genres.map(tr),tv?m.seasons.length+tr(' сез.'):'',m.min?time(m.min)+(tv?tr(' / серия'):''):''].filter(Boolean).join('   ·   '))} ${page==='catalog'?audienceBadge(m):star(m.rating)}</div>
 <p>${esc(displayPlot(m))}</p>
 ${m.sourceLabel?'<small>'+esc(m.sourceLabel)+'</small>':m.source?'<small class="pre">'+tr('По материалам Википедии · CC BY-SA 4.0 · ')+''+esc(m.source)+'</small>':/^tv\d+$/.test(m.id)?'<small class="pre">TVmaze · CC BY-SA · tvmaze.com/shows/'+m.id.slice(2)+'</small>':''}
 ${m.directors.length?'<div class="people"><small>'+(tv?tr('Авторы'):tr('Режиссёр'))+'</small>'+people(m.directors)+'</div>':''}
 ${m.actors.length?'<div class="people"><small>'+tr('В ролях')+'</small>'+people(m.actors)+'</div>':''}
 <div class="row wrap tools">${btn('rate:'+id,m.status==='seen'?tr('Ещё просмотр'):tv?tr('Весь сериал'):tr('Просмотрено'),'check','primary')+(!m.status?btn('saveTo:'+id,tr('Хочу посмотреть'),'bookmark'):'')+((page==='catalog')?'':btn('like:'+id,'','heart',m.fav?'liked':'',tr('В избранное')))+btn('edit:'+id,'','edit','',tr('Изменить карточку'))}</div>
 ${m.status?'<div class="row wrap tools">'+select('status',statuses,m.status,tr('Статус'))+btn('organize:'+id,tr('Коллекции'),'library')+'</div>':''}
 ${m.lists?.length?'<p>'+m.lists.map(esc).join(' · ')+'</p>':''}${b.length?'<p>'+b.join(', ')+'</p>':''}</div></div>
 ${tv?episodes(m):''}
 ${m.notes?section(tr('Мои заметки'),'<p class="pre">'+esc(m.notes)+'</p>'):''}
 ${list.length?section(tr('История и рецензии'),list.map(entry).join('')):''}
 ${related.length?section(tr('Похожие истории'),grid(related,'related')):''}
 ${m.status?btn('remove:'+id,tr('Убрать из медиатеки'),'trash','danger'):''}`,'wide')
 if(!m.detailed&&!loadingDetails.has(m)&&(connected&&tmId(m)||/^tv\d+$/.test(m.id)||m.type==='tv'&&/^tt\d+$/.test(m.imdb))){
    const owner=db,rev=onlineRevision
    loadingDetails.add(m)
    loadDetails({...m}).then(full=>{
        const updated=item(id)
        if(restoring||owner!==db||rev!==onlineRevision||!updated||updated.detailed||updated!==m&&!updated.status)return
        const m2=updated
        Object.assign(m2,{detailed:true,imdb:full.imdb||m2.imdb,lang:full.lang||m2.lang,sourceLabel:full.sourceLabel||m2.sourceLabel,plot:full.plot||m2.plot,audience:full.audience||m2.audience,poster:m2.status&&m2.poster?m2.poster:full.poster,min:m2.min&&m2.status?m2.min:full.min||m2.min,directors:full.directors,actors:full.actors,genres:full.genres,seasons:m2.seasons.length?m2.seasons:full.seasons})
        if(m2.status){if(m2.status==='seen'&&!progress(m2))keys(m2).forEach(key=>setEpisode(m2,key,db.logs.find(l=>l.mid===id)?.date||''));save()}
        if(dialog.open&&dialog.querySelector('.details')&&editing===id) details(id,false)
    }).catch(()=>{
        if(owner===db&&dialog.open&&editing===id&&dialog.querySelector('.details'))toast(tr('Детали недоступны. Карточку можно заполнить вручную.'))
    }).finally(()=>loadingDetails.delete(m))
 }
}
function episodes(m){
 if(!total(m))return section(tr('Эпизоды'),btn('edit:'+m.id,tr('Указать серии по сезонам'),'edit'))
 const k=nextEp(m)
 let ep=keys(m).filter(x=>+x.split('.')[0]===season)
 const buttons=ep.map(x=>{
    const v=m.eps?.[x]
    return btn('episode:'+m.id+':'+x,`<b>${x.split('.')[1]}</b>${v?.text?ico('edit',12):''}<span>${v?.rating?'★ '+v.rating:v?'✓':'—'}</span>`,'','ep '+(v?'done ':'')+(v?.rating>=8?'high':v?.rating&&v.rating<5?'low':''),code(x))
 }).join('')
 return section(tr('Эпизоды'),`<div class="between"><small>${progress(m)} ${tr('из')} ${total(m)} ${tr('просмотрено')}</small><small>${m.min&&k?tr('Осталось ≈ ')+time((total(m)-progress(m))*m.min):''}</small></div>${progressBar(progress(m),total(m))}<div class="row wrap tools">
 ${select('season',Object.fromEntries(m.seasons.map((n,i)=>[i+1,tr('Сезон ')+(i+1)])),season)}
 ${btn('seasonDone:'+m.id,tr('Отметить сезон'),'check')+btn('seasonRate:'+m.id,tr('Оценить сезон'),'star')}</div><div class="episodes">${buttons}</div>`,
 k?btn('next:'+m.id,tr('Следующая · ')+code(k),'check','primary'):'<small>'+tr('Все серии просмотрены')+'</small>')
}
const episodeText=l=>field(tr('Заметка о серии · необязательно'),area('episodeText',l?.text,tr('Что запомнилось в этой серии?'),4))
function episodeEditor(id,k){
 editing=id;episodeKey=k
 const m=item(id),v=m.eps?.[k]
 popup(code(k)+' · '+esc(displayTitle(m)),dateField(v?.date)+field(tr('Оценка серии'),scorePicker(v?.rating))+
 '<small>'+tr('Повторный клик по оценке снимает её.')+'</small>'+episodeText(v),'small',
 (v?btn('unwatch',tr('Снять отметку'),'trash','danger'):btn('until',tr('По эту серию'),'list'))+btn('epDone',tr('Сохранить'),'check','primary'))
}
function rate(id,logId='',sn=0){
 editing=id;editingLog=logId
 let m=item(id),l=db.logs.find(l=>l.id===logId)
 editSeason=l?.season||sn
 const criteria=[tr('Сюжет'),tr('Актёрская игра'),tr('Визуал'),tr('Музыка'),tr('Персонажи'),tr('Концовка')]
 popup(l?tr('Изменить запись'):editSeason?tr('Оценка сезона ')+sn:m.type==='tv'?tr('Просмотр всего сериала'):tr('Новый просмотр'),
 `<div class="row intro">${poster(m,'mini')}<div><h2>${esc(displayTitle(m))}</h2><p>${esc(meta(m))}</p></div></div>
 ${m.type==='tv'&&!editSeason&&!l?'<p>'+(total(m)>0&&!nextEp(m)&&db.logs.some(x=>x.mid===m.id&&!x.archived&&!x.season)?tr('Повторный просмотр всех серий. Предыдущие отметки останутся в дневнике.'):tr('Отметим оставшиеся серии выбранной датой. Даты уже просмотренных серий сохранятся.'))+'</p>':''}
 ${field(tr('Моя оценка · нажми ещё раз, чтобы снять'),scorePicker(l?.rating||0))}
 <div class="two">${dateField(l?.date)}<label class="inline"><input id="fav" type="checkbox" ${m.fav?'checked':''}> ${tr('В избранном')}</label></div>
 ${field(tr('Рецензия'),area('review',l?.text,tr('Что запомнилось?'),4))}
 <details><summary>${tr('Оценить по критериям')}</summary><div class="two">${criteria.map((c,i)=>field(c,select('c'+i,Object.fromEntries(['—',1,2,3,4,5,6,7,8,9,10].map((x,i)=>['r'+i,x])),'r'+(l?.criteria?.[i]||0)))).join('')}</div></details>
 `,'',
 (l?btn('deleteLog',tr('Удалить'),'trash','danger'):'')+btn('close',tr('Отмена'))+btn('record',tr('Сохранить'),'check','primary'))
}
function refreshRating(m){
 m.rating=db.logs.find(l=>l.mid===m.id&&!l.season&&!l.archived&&l.rating)?.rating||0
}
function record(){
 const date=readDate()
 let m=ensure(editing),l=db.logs.find(l=>l.id===editingLog)
 const patch={date,rating,text:$('#review').value.trim(),criteria:Array.from({length:6},(_,i)=>+$('#c'+i).value.slice(1)),season:editSeason}
 if(l) Object.assign(l,patch)
 else logView(m,date,rating,patch.text,patch)
 refreshRating(m);m.fav=$('#fav').checked
 if(!editSeason&&!l){
    if(m.type==='tv'&&total(m)>0&&!nextEp(m)&&db.logs.some(x=>x.mid===m.id&&!x.archived&&!x.season&&x!==db.logs[0]))restartSeries(m)
    m.status='seen'
    if(m.type==='tv')for(const k of keys(m))if(!m.eps[k])setEpisode(m,k,date)
 }
 closePop();save(tr('Запись сохранена'));render()
}
function editor(id){
 const m=id?item(id):baseMovie('',kind==='tv'?'tv':'movie',search,'',0,0,[],'','')
 editing=id;draftCover=m.poster
 popup(id?tr('Изменить карточку'):tr('Новая карточка'),`<div class="editLayout">
 <div><div id="preview">${poster(m)}</div><label class="upload">${tr('Выбрать обложку')}<input hidden type="file" id="coverFile" accept="image/jpeg,image/png,image/webp"></label>${btn('clearCover',tr('Без обложки'),'','link')}</div>
 <div>${field(tr('Название'),inp('title',m.title,tr('Название'),'maxlength="150"'))}
 ${field(tr('Оригинальное название'),inp('orig',m.orig))}
 <div class="two">${field(tr('Тип'),select('type',{movie:tr('Фильм'),tv:tr('Сериал')},m.type))+field(tr('Год'),inp('release',m.year||'','','type="number" min="1870" max="2200"'))}</div>
 ${field(tr('Категория'),select('category',{plain:tr('Игровое и документальное'),anime:tr('Аниме'),cartoon:tr('Мультфильм')},(['anime','cartoon'].includes(category(m))?category(m):!id&&['anime','cartoon'].includes(kind)?kind:'plain')))}
 ${field(tr('Хронометраж фильма или серии, мин'),inp('length',m.min||'','','type="number" min="1" max="3000"'))}
 <div id="seasons" ${m.type==='tv'?'':'hidden'}>${field(tr('Число серий в каждом сезоне через запятую'),inp('counts',m.seasons.join(', '),'8, 10, 12'))}</div></div></div>
 <div class="two">${field(tr('Жанры через запятую'),inp('genres',m.genres.join(', ')))+field(tr('Режиссёр или автор'),inp('director',m.directors.join(', ')))}</div>
 ${field(tr('Актёры через запятую'),inp('actors',m.actors.join(', ')))+field(tr('Описание'),area('plot',m.plot))+field(tr('Личные заметки и цитаты'),area('notes',m.notes))}`,'',btn('close',tr('Отмена'))+btn('submitMovie',tr('Сохранить'),'check','primary'))
 if(id&&m.status)$('#type').disabled=true
}
let coverRevision=0
function clearCover(){
 coverRevision++
 draftCover=''
 $('#preview').replaceChildren()
 $('[data-a="submitMovie"]').disabled=false
}
async function resizeCover(file){
 const preview=$('#preview'),button=$('[data-a="submitMovie"]'),rev=++coverRevision
 button.disabled=true
 try{
 let img=await createImageBitmap(file),canvas=document.createElement('canvas')
 canvas.width=480;canvas.height=720
 const scale=Math.max(480/img.width,720/img.height),w=img.width*scale,h=img.height*scale
 canvas.getContext('2d').drawImage(img,(480-w)/2,(720-h)/2,w,h)
 img.close()
 if(!preview.isConnected||rev!==coverRevision)return
 const cover=await native('storeCover',canvas.toDataURL('image/jpeg',.88))
 if(!preview.isConnected||rev!==coverRevision)return
 draftCover=cover
 preview.innerHTML=poster({poster:draftCover,id:'custom',title:''})
 }finally{if(button.isConnected&&rev===coverRevision)button.disabled=false}
}
function submitMovie(){
 const title=$('#title').value.trim(),type=$('#type').value
 const seasons=type==='tv'?split($('#counts').value).map(Number):[]
 if(!title)return toast(tr('Укажи название'))
 if(!$('#release').checkValidity()||!$('#length').checkValidity())return toast(tr('Проверь год и длительность'))
 if(seasons.some(n=>!Number.isInteger(n)||n<1||n>2000)||sum(seasons)>20000)return toast(tr('Проверь количество серий'))
 const m=baseMovie(editing||uid(),type,title,$('#orig').value,$('#release').value,$('#length').value,split($('#genres').value),$('#plot').value,draftCover,split($('#director').value),split($('#actors').value),seasons)
 let prev=db.items[m.id]
 if(prev&&Object.keys(prev.eps).some(k=>!keys(m).includes(k)))return toast(tr('Сначала сними отметки с удаляемых серий'))
 db.items[m.id]={...(prev||personal(m)),...m,category:$('#category').value,notes:$('#notes').value,detailed:true}
 if(prev?.status==='seen'&&type==='tv'&&nextEp(db.items[m.id]))db.items[m.id].status='watching'
 cacheCover(m.id);save(tr('Карточка сохранена'));render();details(m.id)
}
function organize(id){
 let m=item(id);editing=id
 const lists=distinct(all().flatMap(m=>m.lists))
 popup(tr('Коллекции'),field(tr('Названия через запятую'),inp('lists',m.lists.join(', '),tr('На выходные, Любимые')))+`<div class="row wrap">${lists.map(x=>btn('listPick:'+encodeURIComponent(x),esc(x),'plus')).join('')}</div>`,'small',btn('saveLists',tr('Готово'),'check','primary'))
}
