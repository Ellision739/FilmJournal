'use strict'
// id | title | original | year | runtime | genres | author | cast | premise | seasons | cover | mood
const seed=`
space|Интерстеллар|Interstellar|2014|169|Фантастика,Драма|Кристофер Нолан|Мэттью Макконахи,Энн Хэтэуэй,Джессика Честейн|Земля становится непригодной для жизни. Пилот Купер отправляется сквозь червоточину в поисках нового дома для человечества.|||Впечатлиться
dune|Дюна: Часть вторая|Dune: Part Two|2024|166|Фантастика,Приключения|Дени Вильнёв|Тимоти Шаламе,Зендея,Ребекка Фергюсон|Пол Атрейдес присоединяется к фременам. На пустынной планете ему предстоит сделать выбор между любовью и судьбой целой империи.|||Впечатлиться
dream|Начало|Inception|2010|148|Фантастика,Триллер|Кристофер Нолан|Леонардо ДиКаприо,Том Харди,Киллиан Мёрфи|Команда мастеров проникновения в сны получает необычный заказ. На этот раз им предстоит поселить в чужом сознании новую идею.|||Разгадать тайну
lala|Ла-Ла Ленд|La La Land|2016|128|Мюзикл,Мелодрама|Дэмьен Шазелл|Райан Гослинг,Эмма Стоун|Актриса и джазовый пианист влюбляются друг в друга в Лос-Анджелесе и пытаются сохранить отношения на пути к мечте.|||Романтика
hotel|Отель «Гранд Будапешт»|The Grand Budapest Hotel|2014|99|Комедия,Приключения|Уэс Андерсон|Рэйф Файнс,Тони Револори,Эдриан Броуди|Консьерж старинного отеля и его юный помощник оказываются втянуты в историю с похищением картины и борьбой за наследство.|||Посмеяться
blade|Бегущий по лезвию 2049|Blade Runner 2049|2017|164|Фантастика,Детектив|Дени Вильнёв|Райан Гослинг,Харрисон Форд,Ана де Армас|Офицер Кей находит следы тайны, способной изменить отношения между людьми и репликантами.|||Впечатлиться
island|Остров проклятых|Shutter Island|2010|138|Триллер,Детектив|Мартин Скорсезе|Леонардо ДиКаприо,Марк Руффало|Два судебных пристава прибывают на остров, где из закрытой лечебницы бесследно исчезла пациентка.|||Разгадать тайну
bad|Во все тяжкие|Breaking Bad|2008|47|Криминал,Драма|Винс Гиллиган|Брайан Крэнстон,Аарон Пол|Школьный учитель химии узнаёт о своём диагнозе и решается на рискованный шаг ради будущего семьи.|7,13,13,13,16||Понервничать
dark|Тьма|Dark|2017|55|Фантастика,Детектив|Баран бо Одар,Янтье Фризе|Луис Хофман,Лиза Викари|Исчезновение ребёнка в маленьком немецком городе обнажает причудливые связи между четырьмя семьями.|10,8,8||Разгадать тайну
strange|Очень странные дела|Stranger Things|2016|55|Фантастика,Ужасы|Братья Даффер|Вайнона Райдер,Милли Бобби Браун|В Хоукинсе пропадает мальчик. Поиски приводят его друзей к загадочной девочке со сверхъестественными способностями.|8,9,8,9,8||Понервничать
sherlock|Шерлок|Sherlock|2010|90|Детектив,Криминал|Стивен Моффат,Марк Гэтисс|Бенедикт Камбербэтч,Мартин Фримен|Доктор Ватсон снимает половину квартиры на Бейкер-стрит и становится напарником блестящего сыщика.|3,3,3,3||Разгадать тайну
queen|Ход королевы|The Queen's Gambit|2020|56|Драма|Скотт Фрэнк|Аня Тейлор-Джой,Томас Броди-Сангстер|Бет Хармон открывает для себя шахматы в приюте и начинает долгий путь к мировой вершине.|7||Вдохновиться
true|Настоящий детектив|True Detective|2014|58|Детектив,Драма|Ник Пиццолатто|Мэттью Макконахи,Вуди Харрельсон,Джоди Фостер|В каждом сезоне новые детективы пытаются разобраться в запутанном деле и собственном прошлом.|8,8,8,6||Разгадать тайну
matrix|Матрица|The Matrix|1999|136|Фантастика,Боевик|Лана Вачовски,Лилли Вачовски|Киану Ривз,Кэрри-Энн Мосс|Программист Нео находит ответ на вопрос о природе окружающего мира.|||Впечатлиться
whip|Одержимость|Whiplash|2014|106|Драма,Музыка|Дэмьен Шазелл|Майлз Теллер,Дж. К. Симмонс|Молодой барабанщик попадает в джазовый оркестр к требовательному дирижёру.|||Вдохновиться
truman|Шоу Трумана|The Truman Show|1998|103|Комедия,Драма|Питер Уир|Джим Керри,Эд Харрис|Житель идеального городка начинает замечать странные совпадения.|||Разгадать тайну
up|Вверх|Up|2009|96|Мультфильм,Приключения|Пит Доктер,Боб Питерсон|Эд Аснер|Карл отправляется к водопаду своей мечты вместе с домом на воздушных шарах.|||Семейный вечер
martian|Марсианин|The Martian|2015|144|Фантастика,Приключения|Ридли Скотт|Мэтт Деймон,Джессика Честейн|Ботаник в одиночку пытается выжить на Марсе, пока Земля готовит спасательную миссию.|||Вдохновиться
soul|Душа|Soul|2020|100|Мультфильм,Музыка|Пит Доктер|Джейми Фокс,Тина Фей|Учитель музыки встречает душу, которая никак не решится начать жизнь на Земле.|||Семейный вечер
prestige|Престиж|The Prestige|2006|130|Драма,Детектив|Кристофер Нолан|Кристиан Бэйл,Хью Джекман|Соперничество двух иллюзионистов превращается в опасную одержимость.|||Разгадать тайну
arrival|Прибытие|Arrival|2016|116|Фантастика,Драма|Дени Вильнёв|Эми Адамс,Джереми Реннер|Лингвисту предстоит расшифровать язык пришельцев.|||Разгадать тайну
green|Зелёная миля|The Green Mile|1999|189|Драма,Фэнтези|Фрэнк Дарабонт|Том Хэнкс,Майкл Кларк Дункан|В тюремном блоке появляется заключённый с необычным даром.|||Поплакать
fight|Бойцовский клуб|Fight Club|1999|139|Драма,Триллер|Дэвид Финчер|Эдвард Нортон,Брэд Питт|Случайная встреча в самолёте меняет жизнь офисного работника.|||Понервничать
parasite|Паразиты|Parasite 기생충|2019|132|Триллер,Драма|Пон Джун-хо|Сон Кан-хо,Чхве У-щик|Члены семьи Ким по очереди находят работу в богатом доме.|||Понервничать
spirited|Унесённые призраками|Spirited Away|2001|125|Аниме,Фэнтези|Хаяо Миядзаки|Руми Хиираги|Девочка Тихиро пытается вернуть родителей из мира духов.|||Семейный вечер
one|1+1|Intouchables|2011|112|Комедия,Драма|Оливье Накаш,Эрик Толедано|Франсуа Клюзе,Омар Си|Миллионер нанимает помощника, который совершенно не похож на других кандидатов.|||Посмеяться
home|Один дома|Home Alone|1990|103|Комедия,Семейный|Крис Коламбус|Маколей Калкин,Джо Пеши|В канун Рождества Кевин остаётся один в большом доме.|||Семейный вечер
brat|Брат|Брат|1997|96|Драма,Криминал|Алексей Балабанов|Сергей Бодров,Виктор Сухоруков|Данила приезжает в Петербург навестить старшего брата.|||Понервничать
ivan|Иван Васильевич меняет профессию|Иван Васильевич меняет профессию|1973|88|Комедия,Фантастика|Леонид Гайдай|Александр Демьяненко,Юрий Яковлев|Машина времени соединяет московскую квартиру с царскими палатами.|||Посмеяться
friends|Друзья|Friends|1994|22|Комедия,Мелодрама|Марта Кауффман,Дэвид Крейн|Дженнифер Энистон,Мэттью Перри|Шесть друзей пытаются разобраться со взрослой жизнью в Нью-Йорке.|24,24,25,24,24,25,24,24,24,18||Посмеяться
office|Офис|The Office US|2005|22|Комедия|Грег Дэниелс|Стив Карелл,Джон Красински|Будни сотрудников бумажной компании в Скрэнтоне.|6,22,25,19,28,26,26,24,25||Посмеяться
got|Игра престолов|Game of Thrones|2011|57|Фэнтези,Драма|Дэвид Бениофф,Д. Б. Уайсс|Эмилия Кларк,Кит Харингтон|Дома Вестероса соперничают за Железный трон.|10,10,10,10,10,10,7,6||Впечатлиться
chernobyl|Чернобыль|Chernobyl|2019|65|Драма,История|Крэйг Мейзин|Джаред Харрис,Стеллан Скарсгард|История людей, которые участвовали в ликвидации последствий аварии на ЧАЭС.|5||Понервничать
totoro|Мой сосед Тоторо|My Neighbor Totoro|1988|86|Аниме,Фэнтези|Хаяо Миядзаки|Норико Хидака|Две сестры переезжают в деревню и знакомятся с лесными духами.|||Семейный вечер
name|Твоё имя|Your Name|2016|106|Аниме,Мелодрама|Макото Синкай|Рюносукэ Камики|Двое подростков из разных городов однажды просыпаются в телах друг друга.|||Романтика
bebop|Ковбой Бибоп|Cowboy Bebop|1998|24|Аниме,Фантастика|Синъитиро Ватанабэ|Коити Ямадэра|Команда космического корабля охотится за головами по всей Солнечной системе.|26||Впечатлиться
wall|ВАЛЛ·И|WALL-E|2008|98|Мультфильм,Фантастика|Эндрю Стэнтон|Бен Бёрт|Робот-уборщик на покинутой Земле встречает гостью из космоса.|||Семейный вечер
falls|Гравити Фолз|Gravity Falls|2012|22|Мультфильм,Приключения|Алекс Хирш|Джейсон Риттер|Близнецы проводят лето в маленьком городке, полном необъяснимых тайн.|20,20||Разгадать тайну
saul|Лучше звоните Солу|Better Call Saul|2015|47|Драма,Криминал|Винс Гиллиган,Питер Гулд|Боб Оденкерк,Рэй Сихорн|Как Джимми Макгилл стал адвокатом Солом Гудманом.|10,10,10,10,10,13||Понервничать
`.trim().split('\n').map(line=>{
 const [id,title,orig,year,min,g,d,a,plot,s,p,mood]=line.split('|')
 return {id,title,orig,year:+year,min:+min,genres:g.split(','),directors:d.split(','),actors:a.split(','),plot,
    seasons:s?s.split(',').map(Number):[],type:s?'tv':'movie',poster:'',mood}
})
// Stable TMDB and IMDb identifiers, no bundled poster files.
const films={
 space:[157336,'0816692'],dune:[693134,'15239678'],dream:[27205,'1375666'],lala:[313369,'3783958'],hotel:[120467,'2278388'],blade:[335984,'1856101'],island:[11324,'1130884'],
 bad:[1396,'0903747'],dark:[70523,'5753856'],strange:[66732,'4574334'],sherlock:[19885,'1475582'],queen:[87739,'10048342'],true:[46648,'2356777'],
 matrix:[603,'0133093'],whip:[244786,'2582802'],truman:[37165,'0120382'],up:[14160,'1049413'],martian:[286217,'3659388'],soul:[508442,'2948372'],prestige:[1124,'0482571'],arrival:[329865,'2543164'],green:[497,'0120689'],fight:[550,'0137523'],parasite:[496243,'6751668'],spirited:[129,'0245429'],one:[77338,'1675434'],home:[771,'0099785'],brat:[20975,'0118767'],ivan:[20803,'0070233'],friends:[1668,'0108778'],office:[2316,'0386676'],got:[1399,'0944947'],chernobyl:[87108,'7366338'],saul:[60059,'3032476'],
 totoro:[8392,'0096283'],name:[372058,'5311514'],bebop:[30991,'0213338'],wall:[10681,'0910970'],falls:[40075,'1865718']
}
const metaImage=(id,banner=false)=>'https://images.metahub.space/'+(banner?'background/medium':'poster/medium')+'/tt'+films[id][1]+'/img'
for(const m of seed)m.poster=metaImage(m.id)
function category(m){
 if(['anime','cartoon','plain'].includes(m.category))return m.category==='plain'?m.type:m.category
 const animated=m.genres.some(v=>/мульт|анимаци|animation|animated|аниме|anime/i.test(v))
 if(!animated)return m.type
 return m.lang==='ja'||m.genres.some(v=>/аниме|anime/i.test(v))?'anime':'cartoon'
}
function matchesKind(m,k){return k==='all'||category(m)===k}
const bySeed=Object.fromEntries(seed.map(m=>[m.id,m]))
const typeLabels=labels({all:'Все',movie:'Фильмы',tv:'Сериалы',anime:'Аниме',cartoon:'Мультфильмы'})
const statuses=labels({want:'Хочу посмотреть',watching:'Смотрю',seen:'Просмотрено',pause:'На паузе',drop:'Брошено',again:'Пересматриваю',wait:'Ожидаю'})

const fetchJSON=async url=>JSON.parse(await native('get',url))
function baseMovie(id,type,title,orig,year,min,genres,plot,poster,directors=[],actors=[],seasons=[]){
 return {id,type,title,orig:orig||'',year:parseInt(year)||0,min:+min||0,genres,directors,actors,plot:plot||'',poster:poster||'',seasons}
}
function fromAnime(r){
 const min=Number(r.duration?.match(/(\d+)\s*hr/)?.[1]||0)*60+Number(r.duration?.match(/(\d+)\s*min/)?.[1]||0)
 const movie=r.type==='Movie',episodes=Number(r.episodes)
 const m=baseMovie('mal'+r.mal_id,movie?'movie':'tv',r.title_english||r.title,r.title_japanese||r.title,r.year||r.aired?.from,min,
   ['Аниме',...(r.genres||[]).map(g=>g.name)],r.synopsis,r.images?.jpg?.large_image_url||r.images?.jpg?.image_url,[],[],
   !movie&&episodes>0&&episodes<=2000?[episodes]:[])
 return {...m,audience:publicScore('MAL',r.score),category:'anime',sourceLabel:'MyAnimeList · Jikan'}
}
function fromWiki(p){
 const txt=(p.extract||'').replace(/\s+/g,' '),intro=txt.slice(0,320)
 if(!/фильм|сериал|ситком|кино[кф]|аниме/i.test(intro+' '+p.title)||/может означать/i.test(intro))return null
 const title=p.title.replace(/ \([^)]*\)$/,'')
 const year=(p.title.match(/(?:19|20)\d{2}/)||intro.match(/(?:19|20)\d{2}/))?.[0]
 const type=/сериал|ситком/i.test(p.title+' '+intro.slice(0,160))?'tv':'movie'
 const genres=['комедия','боевик','триллер','ужасы','детектив','фантастика','драма','мультфильм','аниме'].filter(g=>intro.toLowerCase().includes(g)).map(g=>g[0].toUpperCase()+g.slice(1))
 const m=baseMovie('wiki'+p.pageid,type,title,'',year,0,genres,txt.slice(0,480),p.thumbnail?.source)
 return {...m,source:'ru.wikipedia.org/?curid='+p.pageid,wikidata:p.pageprops?.wikibase_item}
}
async function wikiMetadata(list){
 const ids=list.map(m=>m.wikidata).filter(id=>/^Q\d+$/.test(id))
 if(!ids.length)return list
 const r=await fetchJSON('https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims&format=json&ids='+ids.join('%7C'))
 for(const m of list){
    const claims=r.entities?.[m.wikidata]?.claims
    const get=key=>claims?.[key]?.[0]?.mainsnak?.datavalue?.value
    const imdb=get('P345'),duration=get('P2047')
    if(/^tt\d+$/.test(imdb)){
        m.imdb=imdb
        m.poster='https://images.metahub.space/poster/medium/'+imdb+'/img'
    }
    const original=get('P1476')?.text
    if(original)m.orig=original
    const release=get('P577')?.time?.match(/^\+(\d{4})-/)
    if(release)m.year=+release[1]
    if(duration?.unit?.endsWith('/Q7727')&&+duration.amount>0)m.min=Math.round(+duration.amount)
 }
 return list
}
async function searchWeb(q,update=()=>{}){
 const term=encodeURIComponent(q)
 const wiki=async()=>{
    if(!/[а-яё]/i.test(q))return []
    const r=await fetchJSON('https://ru.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrnamespace=0&gsrlimit=10&gsrsearch='+term+'&prop=pageimages%7Cextracts%7Cpageprops&ppprop=wikibase_item&piprop=thumbnail&pithumbsize=400&pilicense=any&pilimit=10&exintro=1&explaintext=1&exlimit=10')
    const list=(r.query?.pages||[]).sort((a,b)=>a.index-b.index).map(fromWiki).filter(Boolean)
    try{return await wikiMetadata(list)}catch{return list}
 }
 const shows=async()=> (await fetchJSON('https://api.tvmaze.com/search/shows?q='+term)).map(({show:r})=>
    ({...baseMovie('tv'+r.id,'tv',r.name,r.name,r.premiered,r.averageRuntime||r.runtime,r.genres,(r.summary||'').replace(/<[^>]+>/g,''),r.image?.medium),imdb:r.externals?.imdb,audience:publicScore('TVmaze',r.rating?.average),lang:r.language==='Japanese'?'ja':''}))
 const movies=async()=> {
    const req=country=>fetchJSON('https://itunes.apple.com/search?entity=movie&limit=24&country='+country+'&term='+term)
    let data=await req(lang==='ru'&&/[а-яё]/i.test(q)?'ru':'us')
    if(!data.results.length&&/[а-яё]/i.test(q)) data=await req('us')
    return data.results.filter(r=>r.trackId&&r.trackName).map(r=>baseMovie('it'+r.trackId,'movie',r.trackName,'',r.releaseDate,Math.round(r.trackTimeMillis/60000),[r.primaryGenreName].filter(Boolean),r.longDescription,
        r.artworkUrl100?.replace('100x100bb','400x600bb'),[r.artistName].filter(Boolean)))
 }
 const anime=async()=> (await fetchJSON('https://api.jikan.moe/v4/anime?sfw=true&limit=12&q='+term)).data.filter(r=>r.title&&r.mal_id).map(fromAnime)
 const requests=[movies(),shows()]
 if(/[а-яё]/i.test(q))requests.push(wiki())
 if(kind==='anime'||kind==='all'&&!/[а-яё]/i.test(q))requests.push(anime())
 const seen=new Set(),results=[]
 const states=await Promise.allSettled(requests.map(async request=>{
    const batch=await request
    for(const m of batch){
        let key=norm(m.title)+m.type+m.year
        if(seen.has(key))continue
        seen.add(key);results.push(m)
    }
    if(batch.length)update(results)
 }))
 if(states.every(x=>x.status==='rejected'))throw Error(tr('Нет соединения'))
 return results
}
async function loadDetails(m){
 if(connected&&tmId(m)){
    m=await loadTmDetails(m)
    if(m.type!=='tv'||m.seasons.length||!m.imdb)return m
 }
 if(/^tv\d+$/.test(m.id)||m.type==='tv'&&/^tt\d+$/.test(m.imdb)){
    let tvId=m.id.startsWith('tv')?m.id.slice(2):(await fetchJSON('https://api.tvmaze.com/lookup/shows?imdb='+m.imdb)).id
    let list=await fetchJSON('https://api.tvmaze.com/shows/'+tvId+'/episodes')
    let counts=[]
    list.forEach(e=>{if(e.number>0)counts[e.season-1]=Math.max(counts[e.season-1]||0,e.number)})
    m.seasons=counts.filter(Boolean)
 }
 m.detailed=true
 return m
}
