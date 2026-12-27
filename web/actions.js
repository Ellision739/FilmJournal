'use strict'
let logLimit=80
function runSearch(q){
 clearTimeout(timer)
 if($('#search'))$('#search').value=q
 if(page!=='catalog'){if(page==='settings')kind='all';page='catalog';filter={};$('#side nav button.active')?.classList.remove('active');$('[data-a="go:catalog"]').classList.add('active')}
 searchVersion++;searchNext=0;searchBusy=false;filter={};search=q;netStatus='';qRemote=''
 updateClear(q)
 if(!q.trim()&&!checking)discover()
 if(q.trim().length>=(connected?1:3)&&!checking){
    netStatus=tr('Ищем в сети…')
    const rev=onlineRevision,version=searchVersion
    timer=setTimeout(async()=>{
        try{
            const found=await findOnline(q.trim(),partial=>{
                if(page!=='catalog'||q!==search||rev!==onlineRevision||version!==searchVersion)return
                remote=Object.fromEntries(partial.map(mergeResult).map(m=>[m.id,m]));qRemote=q;renderPage()
            })
            if(page!=='catalog'||q!==search||rev!==onlineRevision||version!==searchVersion)return
            remote=Object.fromEntries(found.map(mergeResult).map(m=>[m.id,m]));qRemote=q;netStatus=netStatus.includes(tr('других'))?netStatus:connected&&found.some(m=>tmId(m))?'TMDB':tr('Поиск завершён')
        }catch(e){if(page!=='catalog'||q!==search||rev!==onlineRevision||version!==searchVersion)return;netStatus=e.message+tr(' · локальные результаты')}
        renderPage()
    },620)
 }
 renderPage();main.scrollTop=0
}
function after(msg,keep=false){
 save(msg);render()
 if(keep)details(editing,false)
 else closePop()
}
function markRange(m,rows,date){
 for(let key of rows) if(!m.eps[key])setEpisode(m,key,date)
 epStatus(m)
}
let rowIndex
async function action(a){
 const [op,id,k,t]=a.split(':')
 const m=item(id),b=current(),d=item(editing)
 const inside=dialog.open&&!!dialog.querySelector('.details')
 if(inside&&['episode','rate','seasonRate','edit','organize','seasonDone','myScore','remove'].includes(op))rememberCard()
 switch(op){
 case 'resume':discard.close();return
 case 'discard':discard.close();return backToCard()
 case 'undo':{
    const undo=undoLast;undoLast=null
    if(undo){$('#toast').replaceChildren();$('#toast').className='';undo()}
    return
 }
 case 'go':return goto(id)
 case 'focusSearch':if(!$('#search'))goto('catalog');$('#search').focus();$('#search').select();return
 case 'keyDialog':return connectDialog()
 case 'keySite':return native('keySite',id)
 case 'keyStep':return connectDialog(+id)
 case 'moreResults':return moreResults()
 case 'connectKino':return connectKino()
 case 'disconnectKino':return confirmBox(tr('Отключить TMDB?'),tr('Ключ будет удалён с компьютера. Медиатека сохранится.'),async()=>{await native('disconnect');changeConnection(false)},tr('Отключить'))
 case 'moreCatalog':return discover(true)
 case 'reloadKino':requested.clear();catalogStatus='';return discover(!!catalogNext,true)
 case 'intro':return setupGuide()
 case 'stat':return statDetails(id,decodeURIComponent(k))
 case 'contributors':contributors=id;return render()
 case 'series':kind='tv';return goto('catalog')
 case 'kind':
    kind=id;filter={};heroIndex=0;diaryDate='';activeBoard='';newCatalog();resetFeed();render(true)
    if(page==='catalog'){if(search)runSearch(search);else discover()}
    return
 case 'reset':filter={};if(page==='recs')resetFeed();return render(true)
 case 'moreFeed':return moreFeed()
 case 'retryFeed':feed.empty=0;return moreFeed()
 case 'hideRec':{
    if(db.hidden.includes(id))return
    db.hidden.push(id);render()
    const ticket=save();await ticket
    if(ticket===saving&&page==='recs'&&!dialog.open)offerUndo(tr('Больше не рекомендуем'),()=>{db.hidden=db.hidden.filter(x=>x!==id)})
    return
 }
 case 'howFeed':return popup(tr('Как устроены рекомендации'),'<p>'+tr('Сначала учитываем твои оценки и избранное. Если у сериала нет общей оценки, берём среднюю по сериям. Низкие оценки и брошенные сериалы снижают приоритет похожих историй.')+'</p><p>'+tr('Сравниваем жанры, актёров и режиссёров. Чередуем жанры и учитываем отзывы зрителей. Под постером видно, почему мы выбрали эту карточку.')+'</p><p>'+tr('Просмотренное и скрытое пропускаем. Нажми × на постере, чтобы убрать вариант. Сбросить скрытые карточки можно над подборкой.')+'</p><p>'+(connected?tr('TMDB подбирает похожие фильмы и сериалы по идентификаторам любимых названий. Твои оценки и тексты остаются на компьютере.'):tr('Без токена загружаем страницы IMDbAPI. Подключи TMDB для русских названий и дополнительных рекомендаций.'))+'</p>','small',btn('close',tr('Понятно'),'check','primary'))
 case 'shelfStatus':filter.status=id&&id===filter.status?'':id;return render(true)
 case 'pickPlan':return planPicker()
 case 'shufflePlan':return displayPick()
 case 'toggleList':db.prefs.list=!db.prefs.list;save();return render()
 case 'slide':heroIndex=+id;return render()
 case 'scroll':{const s=$('#'+id);s.scrollBy({left:s.clientWidth*.85*(+k),behavior:'smooth'});return}
 case 'clear':$('#search').value='';if(localPage())filterHere('');else runSearch('');return $('#search').focus()
 case 'onlineQuery':{const q=localQuery;goto('catalog');runSearch(q);return $('#search').focus()}
 case 'clearFilters':filter={};diaryDate='';diaryPeriod='';localQuery='';return render(true)
 case 'add':goto('catalog');return $('#search').focus()
 case 'close':return requestClose()
 case 'confirm':closePop();return onConfirm()
 case 'detail':return details(id)
 case 'custom':return editor('')
 case 'edit':return editor(id)
 case 'submitMovie':return submitMovie()
 case 'clearCover':return clearCover()
 case 'person':closePop();kind='all';goto('catalog');$('#search').value=decodeURIComponent(id);return runSearch(decodeURIComponent(id))
 case 'saveTo':
    if(m.status){
        if(!inside)return details(id)
        return details(id)
    }
    ensure(id);return after(tr('Добавлено в планы'),inside)
 case 'like':{let x=ensure(id);x.fav=!x.fav;return after(x.fav?tr('В избранном'):tr('Убрано из избранного'),inside)}
 case 'organize':return organize(id)
 case 'listPick':$('#lists').value=distinct([...split($('#lists').value),decodeURIComponent(id)]).join(', ');return
 case 'saveLists':d.lists=distinct(split($('#lists').value));return after(tr('Коллекции обновлены'),true)
 case 'remove':return confirmBox(tr('Убрать из медиатеки?'),esc(displayTitle(m))+tr(' и все связанные записи дневника, оценки и места в тир-листах будут удалены.'),()=>{removeTitle(id);after(tr('Удалено'))})
 case 'myScore':return rate(id,db.logs.find(l=>l.mid===id&&!l.archived&&!l.season&&l.rating)?.id||'')
 case 'rate':return rate(id,k)
 case 'seasonRate':return rate(id,'',season)
 case 'score':rating=rating===+id?0:+id;return $$('.score button').forEach((el,i)=>el.classList.toggle('lit',i===rating-1))
 case 'record':return record()
 case 'deleteLog':return confirmBox(tr('Удалить запись?'),tr('Это удалит выбранную запись и рецензию. Статус и отметки серий сохранятся.'),()=>{
    db.logs=db.logs.filter(l=>l.id!==editingLog);refreshRating(d);after(tr('Запись удалена'))
 })
 case 'next':{
    let key=nextEp(m);if(!key)return
    let undo=episodeUndo(id),x=ensure(id);markRange(x,[key],today())
    season=+(nextEp(x)||key).split('.')[0]
    return finishEpisode(id,inside,code(key)+tr(' просмотрена'),undo)
 }
 case 'seasonDone':{
    editing=id
    popup(tr('Сезон ')+season,'<p>'+tr('Заполним только непросмотренные серии.')+'</p>'+dateField(),'small',btn('markSeason',tr('Отметить сезон'),'check','primary'));return
 }
 case 'markSeason':{let date=readDate(),undo=episodeUndo(editing);markRange(ensure(editing),keys(d).filter(x=>+x.split('.')[0]===season),date);return finishEpisode(editing,true,tr('Сезон отмечен'),undo)}
 case 'archived':{
    const log=db.logs.find(l=>l.id===id)
    editingLog=id
    return popup(tr('Архив · ')+code(log.archived),dateField(log.date)+field(tr('Оценка серии'),scorePicker(log.rating))+episodeText(log),'small',btn('saveArchive',tr('Сохранить'),'check','primary'))
 }
 case 'saveArchive':{
    let l=db.logs.find(l=>l.id===editingLog)
    l.date=readDate();l.rating=rating;l.text=$('#episodeText').value.trim();return after(tr('Изменения сохранены'))
 }
 case 'episode':return episodeEditor(id,k)
 case 'until':case 'epDone':case 'unwatch':{
    let date=readDate(),undo=episodeUndo(editing),x=ensure(editing)
    if(op==='unwatch')delete x.eps[episodeKey]
    else{
        let list=keys(x)
        if(op==='until')markRange(x,list.slice(0,list.indexOf(episodeKey)),date)
        setEpisode(x,episodeKey,date,rating,$('#episodeText').value.trim())
    }
    epStatus(x);season=+episodeKey.split('.')[0];return finishEpisode(editing,true,tr('Прогресс сохранён'),undo)
 }
 case 'moreLogs':logLimit+=80;return render()
 case 'mode':logLimit=80;mode=id;diaryDate='';return render()
 case 'month':{let o=new Date(month+'-01T12:00:00');o.setMonth(o.getMonth()+Number(id));month=id==='0'?today().slice(0,7):iso(o).slice(0,7);diaryDate='';return render()}
 case 'day':diaryDate=id;logLimit=80;render();if(innerWidth<1340)main.querySelector('.logDay,.empty')?.scrollIntoView({block:'nearest'});return
 case 'random':{
    const options=suggestions();if(!options.length)return toast(tr('Нет подходящих вариантов'))
    const pick=options[Math.floor(Math.random()*options.length)].m
    popup(tr('Кинорулетка'),'<div class="spinning">'+ico('dice',64)+'</div>','small')
    await new Promise(r=>setTimeout(r,620))
    if($('.spinning'))details(pick.id);return
 }
 case 'swipe':spin=0;return swipe()
 case 'skip':db.hidden.push(id);save();render();return swipe()
 case 'unhide':db.hidden=[];save();resetFeed();return render()
 case 'pass':spin++;return swipe()
 case 'want':ensure(id);save(tr('Добавлено'));render();return swipe()
 case 'duel':{
    let list=all().filter(m=>allowed(m)&&(m.rating||m.status==='seen')).sort((a,b)=>b.rating-a.rating).slice(0,6)
    if(list.length<2)return toast(tr('Нужно хотя бы два просмотренных фильма или сериала'))
    duel={list,wins:Object.fromEntries(list.map(m=>[m.id,0])),i:0,j:1};return duelView()
 }
 case 'win':duel.wins[id]++;if(++duel.j===duel.list.length)duel.j=++duel.i+1;return duelView()
 case 'boards':activeBoard='';return render()
 case 'board':activeBoard=id;return render(true)
 case 'newBoard':return boardSetup()
 case 'boardOptions':case 'addPool':return boardSetup(true)
 case 'toggleAll':{
    const list=poolEntries(),remove=list.every(m=>chosen.has(m.id))
    for(const m of list)if(remove)chosen.delete(m.id);else chosen.add(m.id)
    return syncPool()
 }
 case 'makeBoard':return applyBoard()
 case 'delBoard':return confirmBox(tr('Удалить тир-лист?'),tr('Медиатека сохранится.'),()=>{db.boards=db.boards.filter(x=>x!==b);activeBoard='';after(tr('Тир-лист удалён'))})
 case 'row':{
    rowIndex=id==='new'?-1:+id
    const r=b.rows[rowIndex]
    return popup(tr('Редактор тира'),field(tr('Название'),inp('rName',r?.name||'','','maxlength="30"'))+field(tr('Цвет'),inp('rColor',r?.color||'#66d597','','type="color"')),'small',(r&&b.rows.length>1?btn('delRow',tr('Убрать тир'),'trash'):'')+btn('saveRow',tr('Готово'),'check','primary'))
 }
 case 'saveRow':{
    const patch={name:$('#rName').value.trim(),color:$('#rColor').value}
    if(!patch.name)return toast(tr('Укажи название'))
    if(rowIndex<0)b.rows.push({...patch,ids:[]});else Object.assign(b.rows[rowIndex],patch)
    return after(tr('Сохранено'))
 }
 case 'moveRow':{
    let i=+id,j=i+Number(k)
    if(!b.rows[j])return
    ;[b.rows[i],b.rows[j]]=[b.rows[j],b.rows[i]];return after()
 }
 case 'delRow':b.pool.push(...b.rows.splice(rowIndex,1)[0].ids);return after()
 case 'auto':return confirmBox(tr('Распределить по оценкам?'),tr('Ручной порядок будет заменён. Карточки без оценки попадут в нижний блок.'),()=>{boardIds(b).forEach(key=>insert(b,key,autoRow(b,tileItem(b,key))));after(tr('Готово'))},tr('Распределить'))
 case 'place':return place(id)
 case 'put':insert(db.boards.find(x=>x.id===id),editing,+k);return after(tr('Тир-лист обновлён'))
 case 'exportBoard':if(await native('png',await drawBoard(b)))toast(tr('PNG сохранён'));return
 case 'language':return setLanguage(id)
 case 'story':story=+id;return storyPage()
 case 'yearReview':return runStory()
 case 'nextStory':if(++story>=stories.length)return closePop();return storyPage()
 case 'prevStory':story=Math.max(0,story-1);return storyPage()
 case 'backup':if(await native('backup',await backupPayload()))toast(tr('Копия сохранена'));return
 case 'restore':{

    const json=await native('load');if(!json)return
    const data=upgrade(checkState(JSON.parse(json)));data.prefs.welcomed=true
    return confirmBox(tr('Восстановить копию?'),data.logs.length+tr(' записей и ')+Object.keys(data.items).length+tr(' карточек заменят текущие данные.'),async()=>{
        await restoreState(data)
        applyLanguage();kind='all';remote={};onlineRevision++;networkTitles.clear();requested.clear();newCatalog();resetFeed();goto('home');toast(tr('Данные восстановлены'))
    },tr('Восстановить'))
 }
 case 'html':if(await native('html',readingList()))toast(tr('Список сохранён'));return
 case 'import':{const s=await native('load','csv');if(s)importCsv(s);return}
 }
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]')
 if(!el)return
 try{await action(el.dataset.a)}catch(err){toast(err.message)}
})
document.addEventListener('keydown',e=>{
 if(restoring||discard.open||e.isComposing)return
 if(dialog.open&&e.ctrlKey&&e.key==='Enter'){
    const submit=dialog.querySelector('[data-a="record"],[data-a="epDone"],[data-a="saveArchive"],[data-a="submitMovie"],[data-a="saveLists"],[data-a="makeBoard"]')
    if(submit){e.preventDefault();submit.click()}
    return
 }
 if(dialog.open&&dialog.classList.contains('annual')&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();action(e.key==='ArrowRight'?'nextStory':'prevStory');return
 }
 if(e.ctrlKey&&e.code==='KeyK'&&!dialog.open){e.preventDefault();action('focusSearch')}
 if(['Enter',' '].includes(e.key)&&e.target.matches('article.card')){e.preventDefault();e.target.click()}
 if(e.key==='Escape'&&!dialog.open&&(search||localQuery))action('clear')
 if(e.key==='Enter'&&e.target.id==='search'&&!e.isComposing)main.querySelector('.card,.entry[data-a],.logArt')?.click()
})
document.addEventListener('input',e=>{
 let {id,value}=e.target
 if(id==='search')localPage()?filterHere(value):runSearch(value)
 if(id==='poolSearch')renderPool()
})
document.addEventListener('change',e=>{
 if(e.target.name==='size'&&e.target.checked&&Object.hasOwn(sizes,e.target.value)){
    db.prefs.size=e.target.value
    document.body.dataset.size=db.prefs.size
    save()
    return
 }
 let {id,value}=e.target
 if(id==='planTime')displayPick(true)
 if(id==='poolGenre')renderPool()
 if(e.target.dataset.pick){
    let key=e.target.dataset.pick
    if(e.target.checked)chosen.add(key);else chosen.delete(key)
    syncPool()
 }
 if(id==='boardImage'||id==='extraImages')boardImages(e.target)
 if(id==='boardType'){
    draft.kind=value
    updateGenres()
    for(const key of chosen)if(!draft.custom[key]&&!inBoard(draft,item(key)))chosen.delete(key)
    renderPool()
 }
 if(id.startsWith('f_')){filter[id.slice(2)]=value;if(page==='recs')resetFeed();renderPage();main.scrollTop=0}
 if(id==='diaryPeriod'){diaryPeriod=value;logLimit=80;render(true)}
 if(id==='year'){year=value;renderPage()}
 if(id==='type')$('#seasons').hidden=value!=='tv'
 if(id==='season'){season=+value;details(editing,false)}
 if(id==='coverFile'&&e.target.files[0])resizeCover(e.target.files[0]).catch(()=>toast(tr('Не удалось прочитать изображение')))
 if(id==='status'){
    let m=item(editing)
    if(value==='seen'&&m.status!=='seen'){e.target.value=m.status;rate(m.id)}
    else if(value==='again'&&m.type==='tv'&&progress(m)){
        e.target.value=m.status
        confirmBox(tr('Начать пересмотр?'),tr('Текущие отметки останутся в дневнике. Прогресс начнётся с первой серии.'),()=>{restartSeries(m);after(tr('Пересмотр начат'),true)},tr('Начать'))
    }
    else{m.status=value;after(tr('Статус изменён'),true)}
 }
})
function csvRows(s){
 let sep=s.split('\n')[0].includes(';')?';':',',rows=[],r=[],v='',q=false
 for(let i=0;i<s.length;i++){
    let c=s[i]
    if(c==='"'){if(q&&s[i+1]==='"'){v+=c;i++}else q=!q}
    else if(!q&&c===sep){r.push(v);v=''}
    else if(!q&&c==='\n'){r.push(v.trim());rows.push(r);r=[];v=''}
    else v+=c
 }
 if(r.length||v)rows.push([...r,v.trim()])
 return rows
}
function importCsv(text){
 const [header,...rows]=csvRows(text)
 if(!header)throw Error(tr('Пустой файл'))
 let cols=header.map(norm),add=[]
 const seen=new Set(all().map(m=>norm(m.title)+m.year+m.type))
 for(const row of rows){
    const val=(...names)=>row[cols.findIndex(x=>names.includes(x))]?.trim()||''
    let title=val('title','name','название'),y=parseInt(val('year','год'))||0
    if(!title)continue
    let base=seed.find(m=>(norm(m.title)===norm(title)||norm(m.orig)===norm(title))&&(!y||m.year===y))
    let type=base?.type||(['tv','сериал'].includes(val('type','тип'))?'tv':'movie')
    let key=norm(base?.title||title)+(base?.year||y)+type
    if(seen.has(key)||base&&db.items[base.id])continue
    let s=val('status','статус'),n=parseFloat(val('rating','оценка').replace(',','.'))||0
    let m=personal(base||baseMovie(uid(),type,title,val('original'),y,parseInt(val('minutes'))||0,split(val('genres')),'','',[],[],split(val('seasons')).map(Number)),Object.hasOwn(statuses,s)?s:n?'seen':'want')
    m.rating=Math.max(0,Math.min(10,Math.round(n)))
    checkState({...blank(),items:{[m.id]:m}});add.push(m);seen.add(key)
 }
 if(!add.length)return toast(tr('Нет новых записей. Нужен столбец Title, Name или Название.'))
 confirmBox(tr('Импорт из CSV'),tr('Будет добавлено ')+add.length+tr(' карточек. Существующие записи сохранятся. Шкала оценок от 1 до 10.'),()=>{
    for(const m of add){
        db.items[m.id]=m
        if(m.status==='seen'){logView(m,'',m.rating);keys(m).forEach(k=>setEpisode(m,k,''))}
    }
    after(tr('Импорт завершён'))
 },tr('Импортировать'))
}
async function boot(){
 const r=await native('open')
 checking=r.check;demo=r.demo;connected=!!r.connected;if(!checking)readScores()
 db=upgrade(r.state?checkState(JSON.parse(r.state)):demo?example():blank())
 if(r.state)db.prefs.welcomed=true
 applyLanguage()
 render()
 if(checking)await runChecks()
 else {await welcomeOnce();artRefresh()}
}
