(() => {
  'use strict';
  const D = window.CityGameData, app = document.getElementById('app');
  const KEY = 'city-game-v1', ids = Object.keys(D.games), metrics = ['Забота','Связность','Доступность','Комфорт'];
  const labels = {true:'Правда',nuance:'Нужна оговорка',false:'Блеф'};
  let store = {version:1,sessions:{},passport:{}}, storageOK = true, pendingReset;
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved?.version === 1 && saved.sessions && saved.passport) store = saved; } catch (_) { storageOK = false; }
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffle = a => { const result=[...a]; for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];} return result; };
  const route = () => location.hash.slice(1) || 'home';
  const save = () => { try { localStorage.setItem(KEY,JSON.stringify(store)); } catch (_) { storageOK = false; } };
  const btn = (action,text,value='',extra='') => `<button type="button" class="button" data-action="${action}" data-value="${esc(value)}" ${extra}>${text}</button>`;
  const tag = city => `<span class="city-tag city-${city}">${D.cities[city].icon} ${D.cities[city].name}</span>`;
  const source = key => { const r = D.refs[key]; return `<a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer">${esc(r[0])} ↗</a>`; };
  const feedback = (title,text,key,partial=false) => `<section class="feedback ${partial?'partial':''}" tabindex="-1"><h3>${title}</h3><p>${esc(text)}</p>${key?`<div class="source-links">${source(key)}</div>`:''}</section>`;
  function fresh(id) {
    if (id === 'mystery') return {order:shuffle(Object.keys(D.cities)).map(c=>shuffle(D.mysteries.filter(q=>q.city===c))[0].id),round:0,clues:1,answers:[]};
    if (id === 'day') return {persona:null,round:0,answers:[]};
    if (id === 'builder') return {placed:[],selected:null};
    if (id === 'suitcase') return {mission:null,picked:[],stage:'pack',answer:null};
    return {mode:null,order:shuffle(Object.keys(D.cities).flatMap(c=>shuffle(D.bluffs.filter(q=>q.city===c)).slice(0,2).map(q=>q.id))),round:0,answers:[]};
  }
  function award(id,score,max) {
    const old = store.passport[id];
    store.passport[id] = {best:Math.max(old?.best || 0,score),max,plays:(old?.plays || 0)+1};
    store.sessions[id].done = true; save();
  }
  function progress(n,total,score) { return `<div class="round-meta"><span>Шаг ${Math.min(n+1,total)} / ${total}</span><strong>${score}</strong></div><progress value="${n}" max="${total}" aria-label="Прогресс партии"></progress>`; }
  function home() {
    return `<section class="hero"><div><p class="eyebrow">Четыре города · пять способов понять</p><h1>Город<br>начинается <em>с&nbsp;игры.</em></h1><p class="lead">Вы уже слушали о стратегиях. Теперь — попробуйте их в деле: раскройте город, проживите чужой день и соберите свой квартал.</p><div class="pills">${Object.values(D.cities).map(c=>`<span class="pill">${c.name}</span>`).join('')}</div><a class="button" href="#mystery">Начать с загадки →</a><p class="hero-note">Без таймера, регистрации и страха ошибиться.</p></div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 460 350" xmlns="http://www.w3.org/2000/svg"><circle cx="245" cy="170" r="150" fill="#268d7d"/><path d="M25 285H435M70 235H395" stroke="#85bfb0" stroke-width="14" stroke-linecap="round"/><path d="M130 290V130h65v160M220 290V75h70v215M320 290V160h68v130" fill="#e3f1dc"/>
    <path d="M110 135l52-45 53 45M200 80l55-45 55 45M300 165l54-45 54 45" fill="#f5dc80"/>
    <path d="M145 160h30m-30 35h30m60-80h40m-40 40h40m-40 40h40m60-5h30m-30 35h30" stroke="#0d7a6d" stroke-width="12"/><rect x="155" y="244" width="166" height="40" rx="18" fill="#f8dfce"/><circle cx="187" cy="285" r="12" fill="#203c38"/><circle cx="287" cy="285" r="12" fill="#203c38"/><path d="M185 257h25m15 0h25m15 0h25" stroke="#0d7a6d" stroke-width="12"/><circle cx="75" cy="201" r="30" fill="#b8d5a5"/><path d="M75 220v50" stroke="#e3f1dc" stroke-width="9"/><circle cx="370" cy="74" r="30" fill="#f5dc80"/><path d="M42 315q170-35 370 0" fill="none" stroke="#5ca994" stroke-width="4" stroke-dasharray="8 10"/></svg></div></section><div class="section-heading" id="games"><h2>Выберите приключение</h2><p>Короткая партия — одна новая мысль. Можно играть в любом порядке, одному или вместе.</p></div><div class="game-grid">${ids.map((id,i)=>{ const g=D.games[id],s=store.sessions[id]; return `<article class="game-card tone-${g.tone}"><div class="game-card-top"><span class="game-icon" aria-hidden="true">${g.icon}</span><span class="card-number">0${i+1} / ${g.type}</span></div><h3>${g.title}</h3><p>${g.description}</p>${store.passport[id]?'<span class="completion-stamp">✓ Печать получена</span>':''}<div class="game-card-bottom"><span>${g.time}</span><a href="#${id}">${s&&!s.done?'Продолжить':s?.done?'Сыграть ещё':'Играть'} →</a></div></article>`;}).join('')}</div><section class="passport"><div class="passport-head"><div><h3>Ваш городской паспорт</h3><p>Закончите каждую игру, чтобы собрать пять печатей. Ошибки не мешают путешествию.</p></div><button type="button" class="text-button" data-action="reset-all">Сбросить прогресс</button></div><div class="stamps">${ids.map(id=>`<span class="stamp ${store.passport[id]?'earned':''}">${store.passport[id]?'✓':'○'} ${D.games[id].stamp}${store.passport[id]?` · рекорд ${store.passport[id].best}/${store.passport[id].max}`:''}</span>`).join('')}</div><p class="storage-note">${storageOK?'Прогресс хранится только в этом браузере.':'Хранилище браузера недоступно: прогресс сохранится только до закрытия страницы.'}</p></section>`;
  }
  function result(id,score,max,lesson,extra='') {
    return `<section class="result"><span class="result-icon" aria-hidden="true">${D.games[id].icon}</span><p class="eyebrow">Печать в паспорте · ${D.games[id].stamp}</p><h2>${score>=max*.75?'Отличная городская интуиция!':'Ещё один город стал понятнее.'}</h2><div class="result-number">${score} <small>/ ${max}</small></div><p>Это игровые баллы, не оценка ваших знаний и не рейтинг городов.</p><div class="result-lesson">${lesson}</div>${extra}<div class="actions">${btn('restart','Новая партия',id)}<a class="button secondary" href="#home">Выбрать другую игру</a></div></section>`;
  }
  function review(items) { return `<ul class="review-list">${items.map(q=>`<li><strong>${esc(q.text)}</strong><p>${esc(q.why)}</p>${source(q.source)}</li>`).join('')}</ul>`; }
  function mystery(s) {
    const score=s.answers.reduce((n,a)=>n+a.points,0);
    if(s.done) return result('mystery',score,12,'Подсказки помогают узнать сочетание приоритетов, а не «уникальное свойство» города. Похожие инструменты встречаются в разных местах.',review(s.order.map(id=>{const q=D.mysteries.find(q=>q.id===id);return {...q,text:D.cities[q.city].name};})));
    const q=D.mysteries.find(q=>q.id===s.order[s.round]),a=s.answers[s.round];
    return `${progress(s.round,4,`${score} баллов`)}<h2 class="question-title">Какой город спрятался за стратегией?</h2><p class="small-note">Угадаете с первой подсказки — 3 балла, со второй — 2, с третьей — 1. За ошибку — объяснение и следующая загадка.</p><div class="clue-stack">${q.clues.map((c,i)=>`<div class="clue ${i>=s.clues?'locked':''}"><b>0${i+1}</b><span>${i<s.clues?esc(c):'Подсказка пока закрыта'}</span></div>`).join('')}</div>${!a&&s.clues<3?`<div class="hint-row">${btn('clue','Ещё подсказка')}<small>Цена подсказки — один возможный балл.</small></div>`:''}<div class="city-choices">${Object.entries(D.cities).map(([id,c])=>`<button type="button" class="choice ${a?(id===q.city?'correct':id===a.city?'wrong':''):''}" data-action="guess" data-value="${id}" ${a?'disabled':''}><span class="choice-icon">${c.icon}</span>${c.name}</button>`).join('')}</div>${a?feedback(a.points?`Раскрыт: ${D.cities[q.city].name}! +${a.points}`:`Это ${D.cities[q.city].name}`,q.why,q.source,!a.points)+`<div class="actions">${btn('next',s.round===3?'Получить печать':'Следующая загадка →')}</div>`:''}`;
  }
  function day(s) {
    if(!s.persona) return `<h2 class="question-title">Чей день проживём?</h2><p class="small-note">Персонажи и ситуации вымышлены. Четыре остановки путешествия показывают идеи из материалов, а не реальные персональные маршруты.</p><div class="persona-grid">${Object.entries(D.personas).map(([id,p])=>`<button class="choice persona" type="button" data-action="persona" data-value="${id}"><span class="avatar" aria-hidden="true">${p.icon}</span><strong>${p.name}</strong><small>${p.text}</small></button>`).join('')}</div>`;
    const scenes=D.days[s.persona],p=D.personas[s.persona],score=s.answers.reduce((n,a)=>n+a.points,0);
    if(s.done) return result('day',score,8,'За любой стратегией — чей-то обычный день. Работает не самый крупный объект, а решение конкретного затруднения человека.',review(scenes.map(q=>({...q,text:q.title,why:q.options.find(o=>o.points===2).why}))));
    const original=scenes[s.round],q={...original,options:(s.optionOrder?.[s.round] || original.options.map(o=>o.id)).map(id=>original.options.find(o=>o.id===id))},a=s.answers[s.round];
    return `${progress(s.round,4,`${score} баллов заботы`)}<div class="journey">${scenes.map((q,i)=>`<span class="${i===s.round?'current':i<s.round?'done':''}">${D.cities[q.city].name}</span>`).join('')}</div>${tag(q.city)}<h2 class="question-title">${q.title}</h2><div class="scene"><span class="avatar" aria-hidden="true">${p.icon}</span><p>${q.text}</p></div><div class="choice-grid day-options">${q.options.map(o=>`<button class="choice ${a&&a.id===o.id?'selected':''}" type="button" data-action="day-choice" data-value="${o.id}" ${a?'disabled':''}>${o.label}</button>`).join('')}</div>${a?feedback(a.points===2?'День стал немного удобнее':a.points===1?'Полезный шаг, но не вся цепочка':'Герою пока нужна другая помощь',a.why,q.source,a.points<2)+`<div class="actions">${btn('next',s.round===3?'Завершить путешествие':'В следующий город →')}</div>`:''}`;
  }
  function calculate(s) {
    const values=[0,0,0,0],active=[];
    s.placed.forEach(item=>{const p=D.practices.find(p=>p.id===item.id);p.effect.forEach((v,i)=>values[i]+=v);if(p.best.includes(item.plot))values[p.bonus]++;});
    D.combos.forEach(c=>{if(c.pair.every(id=>s.placed.some(p=>p.id===id))){values[c.metric]+=c.bonus;active.push(c);}});
    return {values,active,score:values.reduce((n,v)=>n+Math.min(v,5),0),spent:s.placed.reduce((n,item)=>n+D.practices.find(p=>p.id===item.id).cost,0)};
  }
  function builder(s) {
    const {values,active,score,spent}=calculate(s),selected=D.practices.find(p=>p.id===s.selected);
    if(s.done) return window.CityQuarter.render(s,active)+result('builder',score,20,`<strong>Ваша модель квартала</strong><ul>${metrics.map((m,i)=>`<li>${m}: ${values[i]} из условной цели 5</li>`).join('')}</ul><p>Баланс важнее одного рекорда. Цель — набрать по 5 в каждой шкале; это авторская модель, а не прогноз реального эффекта.</p>${active.map(c=>`<p>✦ ${c.text}</p>`).join('')}`,review(s.placed.map(item=>{const p=D.practices.find(p=>p.id===item.id);return {...p,text:`${p.name} · ${D.plots.find(p=>p.id===item.plot).name}`,why:p.text};})));
    return `<h2 class="question-title">Четыре места. Восемь монет. Ваш ход.</h2><p class="small-note">Выберите карточку, затем участок. На участке можно разместить несколько разных решений. Подходящее место даёт +1 к профильной шкале; пары карточек открывают комбинации. Попробуйте набрать по 5 в каждой шкале.</p><div class="budget"><strong>Осталось ${8-spent} / 8</strong>${Array.from({length:8},(_,i)=>`<i aria-hidden="true" class="coin ${i<spent?'spent':''}"></i>`).join('')}</div>${selected?`<div class="selected-hint">${selected.icon} ${selected.name}: выберите место. Подходят: ${selected.best.map(id=>D.plots.find(p=>p.id===id).name).join(', ')}. ${btn('cancel-place','Отменить')}</div>`:''}<div class="builder-layout"><div class="builder-map"><div class="board"><div class="board-title"><strong>Квартал связей</strong><span>Условная учебная схема</span></div><div class="board-grid">${D.plots.map(p=>`<button class="plot ${selected?'ready':''}" type="button" data-action="place" data-value="${p.id}" ${!selected?'disabled':''}><span class="plot-icon" aria-hidden="true">${p.icon}</span><span class="plot-name">${p.name}</span>${s.placed.filter(i=>i.plot===p.id).map(item=>`<span class="built-item">${D.practices.find(p=>p.id===item.id).name}</span>`).join('')||'<small>Пока без решений</small>'}</button>`).join('')}</div><div class="board-street" aria-hidden="true"><span>🚶</span><span>🚌</span><span>🧑‍🦽</span><span>🚲</span></div></div><div class="builder-status"><div class="metrics">${metrics.map((m,i)=>`<div class="metric ${values[i]>=5?'done':''}"><div class="metric-head"><span>${m}</span><strong>${values[i]} / 5</strong></div><div class="metric-track"><i style="width:${Math.min(100,values[i]*20)}%"></i></div></div>`).join('')}</div></div><ul class="combo-list">${D.combos.map(c=>`<li>${active.includes(c)?'✦':'○'} ${c.text} (+${c.bonus})</li>`).join('')}</ul><div class="installed-list">${s.placed.map(item=>`<div><span>${D.practices.find(p=>p.id===item.id).name}</span><button class="text-button" data-action="remove" data-value="${item.id}" type="button">Убрать ↩</button></div>`).join('')}</div></div><div class="practice-list">${D.practices.map(p=>practice(p,s.placed.some(i=>i.id===p.id),s.selected===p.id,p.cost>8-spent,'select-practice')).join('')}</div></div>${s.notice?feedback(s.notice.title,s.notice.text,s.notice.source):''}<div class="actions">${btn('finish-builder','Оживить квартал →','',s.placed.length?'':'disabled')}</div><p class="small-note">Все стоимости, шкалы, бонусы и сочетания условны. Можно убрать карточку и вернуть монеты.</p>`;
  }
  function practice(p,installed,selected,disabled,action) { return `<button class="practice ${installed?'installed':''}" type="button" data-action="${action}" data-value="${p.id}" aria-pressed="${selected}" ${installed||disabled?'disabled':''}>${tag(p.city)}<strong>${p.icon} ${p.name}</strong><small>${p.text}</small><span class="practice-price">${installed?'✓ Размещено':action==='pack'?selected?'✓ В чемодане':'Взять с собой':`${p.cost} мон. · ${p.effect.map((v,i)=>v?`${metrics[i]} +${v}`:'').filter(Boolean).join(', ')}`}</span></button>`; }
  function suitcase(s) {
    if(!s.mission) return `<h2 class="question-title">Куда отправим чемодан?</h2><p class="small-note">Города и события вымышлены. Выберите задачу, возьмите две идеи и адаптируйте их к местным условиям.</p><div class="persona-grid">${D.missions.map(m=>`<button class="choice persona" type="button" data-action="mission" data-value="${m.id}"><span class="avatar" aria-hidden="true">${m.icon}</span><strong>${m.name}</strong><small>${m.context}</small></button>`).join('')}</div>`;
    const original=D.missions.find(m=>m.id===s.mission),m={...original,options:(s.optionOrder || original.options.map(o=>o.id)).map(id=>original.options.find(o=>o.id===id))},picked=s.picked.map(id=>D.practices.find(p=>p.id===id)),fit=s.picked.reduce((n,id)=>n+m.fit[id],0);
    if(s.done) return result('suitcase',fit+s.answer.points,6,`<strong>Переносим принцип, а не копию.</strong><p>${s.answer.why}</p><ul>${picked.map(p=>`<li>${p.name}: ${m.fit[p.id]===2?'хорошо отвечает задаче':m.fit[p.id]===1?'полезно, но не закрывает главную задачу':'не первый приоритет для этой миссии'}.</li>`).join('')}</ul>`,review(picked.map(p=>({...p,text:p.name,why:p.text}))));
    return `${progress(s.stage==='pack'?0:1,2,`${s.picked.length} / 2 идеи`)}<section class="mission"><h2>${m.icon} ${m.name}</h2><p>${m.context}</p><p><strong>Задача:</strong> ${m.goal}</p></section>${s.stage==='pack'?`<p class="suitcase-count">В чемодане ${s.picked.length} из 2 карточек. Нажмите повторно, чтобы убрать.</p><div class="practice-list">${D.practices.map(p=>practice(p,false,s.picked.includes(p.id),s.picked.length===2&&!s.picked.includes(p.id),'pack')).join('')}</div><div class="actions">${btn('depart','Отправиться →','',s.picked.length===2?'':'disabled')}</div>`:`<p class="small-note">Вы привезли: ${picked.map(p=>p.name).join(' + ')}. Соответствие задаче: ${fit} / 4 условных балла.</p><section class="event"><h3>✦ Неожиданное событие</h3><p>${m.event}</p></section><h2 class="question-title">Как измените план?</h2><div class="choice-grid day-options">${m.options.map(o=>`<button type="button" class="choice ${s.answer?.id===o.id?'selected':''}" data-action="adapt" data-value="${o.id}" ${s.answer?'disabled':''}>${o.label}</button>`).join('')}</div>${s.answer?feedback(s.answer.points===2?'Идея обрела местный смысл':'Что ещё стоит предусмотреть',s.answer.why,null,s.answer.points<2)+`<div class="actions">${btn('finish-suitcase','Распаковать результат →')}</div>`:''}`}`;
  }
  function bluff(s) {
    if(!s.mode) return `<h2 class="question-title">Кто раскрывает блеф?</h2><div class="choice-grid"><button class="choice" type="button" data-action="mode" data-value="solo">◉ Соло<span><small>Восемь карточек, без таймера.</small></span></button><button class="choice" type="button" data-action="mode" data-value="teams">✦ Две команды<span><small>Один экран, по четыре хода. Обсудите ответ и нажмите вместе.</small></span></button></div><div class="rule-key">«Правда» — утверждение корректно. «Нужна оговорка» — идея верна, но потеряны территория, срок или область подсчёта. «Блеф» — утверждение подменено или противоречит материалу.</div>`;
    const score=s.answers.filter(a=>a.correct).length,teamScores=[0,1].map(t=>s.answers.filter((a,i)=>i%2===t&&a.correct).length);
    if(s.done) return result('bluff',score,8,`${s.mode==='teams'?`<strong>${teamScores[0]===teamScores[1]?'Ничья!':`Победила команда ${teamScores[0]>teamScores[1]?'А':'Б'}!`}</strong><p>А: ${teamScores[0]} / 4 · Б: ${teamScores[1]} / 4. Баланс сложности случайный: это дружеская партия, не экзамен.</p>`:''}Число без территории, срока и способа подсчёта легко превращается в совсем другое обещание.`,review(s.order.map(id=>D.bluffs.find(q=>q.id===id))));
    const original=D.bluffs.find(q=>q.id===s.order[s.round]),q={...original,text:original.text.replace(/\.$/,'')},a=s.answers[s.round];
    return `${progress(s.round,8,`${score} раскрыто`)}${s.mode==='teams'?`<div class="team-bar">${teamScores.map((n,i)=>`<span class="team ${s.round%2===i?'active':''}">Команда ${i?'Б':'А'}: ${n}${s.round%2===i?' · ваш ход':''}</span>`).join('')}</div>`:''}${tag(q.city)}<h2 class="bluff-statement">«${q.text}»</h2><div class="choice-grid bluff-options">${Object.entries(labels).map(([id,label],i)=>`<button class="choice ${a?(id===q.answer?'correct':id===a.answer?'wrong':''):''}" type="button" data-action="bluff-answer" data-value="${id}" ${a?'disabled':''}><span class="choice-icon" aria-hidden="true">${['✓','≈','✕'][i]}</span>${label}</button>`).join('')}</div><p class="rule-key">Правда — корректно. Оговорка — упущено важное условие. Блеф — подмена смысла.</p>${a?feedback(`${a.correct?'Точно! +1':'Раскрываем: '+labels[q.answer]}`,q.why,q.source,!a.correct)+`<div class="actions">${btn('next',s.round===7?'Подвести итоги':'Следующая карточка →')}</div>`:''}`;
  }
  function sources() {
    return `<section class="source-page"><p class="eyebrow">Образование + развлечение</p><h1>За каждой игрой — городские идеи</h1><p>Игры для слушателей курса «Стратегии мировых городов». Они помогают применять материал, а не заменяют лекции и первоисточники.</p>${Object.entries(D.cities).map(([id,c])=>`<section class="source-card"><h2>${c.name}</h2><p>${c.lesson}</p><a href="${c.url}" target="_blank" rel="noopener noreferrer">Открыть материалы занятия ↗</a><ul>${Object.entries(D.refs).filter(([key])=>key[0]===id[0]).map(([,r])=>`<li><a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer">${esc(r[0])} ↗</a></li>`).join('')}</ul></section>`).join('')}<section class="source-card"><h2>Где факт, а где игра?</h2><p>Истории, персонажи, города экспедиции, стоимости, очки и эффекты конструктора — учебная модель. Она не прогнозирует результаты городской политики.</p><p>Использованы социальные материалы Токио, транспортный план Пекина, сингапурский LTMP 2040 (2019) и Transport Strategy Blueprint Гонконга (2026). Это разные по предмету и горизонту документы: одинаковые числа в них не обязательно сопоставимы. Цели не означают подтверждённого выполнения.</p><p>Особенности документа не объявляются исключительными свойствами города. Внешние сайты и документы требуют интернета; сами игры работают локально.</p></section><a class="button" href="#home">К играм →</a></section>`;
  }
  function render(focus=true) {
    const id=route();
    document.getElementById('header-passport').textContent=`${Object.keys(store.passport).length} / 5 пройдено`;
    if(ids.includes(id)) {
      if(!store.sessions[id]) {store.sessions[id]=fresh(id);save();}
      const g=D.games[id];
      app.innerHTML=`<div class="game-toolbar"><a href="#home">← Все игры · прогресс сохранён</a><span class="eyebrow">${g.type} · ${g.time}</span><button type="button" class="text-button" data-action="restart" data-value="${id}">Заново</button></div><article class="game-shell"><header class="game-head"><h1>${g.icon} ${g.title}</h1><p>${g.description}</p></header><div class="game-body">${({mystery,day,builder,suitcase,bluff})[id](store.sessions[id])}</div></article>`;
    } else app.innerHTML=id==='sources'?sources():home();
    document.title=`${D.games[id]?.title || (id==='sources'?'О материалах':'Город в игре')} · Город ближе`;
    if(focus) app.focus({preventScroll:true});
  }
  function reset(id) {
    pendingReset=id;
    document.getElementById('reset-description').textContent=id==='all'?'Все партии, рекорды и печати будут удалены только из этого браузера.':'Текущая партия начнётся заново. Печать и лучший результат останутся в паспорте.';
    document.getElementById('reset-dialog').showModal();
  }
  document.getElementById('reset-cancel').onclick=()=>document.getElementById('reset-dialog').close();
  document.getElementById('reset-confirm').onclick=()=>{if(pendingReset==='all')store={version:1,sessions:{},passport:{}};else store.sessions[pendingReset]=fresh(pendingReset);save();document.getElementById('reset-dialog').close();render();};
  app.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action,v=button.dataset.value,id=route(),s=store.sessions[id];
    if(action==='restart'){reset(v);return;}if(action==='reset-all'){reset('all');return;}
    if(id==='builder'&&s?.done&&action==='quarter-pause'){
      const paused=app.querySelector('.quarter-life').classList.toggle('is-paused');
      button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Продолжить':'Пауза';return;
    }
    if(id==='builder'&&s?.done&&action==='quarter-replay'){
      const stage=app.querySelector('.quarter-stage'),copy=stage.cloneNode(true);stage.replaceWith(copy);
      app.querySelector('.quarter-life').classList.remove('is-paused');
      const pause=app.querySelector('[data-action="quarter-pause"]');pause.setAttribute('aria-pressed','false');pause.textContent='Пауза';
      document.getElementById('announcement').textContent='Сценки квартала запущены заново.';return;
    }
    if(!s||s.done)return;
    let announce='';
    if(action==='clue'&&id==='mystery'&&!s.answers[s.round]&&s.clues<3)s.clues++;
    if(action==='guess'&&id==='mystery'&&!s.answers[s.round]){const q=D.mysteries.find(q=>q.id===s.order[s.round]);s.answers.push({city:v,points:v===q.city?4-s.clues:0});}
    if(action==='persona'&&id==='day'&&D.personas[v]){s.persona=v;s.optionOrder=D.days[v].map(q=>shuffle(q.options.map(o=>o.id)));}
    if(action==='day-choice'&&id==='day'&&!s.answers[s.round]){const o=D.days[s.persona][s.round].options.find(o=>o.id===Number(v));if(o)s.answers.push(o);}
    if(action==='next'&&s.answers?.[s.round]){s.round++;if(id==='mystery')s.clues=1;const total=id==='bluff'?8:4;if(s.round===total)award(id,id==='bluff'?s.answers.filter(a=>a.correct).length:s.answers.reduce((n,a)=>n+a.points,0),id==='mystery'?12:8);}
    if(id==='builder'){
      if(action==='select-practice'){const p=D.practices.find(p=>p.id===v);if(p&&p.cost<=8-calculate(s).spent&&!s.placed.some(i=>i.id===v))s.selected=v;}
      if(action==='cancel-place')s.selected=null;
      if(action==='place'&&s.selected&&D.plots.some(p=>p.id===v)){const p=D.practices.find(p=>p.id===s.selected);if(p.cost<=8-calculate(s).spent){s.placed.push({id:p.id,plot:v});s.selected=null;s.notice={title:p.best.includes(v)?'Хорошее место: +1 к профильной шкале':'Идея размещена',text:p.text+' '+(p.best.includes(v)?'В модели это подходящее место для практики.':'Здесь практика работает без бонуса места; можно попробовать другой участок.'),source:p.source};announce=s.notice.title;}}
      if(action==='remove'){s.placed=s.placed.filter(i=>i.id!==v);s.selected=null;s.notice=null;announce='Карточка убрана, монеты возвращены.';}
      if(action==='finish-builder'&&s.placed.length)award(id,calculate(s).score,20);
    }
    if(id==='suitcase'){
      if(action==='mission'&&D.missions.some(m=>m.id===v)){s.mission=v;s.optionOrder=shuffle(D.missions.find(m=>m.id===v).options.map(o=>o.id));}
      if(action==='pack'&&s.stage==='pack'){if(s.picked.includes(v))s.picked=s.picked.filter(i=>i!==v);else if(s.picked.length<2&&D.practices.some(p=>p.id===v))s.picked.push(v);announce=`В чемодане ${s.picked.length} из 2 идей.`;}
      if(action==='depart'&&s.picked.length===2)s.stage='event';
      if(action==='adapt'&&s.stage==='event'&&!s.answer)s.answer=D.missions.find(m=>m.id===s.mission).options.find(o=>o.id===Number(v));
      if(action==='finish-suitcase'&&s.answer){const m=D.missions.find(m=>m.id===s.mission);award(id,s.picked.reduce((n,p)=>n+m.fit[p],0)+s.answer.points,6);}
    }
    if(action==='mode'&&id==='bluff'&&['solo','teams'].includes(v))s.mode=v;
    if(action==='bluff-answer'&&id==='bluff'&&!s.answers[s.round]&&labels[v]){const q=D.bluffs.find(q=>q.id===s.order[s.round]);s.answers.push({answer:v,correct:q.answer===v});}
    save();render(false);
    const feedbackNode=app.querySelector('.feedback');
    if(['guess','day-choice','bluff-answer','adapt'].includes(action)&&feedbackNode)feedbackNode.focus();
    else if(action==='finish-builder'){const title=app.querySelector('#quarter-title');title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'auto'});}
    else if(['next','persona','mission','depart','mode','finish-suitcase'].includes(action)){app.focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});}
    else {const replacement=[...app.querySelectorAll('button[data-action]')].find(b=>b.dataset.action===action&&b.dataset.value===v&&!b.disabled);if(replacement)replacement.focus({preventScroll:true});else app.focus({preventScroll:true});}
    document.getElementById('announcement').textContent=announce;
  });
  window.addEventListener('hashchange',()=>{render();window.scrollTo({top:0,behavior:'auto'});});
  render(false);
})();
