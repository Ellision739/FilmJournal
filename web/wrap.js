'use strict'
let story=0,stories=[]
function storyPage(){
 const s=stories[story]
 const steps=stories.map((v,i)=>btn('story:'+i,'<span></span>','',i<=story?'visited':'',v.label)).join('')
 const heading=`<span class="reelBrand">${ico('film',17)} FilmJournal <b>/</b> ${s.y}</span><span class="reelSteps">${steps}</span>`
 const nav=`<div class="reelIndex"><b>${pad(story+1)}</b> / ${pad(stories.length)} <span>${s.label}</span></div>`+
 (story?btn('prevStory','','left','round',tr('Назад')):'')+
 btn('nextStory',story===stories.length-1?tr('Готово'):tr('Дальше'),story===stories.length-1?'check':'right','primary')
 popup(heading,`<div class="reelScene">${s.body}</div>`,'annual scene'+story,nav)
 dialog.scrollTop=0
}
function runStory(){
 const y=reviewYear();if(!y)return
 const en=lang==='en'
 const entries=events().filter(l=>l.date.startsWith(y+'-')&&allowed(item(l.mid)))
 if(!entries.length)return toast(en?'No entries for this year yet':'За этот год пока нет просмотров')
 const movies=entries.filter(l=>item(l.mid).type==='movie').length,episodes=entries.filter(l=>l.k).length
 const watched=distinct(entries.map(l=>l.mid)).map(item)
 const mins=sum(entries.map(l=>l.minutes))
 const days=distinct(entries.map(l=>l.date)).length
 const genres=counted(watched.flatMap(m=>distinct(m.genres))).slice(0,4)
 const months=Array.from({length:12},(_,i)=>entries.filter(e=>+e.date.slice(5,7)===i+1).length)
 const peak=Math.max(...months),peakIndex=months.indexOf(peak)
 const monthName=(i,fmt)=>dateText(y+'-'+pad(i+1)+'-01',{month:fmt})
 const ratings=entries.filter(e=>e.rating).sort((a,b)=>b.rating-a.rating)
 const best=[...new Map(ratings.slice().reverse().map(e=>[e.mid,e])).values()].sort((a,b)=>b.rating-a.rating||b.date.localeCompare(a.date)).slice(0,3)
 const highlights=best.length?best:watched.slice(0,3).map(m=>({mid:m.id}))
 const fan=distinct([...best.map(e=>e.mid),...watched.map(m=>m.id)]).slice(0,3)
 const fanHtml=`<div class="reelFan n${fan.length}">${fan.map(id=>poster(item(id))).join('')}</div>`
 const stat=(value,label)=>`<div><strong>${value}</strong><small>${label}</small></div>`
 const intro=`<div class="reelIntro"><div class="reelCopy"><div class="reelTag">${en?'YOUR YEAR IN FILM':'ТВОЙ ГОД В КИНО'}</div>
 <div class="reelYear">${y}</div><div class="reelTime">${mins?time(mins):watched.length} <small>${mins?(en?'of screen time':'за просмотром'):(en?'titles':'названий')}</small></div>
 <div class="reelFacts">${stat(movies,tr('Фильмы'))+stat(episodes,tr('Серии'))+stat(days,en?'Active days':'Дней с кино')}</div></div>${fanHtml}</div>`
 const rhythm=`<div class="reelRhythm"><div class="reelTag">${en?'BUSIEST MONTH':'САМЫЙ АКТИВНЫЙ МЕСЯЦ'}</div><h1>${monthName(peakIndex,'long')}<em> · ${peak}</em></h1>
 <p>${en?'Diary entries by month':'Записи в дневнике по месяцам'}</p><div class="reelChart">${months.map((n,i)=>`<div class="${n===peak?'peak':''}"><b>${n||''}</b><i style="height:${Math.max(1.5,73*n/peak)}%"></i><small>${monthName(i,'short')}</small></div>`).join('')}</div></div>`
 const genresHtml=genres.length?`<div class="reelIntro"><div class="reelCopy"><div class="reelTag">${en?'MOST WATCHED GENRES':'ЛЮБИМЫЕ ЖАНРЫ'}</div>
 <div class="reelGenres">${genres.map(([g,n],i)=>`<div><small>${pad(i+1)}</small><b>${esc(tr(g))}</b><span>${n}</span></div>`).join('')}</div>
 <p>${en?'Each title counts once per genre':'Каждое название учтено один раз в своём жанре'}</p></div>
 <div class="reelFan n1">${poster(watched.find(m=>m.genres.includes(genres[0][0])))}</div></div>`:''
 const top=`<div class="reelTop"><div class="reelTag">${best.length?(en?'YOUR HIGHEST RATINGS':'ТВОИ ВЫСШИЕ ОЦЕНКИ'):(en?'FROM YOUR DIARY':'ИЗ ТВОЕГО ДНЕВНИКА')}</div><div class="reelWinners">${highlights.map((l,i)=>{
    const m=item(l.mid)
    return `<div>${poster(m)}<b>${esc(displayTitle(m))}</b><small>${l.k?code(l.k):l.season?tr('Сезон ')+l.season:esc(meta(m))}</small>${l.rating?star(l.rating):''}</div>`
 }).join('')}</div></div>`
 stories=[{y,label:en?'In numbers':'В цифрах',body:intro},{y,label:en?'Viewing activity':'Ритм года',body:rhythm},
 ...(genresHtml?[{y,label:tr('Жанры'),body:genresHtml}]:[]),{y,label:en?'Highlights':'Главное за год',body:top}]
 story=0;storyPage()
}
