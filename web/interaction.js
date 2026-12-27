'use strict'
// Keep the editor mounted while the user decides whether to discard a draft.
let initialForm='',originCard=null
const discard=$('#discard')
function formState(){
 if(!dialog.querySelector('#review,#episodeText,#title,#lists,#boardTitle,#rName,#date'))return ''
 const fields=[...dialog.querySelectorAll('input[id],select[id],textarea[id]')]
    .filter(x=>!['poolSearch','poolGenre'].includes(x.id)&&x.type!=='file')
    .map(x=>[x.id,x.type==='checkbox'?x.checked:x.value])
 if($('#title'))fields.push(draftCover,$('[data-a="submitMovie"]').disabled)
 if($('#boardTitle'))fields.push(draft.cover,[...chosen].sort())
 if(dialog.querySelector('.score'))fields.push(rating)
 return JSON.stringify(fields)
}
function dirtyForm(){return dialog.open&&!!initialForm&&formState()!==initialForm}
function rememberCard(){
 originCard={id:editing,scroll:dialog.scrollTop,season}
}
function backToCard(){
 const c=originCard
 originCard=null
 if(!c||!item(c.id))return closePop()
 season=c.season
 details(c.id,false)
 dialog.scrollTop=c.scroll
}
function requestClose(){
 if(!dirtyForm())return backToCard()
 discard.innerHTML=`<div class="dialogBody"><h2>${tr('Закрыть без сохранения?')}</h2><p>${tr('Изменения в этой форме будут потеряны.')}</p></div>
 <div class="actions">${btn('discard',tr('Не сохранять'),'','danger')+btn('resume',tr('Продолжить редактирование'),'edit','primary')}</div>`
 discard.showModal()
 discard.querySelector('.primary').focus()
}
dialog.addEventListener('cancel',e=>{e.preventDefault();requestClose()})

// Keep a short-lived inverse operation for the last quick edit.
let undoLast=null
function offerUndo(message,revert){
 const owner=db
 const apply=()=>{
    if(owner!==db)return
    revert()
    save(tr('Действие отменено'))
    render()
    if(dialog.open&&dialog.querySelector('.details')){
        if(item(editing))details(editing,false)
        else closePop()
    }
 }
 toast(message,apply)
}
function episodeUndo(id){
 const m=db.items[id],status=m?.status,eps=m?.eps&&structuredClone(m.eps)
 return ()=>{
    if(!m)delete db.items[id]
    else {m.eps=eps;m.status=status}
 }
}
function finishEpisode(id,keep,message,undo){
 render()
 if(keep)details(id,false)
 else closePop()
 const ticket=save()
 ticket.then(()=>{if(saving===ticket&&(!dialog.open||dialog.querySelector('.details')))offerUndo(message,undo)},()=>{})
 return ticket
}

let planBag=[]
function planPicker(){
 popup(tr('Случайный выбор из планов'),
    `<div class="planTools"><small>${tr('Время на фильм или серию')}</small>${select('planTime',{'':tr('Любая длительность'),m45:tr('До 45 мин'),m90:tr('До 90 мин'),m120:tr('До 2 часов'),m150:tr('До 2 ч 30 мин')},'',tr('Длительность'))}</div>
    <div id="pickPreview" aria-live="polite"></div>`,'planDialog')
 displayPick(true)
}
function displayPick(reset=false){
 const limit=Number($('#planTime').value.slice(1))
 const pool=libraryResults().filter(m=>m.status==='want'&&(!limit||m.min&&m.min<=limit))
 const box=$('#pickPreview')
 if(!pool.length){planBag=[];box.innerHTML=empty(tr('Нет подходящих вариантов'),tr('Увеличь время или выбери любую длительность.'));return}
 if(reset||!planBag.length){
    const previous=box.querySelector('[data-pick-id]')?.dataset.pickId
    planBag=pool.slice()
    for(let i=planBag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[planBag[i],planBag[j]]=[planBag[j],planBag[i]]
    }
    if(pool.length>1&&planBag.at(-1).id===previous)planBag.unshift(planBag.pop())
 }
 const m=planBag.pop()
 const metaText=[m.type==='tv'?tr('Сериал'):tr('Фильм'),m.year||'',m.min?time(m.min)+(m.type==='tv'?tr(' / серия'):''):''].filter(Boolean).join(' · ')
 box.innerHTML=`<div class="pickBody" data-pick-id="${m.id}">${poster(m)}<div>
 <small>${esc(metaText)}</small><h2>${esc(displayTitle(m))}</h2>
 <div class="pickGenres">${esc(m.genres.slice(0,3).map(tr).join(' · '))}</div>
 <p>${esc(displayPlot(m))}</p></div></div>
 <div class="planTools"><small>${tr('Подходит')} · ${pool.length}</small>
 <div class="row">${pool.length>1?btn('shufflePlan',tr('Другой вариант'),'dice'):''}${btn('detail:'+m.id,tr('Открыть карточку'),'right','primary')}</div></div>`
}
