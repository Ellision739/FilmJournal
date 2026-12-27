'use strict'
const current=()=>db.boards.find(b=>b.id===activeBoard)
const autoRow=(b,m)=>m.rating?Math.min(b.rows.length-1,[5,5,5,5,5,4,4,3,2,1,0][m.rating]):-1
const boardIds=b=>[...b.rows.flatMap(r=>r.ids),...b.pool]
function insert(b,id,index,before=''){
 if(id===before)return
 for(let list of [b.pool,...b.rows.map(r=>r.ids)]){const p=list.indexOf(id);if(p>=0)list.splice(p,1)}
 if(index===-2)return
 const target=b.rows[index]?.ids||b.pool
 target.splice(target.includes(before)?target.indexOf(before):target.length,0,id)
}
const inBoard=(b,m)=>matchesKind(m,b.kind)
const tileItem=(b,id)=>b.custom?.[id]||item(id)
function tiers(){
 const b=current()
 if(!b){
    let list=db.boards.filter(b=>kind==='all'||b.kind==='all'||kind===b.kind)
    return head(tr('Тир-листы'),tr('Свои подборки, свои правила'),btn('newBoard',tr('Новый тир-лист'),'plus','primary'))+
    (list.length?'<div class="boardList">'+list.map(b=>`<button class="panel boardCard" data-a="board:${b.id}"><div>${b.cover?poster({id:b.id,title:b.name,poster:b.cover},'boardCover'):boardIds(b).slice(0,5).map(k=>poster(tileItem(b,k))).join('')||ico('tiers',42)}</div><h2>${esc(b.name)}</h2><small>${typeLabels[b.kind]} · ${boardIds(b).length} ${tr('карточек')}</small></button>`).join('')+'</div>':
    empty(tr('Первый тир-лист'),tr('Расположи постеры вручную или распредели их по оценкам.'),btn('newBoard',tr('Создать'),'plus','primary'),'tiers'))
 }
 const strip=(ids,i)=>`<div class="drop" data-row="${i}">${ids.filter(id=>b.custom?.[id]||allowed(item(id))).map(id=>`<button class="tile" style="--aspect:${b.shape.replace(':','/')}" data-a="place:${id}:here" title="${esc(displayTitle(tileItem(b,id)))}" data-id="${id}" draggable="true">${poster(tileItem(b,id))}${b.labels?'<small>'+esc(displayTitle(tileItem(b,id)))+'</small>':''}</button>`).join('')}</div>`
 return btn('boards',tr('Все тир-листы'),'left','link')+head(esc(b.name),tr('Перетащи постер или нажми на него. PNG сохраняет все тиры целиком.'),
 btn('boardOptions',tr('Изменить'),'edit')+btn('exportBoard','PNG','down','primary'))+
 `<div class="board">${b.rows.map((r,i)=>`<div class="tier"><button class="tierName" data-a="row:${i}" style="background:${r.color}">${esc(r.name)}</button>${strip(r.ids,i)}<div>${btn('moveRow:'+i+':-1','','up','flat',tr('Выше'))+btn('moveRow:'+i+':1','','below','flat',tr('Ниже'))}</div></div>`).join('')}</div>
 <div class="between tools">${btn('row:new',tr('Добавить тир'),'plus')+btn('auto',tr('Распределить по оценкам'),'star')}</div>`+
 section(tr('Без тира'),strip(b.pool,-1),btn('addPool',tr('Выбрать карточки'),'plus','link'))
}
let draft,chosen
function boardSetup(existing=false){
 draft=existing?structuredClone(current()):board('',kind)
 chosen=new Set(boardIds(draft))
 popup(existing?tr('Изменить тир-лист'):tr('Новый тир-лист'),`<div class="boardSetup">
 <label class="coverChoice"><input type="file" id="boardImage" accept="image/png,image/jpeg,image/webp" hidden><div id="coverPreview"></div></label>
 <div>${field(tr('Как назвать тир-лист?'),inp('boardTitle',draft.name,'','maxlength="64"'))}
 <div class="row">${field(tr('Формат карточек'),select('ratio',{'2:3':'2:3','1:1':'1:1','16:9':'16:9'},draft.shape))}
 <label class="inline"><input type="checkbox" class="slider" id="showTitles" ${draft.labels?'checked':''}>${tr('Показывать названия')}</label></div></div></div>
 <div class="between"><h3>${tr('Из медиатеки')}</h3><div class="row">${select('boardType',typeLabels,draft.kind)}
 <label class="upload moreImages">${ico('plus')} ${tr('Свои изображения')}<input type="file" multiple hidden id="extraImages" accept="image/png,image/jpeg,image/webp"></label></div></div>
 <p>${tr('Выбери карточки или загрузи свои картинки. Они останутся в этом тир-листе.')}</p>
 <div class="row boardFind">${inp('poolSearch','',tr('Поиск по названию'))+select('poolGenre',{},'',tr('Жанр'))+btn('toggleAll',tr('Выбрать все'))}</div>
 <div id="boardRows"></div>`,'builder',
 `<span class="counter"></span>${existing?btn('delBoard','','trash','danger',tr('Удалить список')):''}${btn('close',tr('Отмена'))+btn('makeBoard',existing?tr('Сохранить'):tr('Создать'),'','primary')}`)
 renderBoardCover();updateGenres();renderPool()
}
function renderBoardCover(){
 $('#coverPreview').innerHTML=draft.cover?poster({poster:draft.cover,id:draft.id,title:''}):ico('plus',36)+tr('Обложка списка')
}
function updateGenres(){
 const genres=distinct(all().filter(m=>inBoard(draft,m)).flatMap(m=>m.genres)).sort((a,b)=>tr(a).localeCompare(tr(b),lang))
 $('#poolGenre').innerHTML=opt('',tr('Все жанры'),'')+genres.map(g=>opt(g,tr(g),'')).join('')
}
function poolEntries(){
 const genre=$('#poolGenre').value,q=norm($('#poolSearch').value)
 return [...Object.values(draft.custom),...all().filter(m=>inBoard(draft,m))]
    .filter(m=>(!genre||m.genres?.includes(genre))&&(!q||norm(displayTitle(m)).includes(q)||norm(m.orig).includes(q)))
    .sort((a,b)=>displayTitle(a).localeCompare(displayTitle(b),lang,{numeric:true}))
}
function renderPool(){
 const entries=poolEntries(),top=$('#boardRows').scrollTop
 $('#boardRows').innerHTML=entries.map(m=>`<label class="pickRow"><input type="checkbox" class="slider" data-pick="${m.id}" ${chosen.has(m.id)?'checked':''}>${poster(m,'tiny')}<span title="${esc(displayTitle(m))}">${esc(displayTitle(m))}</span></label>`).join('')||'<p>'+tr('Подходящих карточек нет. Добавь фильм в медиатеку или выбери свои изображения.')+'</p>'
 $('#boardRows').scrollTop=top
 syncPool(entries)
}
function syncPool(entries=poolEntries()){
 for(const box of $$('#boardRows [data-pick]'))box.checked=chosen.has(box.dataset.pick)
 $('.counter').innerHTML=`${tr('Найдено')} <b>${entries.length}</b><span>${tr('Выбрано')} <b>${chosen.size}</b></span>`
 $('[data-a="toggleAll"]').disabled=!entries.length
 $('[data-a="toggleAll"]').textContent=entries.length&&entries.every(m=>chosen.has(m.id))?tr('Снять выбор'):tr('Выбрать все')
}
async function boardImages(input){
 const original=draft
 const button=$('[data-a="makeBoard"]')
 button.disabled=true
 try{
    for(let file of input.files){
        let bitmap=await createImageBitmap(file),canvas=document.createElement('canvas')
        let ratio=Math.min(1,900/Math.max(bitmap.width,bitmap.height))
        canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
        canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
        const cover=await native('storeCover',canvas.toDataURL('image/webp',.91))
        if(original!==draft||!input.isConnected)return
        if(input.id==='boardImage'){draft.cover=cover;renderBoardCover()}
        else{
            const id=uid()
            draft.custom[id]={id,title:file.name.replace(/\.[^.]+$/,''),poster:cover}
            chosen.add(id);$('#poolSearch').value='';$('#poolGenre').value='';renderPool()
        }
    }
 }catch{toast(tr('Не удалось загрузить изображение'))}
 finally{button.disabled=false;input.value=''}
}
function applyBoard(){
 const name=$('#boardTitle').value.trim()
 if(!name)return toast(tr('Введи название'))
 draft.name=name;draft.shape=$('#ratio').value;draft.labels=$('#showTitles').checked
 for(const id of boardIds(draft))if(!chosen.has(id))insert(draft,id,-2)
 for(const id of chosen)if(!boardIds(draft).includes(id))draft.pool.push(id)
 for(const id of Object.keys(draft.custom))if(!chosen.has(id))delete draft.custom[id]
 const pos=db.boards.findIndex(x=>x.id===draft.id)
 if(pos<0)db.boards.push(draft);else db.boards[pos]=draft
 kind=draft.kind;activeBoard=draft.id;after(tr('Тир-лист сохранён'))
}
function place(id){
 editing=id
 const b=current(),m=tileItem(b,id)
 popup(esc(displayTitle(m)),`<div class="row wrap">${b.rows.map((r,i)=>`<button style="background:${r.color};color:#111" data-a="put:${b.id}:${i}">${r.ids.includes(id)?'✓ ':''}${esc(r.name)}</button>`).join('')}${btn('put:'+b.id+':-1',tr('Без тира'))+btn('put:'+b.id+':-2',tr('Убрать'),'trash')}</div>`,'small')
}
let drag=''
main.addEventListener('dragstart',e=>{
 let tile=e.target.closest('.tile')
 if(!tile)return
 drag=tile.dataset.id;e.dataTransfer.setData('text/plain',drag)
})
main.addEventListener('dragover',e=>{
 const drop=e.target.closest('.drop')
 if(!drag||!drop)return
 e.preventDefault();$$('.over').forEach(x=>x.classList.remove('over'));drop.classList.add('over')
})
main.addEventListener('dragend',()=>{drag='';$$('.over').forEach(x=>x.classList.remove('over'))})
main.addEventListener('drop',e=>{
 const drop=e.target.closest('.drop')
 if(!drag||!drop)return
 e.preventDefault()
 let tile=e.target.closest('.tile')
 if(tile&&e.clientX>tile.getBoundingClientRect().left+tile.offsetWidth/2)tile=tile.nextElementSibling
 insert(current(),drag,+drop.dataset.row,tile?.dataset.id)
 drag='';save();render()
})
async function drawBoard(b){
 const width=1400,unit=116,imgH=({'1:1':110,'16:9':62})[b.shape]||165,h=imgH+(b.labels?30:4)
 const height=100+sum(b.rows.map(r=>Math.max(1,Math.ceil(r.ids.length/10))*h+8))
 if(height>16000)throw Error(tr('Для одного PNG слишком много постеров'))
 let canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 let ctx=canvas.getContext('2d')
 ctx.fillStyle='#0a100f';ctx.fillRect(0,0,width,height)
 ctx.font='bold 34px Inter';ctx.fillStyle='white';ctx.fillText(b.name,22,59,1050)
 ctx.fillStyle='#62e7ab';ctx.font='bold 23px Inter';ctx.fillText('FilmJournal',1200,57)
 let y=92
 for(const r of b.rows){
    let rowH=Math.max(1,Math.ceil(r.ids.length/10))*h
    ctx.fillStyle=r.color;ctx.fillRect(10,y,194,rowH)
    ctx.fillStyle='#101615';ctx.textAlign='center';ctx.font='bold 34px Inter';ctx.fillText(r.name,107,y+rowH/2+12,170)
    for(let i=0;i<r.ids.length;i++){
        const m=tileItem(b,r.ids[i]),x=216+i%10*unit,ty=y+Math.floor(i/10)*h
        if(b.labels){ctx.fillStyle='#edfff4';ctx.font='bold 14px Inter';ctx.fillText(displayTitle(m),x+55,ty+imgH+19,106)}
        const img=new Image()
        try{
            if(!m.poster||checking&&!m.poster.startsWith('https://covers.local/'))throw Error()
            img.src=m.poster.startsWith('https://covers.local/')?await native('exportCover',m.poster):m.poster.startsWith('https:')?await native('image',m.poster):m.poster
            await img.decode()
            const scale=Math.max(110/img.width,imgH/img.height),w=110/scale,sh=imgH/scale
            ctx.drawImage(img,(img.width-w)/2,(img.height-sh)/2,w,sh,x,ty,110,imgH)
        }catch{
            ctx.fillStyle='#254238';ctx.fillRect(x,ty,110,imgH);ctx.fillStyle='white';ctx.font='bold 16px Inter'
            ctx.fillText(displayTitle(m),x+55,ty+imgH/2+6,100)
        }
    }
    y+=rowH+8
 }
 return canvas.toDataURL('image/png').split(',')[1]
}
function swipe(){
 let arr=suggestions().filter(o=>!o.m.status)
 if(!arr.length){closePop();return toast(tr('Все карточки просмотрены'))}
 let {m,reason}=arr[spin%arr.length]
 popup(tr('Быстрый выбор'),`<div class="swipe">${poster(m)}<h2>${esc(displayTitle(m))}</h2><small>${esc(reason)}</small><p>${esc(displayPlot(m))}</p></div>`,'small',
 btn('skip:'+m.id,tr('Скрыть'))+btn('pass',tr('Дальше'))+btn('want:'+m.id,tr('В планы'),'plus')+btn('rate:'+m.id,tr('Смотрел'),'check','primary'))
}
function duelView(){
 const {list,wins,i,j}=duel
 if(i>=list.length-1){
    const res=list.slice().sort((a,b)=>wins[b.id]-wins[a.id])
    return popup(tr('Результаты дуэлей'),res.map((m,n)=>`<div class="row entry"><b>${n+1}</b>${poster(m,'mini')}<strong>${esc(displayTitle(m))}</strong><small>${tr('Побед ·')} ${wins[m.id]}</small></div>`).join(''),'small')
 }
 popup(tr('Какой нравится больше?'),`<p>${tr('Пара')} ${1+sum(Object.values(wins))} ${tr('из')} ${list.length*(list.length-1)/2}</p><div class="two pool duel">${[list[i],list[j]].map(m=>`<button data-a="win:${m.id}">${poster(m)}${esc(displayTitle(m))}</button>`).join('')}</div>`)
}
