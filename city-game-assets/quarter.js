/* Иллюстрация выбранных решений, не симуляция реальных эффектов политики. */
window.CityQuarter = (() => {
  'use strict';
  const stories = {
    care:'Сосед и специалист приходят навестить жителя.',
    club:'Жители собираются за общим столом.',
    feeder:'Автобус подвозит пассажиров к остановке.',
    micro:'У станции открываются места для повседневных дел.',
    covered:'Люди идут под навесом, пока снаружи идёт дождь.',
    priority:'Автобус движется по выделенной полосе.',
    hub:'Пассажиры пересаживаются между автобусом и поездом.',
    walking:'Пешеходы переходят улицу по короткому маршруту.'
  };
  const names = {care:['Визит к соседу'],club:['Встреча жителей'],feeder:['Подвоз к','остановке'],micro:['Сервисы рядом'],covered:['Путь под','навесом'],priority:['Полоса для','автобуса'],hub:['Пересадка'],walking:['Пешеходный','путь']};
  const person = (x,y,cls='') => `<g transform="translate(${x} ${y})"><g class="${cls}"><circle cy="-13" r="4" fill="#31544e"/><path d="M0-7V5m0-1-5 8m5-8 5 8M-5-1H5" fill="none" stroke="#31544e" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const bus = cls => `<g class="${cls}"><rect x="5" y="5" width="55" height="24" rx="7" fill="#e99bb5"/><path d="M14 14h8m5 0h8m5 0h8" stroke="#31544e" stroke-width="6"/><circle cx="17" cy="30" r="4" fill="#31544e"/><circle cx="49" cy="30" r="4" fill="#31544e"/></g>`;
  function vignette(id) {
    switch(id) {
      case 'care': return `<path d="M9 38H139" stroke="#c7d5ba" stroke-width="4"/><path d="M95 37V5h32v32" fill="#f3dba0"/><path d="m90 6 21-15 21 15" fill="#d18b91"/><rect x="106" y="18" width="10" height="19" fill="#779b8c"/>${person(17,24,'quarter-visit')}${person(38,24,'quarter-visit')}<g class="quarter-heart"><path d="M123-5c-9-12-19 0 0 10 19-10 9-22 0-10" fill="#c87591"/></g>`;
      case 'club': return `<rect x="50" y="19" width="44" height="7" rx="3" fill="#bd9b70"/><path d="M57 26v12m30-12v12" stroke="#bd9b70" stroke-width="4"/>${person(22,23,'quarter-gather')}${person(119,23,'quarter-gather-back')}<circle cx="65" cy="13" r="3" fill="#e99bb5"/><circle cx="80" cy="13" r="3" fill="#e99bb5"/><g class="quarter-chat"><rect x="52" y="-11" width="40" height="17" rx="8" fill="#cbe6da"/><path d="m60 3-2 7 11-6" fill="#cbe6da"/><circle cx="63" cy="-3" r="2" fill="#0d7a6d"/><circle cx="73" cy="-3" r="2" fill="#0d7a6d"/><circle cx="83" cy="-3" r="2" fill="#0d7a6d"/></g>`;
      case 'feeder': return `<path d="M0 39H148" stroke="#9cb2a6" stroke-width="3"/><path d="M126 34V0m-9 0h22" stroke="#0d7a6d" stroke-width="3"/>${bus('quarter-feeder')}${person(142,21,'quarter-board')}`;
      case 'micro': return `<g class="quarter-open"><rect x="12" y="3" width="120" height="36" rx="3" fill="#e9d8b3"/><path d="M9 7h126" stroke="#e99bb5" stroke-width="10" stroke-dasharray="12 5"/><path d="M24 23h19m48 0h20" stroke="#84afa0" stroke-width="13"/><rect x="61" y="16" width="17" height="23" fill="#54786e"/></g>${person(12,26,'quarter-shopper')}`;
      case 'covered': return `<g class="quarter-rain" stroke="#8db5c8" stroke-width="2"><path d="m8-8-4 9m31-9-4 9m31-9-4 9m31-9-4 9m31-9-4 9m31-9-4 9"/></g><path d="M0 41H148" stroke="#c7d5ba" stroke-width="4"/><path d="M16 37V10h118v27" stroke="#719a89" stroke-width="4" fill="none"/><path d="M10 10h130" stroke="#d9b875" stroke-width="9"/>${person(28,26,'quarter-walk')}`;
      case 'priority': return `<rect y="-5" width="148" height="47" rx="7" fill="#deebe2"/><path d="M0 38H148" stroke="#0d7a6d" stroke-width="3" stroke-dasharray="9 6"/><path d="M110 3h22m-7-6 7 6-7 6" stroke="#0d7a6d" stroke-width="2" fill="none"/>${bus('quarter-priority')}`;
      case 'hub': return `<rect x="92" y="-5" width="52" height="30" rx="7" fill="#91b6a3"/><path d="M103 6h10m7 0h12" stroke="#eff5e9" stroke-width="7"/><path d="M96 30h45" stroke="#638274" stroke-width="3"/>${bus('quarter-arrival')}${person(66,25,'quarter-transfer')}<path d="M61 40h26m-6-5 6 5-6 5" stroke="#0d7a6d" stroke-width="2" fill="none"/>`;
      case 'walking': return `<rect x="40" y="3" width="84" height="37" rx="3" fill="#aac1b5"/><path d="M48 8V35M61 8V35M74 8V35M87 8V35M100 8V35M113 8V35" stroke="white" stroke-width="6"/><path d="M0 42H148" stroke="#c7d5ba" stroke-width="3"/>${person(22,24,'quarter-walk')}`;
      default:return '';
    }
  }
  function render(s,combos) {
    const D=window.CityGameData;
    const rows=Math.max(1,...D.plots.map(plot=>Math.ceil(s.placed.filter(p=>p.plot===plot.id).length/2)));
    const panelHeight=Math.max(250,85+rows*105),lowerY=panelHeight+95,totalHeight=panelHeight*2+140,roadY=panelHeight+57;
    const coordinates=[[25,20],[425,20],[25,lowerY],[425,lowerY]];
    const centers = Object.fromEntries(D.plots.map((p,i)=>[p.id,[coordinates[i][0]+175,coordinates[i][1]+125]]));
    const plots=D.plots.map((plot,i)=>{
      const items=s.placed.filter(p=>p.plot===plot.id),[x,y]=coordinates[i];
      const scenes=items.map((item,j)=>`<g class="quarter-solution" data-practice="${item.id}" style="--enter-delay:${.3+j*.35+i*.15}s"><g transform="translate(${18+(j%2)*165} ${83+Math.floor(j/2)*105})">${vignette(item.id)}<text x="0" y="59" class="quarter-mini-label">${names[item.id].map((line,k)=>`<tspan x="0" dy="${k?20:0}">${line}</tspan>`).join('')}</text></g></g>`).join('');
      return `<g transform="translate(${x} ${y})" data-plot="${plot.id}"><rect width="350" height="${panelHeight}" rx="20" fill="${items.length?'#fffdf7':'#f0f4eb'}" stroke="${items.length?'#96b8a2':'#c7d5be'}" stroke-width="2"/><text x="18" y="32" class="quarter-plot-name">${plot.icon} ${plot.name}</text>${!items.length?'<text x="18" y="66" class="quarter-mini-label">Пока без новых решений</text>':''}${scenes}</g>`;
    }).join('');
    const links=combos.map((c,i)=>{
      const a=s.placed.find(p=>p.id===c.pair[0]),b=s.placed.find(p=>p.id===c.pair[1]),[x1,y1]=centers[a.plot],[x2,y2]=centers[b.plot];
      return `<path class="quarter-link" style="--link-delay:${i*.5}s" d="${a.plot===b.plot?`M${x1-100} ${y1-80}q100-55 200 0`:`M${x1} ${y1}Q400 ${roadY} ${x2} ${y2}`}" fill="none" stroke="#0d7a6d" stroke-width="4" stroke-dasharray="7 10"/>`;
    }).join('');
    return `<section class="quarter-life" aria-labelledby="quarter-title">
      <div class="quarter-heading"><div><p class="eyebrow">Ваши решения в действии</p><h2 id="quarter-title" tabindex="-1">Квартал оживает</h2></div><div class="actions"><button type="button" class="button secondary small" data-action="quarter-pause" aria-pressed="false">Пауза</button><button type="button" class="button secondary small" data-action="quarter-replay">Повторить</button></div></div>
      <p class="small-note">Каждая сценка соответствует выбранной карточке и месту её размещения. Это иллюстрация идей, не прогноз их реального эффекта.</p>
      <div class="quarter-stage" tabindex="0" role="region" aria-label="Схема ожившего квартала; на узком экране можно прокрутить по горизонтали"><svg viewBox="0 0 800 ${totalHeight}" aria-hidden="true" focusable="false"><rect width="800" height="${totalHeight}" rx="25" fill="#e8efe1"/><path d="M0 ${roadY}H800M400 0V${totalHeight}" stroke="#d1ddca" stroke-width="36"/><path d="M0 ${roadY}H800M400 0V${totalHeight}" stroke="#f6f9f1" stroke-width="2" stroke-dasharray="10 12"/>${links}${plots}</svg></div>
      <div class="quarter-captions"><h3>Что изменилось в вашем квартале</h3><ul>${s.placed.map(item=>`<li><strong>${D.plots.find(p=>p.id===item.plot).name} · ${D.practices.find(p=>p.id===item.id).name}.</strong> ${stories[item.id]}</li>`).join('')}</ul>${combos.length?`<div class="quarter-combos"><strong>✦ Решения работают вместе</strong>${combos.map(c=>`<p>${c.text}</p>`).join('')}</div>`:''}</div>
      <p class="small-note quarter-motion-note">Если на устройстве включено уменьшение движения, сценки показываются без анимации.</p></section>`;
  }
  return {render};
})();
