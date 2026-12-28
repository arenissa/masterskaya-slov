'use strict';
let data,category='Все',tag='',query='',previousFocus;
const $=s=>document.querySelector(s);
const cards=$('#cards'), dialog=$('#preview');
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const coverArt={
 fairy:'<div class="fairy-book"><span>Жили-были…</span><i>✦</i></div><div class="fairy-thread"></div>',
 lines:'<span class="quote-mark">“</span><div class="lines-text">Понимать приём.<br>Чувствовать текст.</div>',
 treasure:'<div class="treasure-path"></div><div class="treasure-chest"></div><span class="treasure-spark">✦</span>',
 case:'<div class="case-paper"><small>ДЕЛО № 01 · ОРФОГРАФИЯ</small><strong>к<b>а</b>саться</strong><i></i><i></i></div><div class="magnifier"></div>',
 pairs:'<span class="pair-word one">эффект<b>ный</b></span><span class="pair-arrow">≠</span><span class="pair-word two">эффект<b>ивный</b></span>',
 accent:'<div class="accent-word">катал<b>о</b>г</div><div class="accent-line"></div>'
};
function normalize(s){return s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();}
function render(){
 const q=normalize(query);
 const filtered=data.resources.filter(r=>(category==='Все'||r.categories.includes(category))&&(!tag||r.tags.includes(tag))&&(!q||normalize([r.title,r.subtitle,r.description,...r.tags,...r.categories,r.note].join(' ')).includes(q)));
 document.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});
 document.querySelectorAll('#tags [data-tag]').forEach(b=>{const active=b.dataset.tag===tag;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});
 $('#reset').hidden=category==='Все'&&!tag&&!query;
 $('#result-count').textContent=`${category==='Все'?'Вся коллекция':category} · ${filtered.length} из ${data.resources.length}`;
 cards.innerHTML=filtered.map((r,i)=>`<article class="resource" style="animation-delay:${i*55}ms"><a class="cover cover-${r.cover}" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="Открыть ${escapeHtml(r.title)} в новой вкладке"><span class="cover-eyebrow">${escapeHtml(r.note)}</span><div class="cover-art" aria-hidden="true">${r.id==='medvezhonok'?'<div class="lines-text"><span style="font-size:2.4em">🐻</span><br>Гонка по тропам</div>':r.id==='revizor'?'<div class="case-paper"><small>Н. В. ГОГОЛЬ · ЛИТЕРАТУРА</small><strong>Ревизор</strong><i></i><i></i></div><div class="magnifier"></div>':coverArt[r.cover]||''}</div><span class="preview-hint">${escapeHtml(r.subtitle)} ↗</span></a><div class="card-body"><p class="card-cat">${r.categories.map(escapeHtml).join(' / ')}</p><h3>${escapeHtml(r.title)}</h3><p class="description">${escapeHtml(r.description)}</p><div class="resource-tags">${r.tags.map(t=>`<button data-card-tag="${escapeHtml(t)}" aria-label="Показать ресурсы с тегом ${escapeHtml(t)}">#${escapeHtml(t)}</button>`).join('')}</div><div class="card-bottom"><a class="open-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">Открыть <span aria-hidden="true">↗</span></a><button class="preview-button" data-preview="${escapeHtml(r.id)}" aria-label="Предпросмотр: ${escapeHtml(r.title)}">Предпросмотр</button>${r.materials?`<a class="source-link" href="${escapeHtml(r.materials)}" target="_blank" rel="noopener noreferrer">Материалы ↗</a>`:''}<a class="source-link" href="${escapeHtml(r.repo)}" target="_blank" rel="noopener noreferrer" aria-label="Исходный код ${escapeHtml(r.title)} на GitHub">GitHub ↗</a></div></div></article>`).join('');
 $('#empty').hidden=filtered.length>0;
 const inDevelopment=category==='Прочее'&&!tag&&!q;
 $('#empty-title').textContent=inDevelopment?'В разработке':'Пока ничего не нашлось';
 $('#empty-text').textContent=inDevelopment?'Эта полка ждёт новых идей. Материалы появятся здесь чуть позже.':'Попробуйте другое слово или снимите фильтры — на соседних полках есть интересное.';
}
function reset(){category='Все';tag='';query='';$('#search').value='';render();}
function openPreview(id){
 const r=data.resources.find(r=>r.id===id);if(!r)return;
 previousFocus=document.activeElement;
 $('#preview-title').textContent=r.title;$('#preview-open').href=r.url;
 const frame=document.createElement('iframe');frame.title=`Предпросмотр: ${r.title}`;frame.src=r.url;
 frame.setAttribute('sandbox',['revizor','medvezhonok'].includes(r.id)?'allow-scripts allow-forms allow-downloads':'allow-scripts allow-same-origin allow-forms');frame.referrerPolicy='no-referrer';
 $('#frame-area').replaceChildren(frame);dialog.showModal();document.body.classList.add('modal-open');$('#close-preview').focus();
}
function closePreview(){dialog.close();}
dialog.addEventListener('close',()=>{$('#frame-area').replaceChildren();document.body.classList.remove('modal-open');previousFocus?.focus();});
$('#close-preview').addEventListener('click',closePreview);
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closePreview();}});
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;render();}));
$('#search').addEventListener('input',e=>{query=e.target.value;render();});
$('#reset').addEventListener('click',reset);$('#empty-reset').addEventListener('click',reset);
$('#tags').addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(b){tag=tag===b.dataset.tag?'':b.dataset.tag;render();}});
cards.addEventListener('click',e=>{const preview=e.target.closest('[data-preview]');if(preview)openPreview(preview.dataset.preview);const b=e.target.closest('[data-card-tag]');if(b){tag=tag===b.dataset.cardTag?'':b.dataset.cardTag;render();$('#tags').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}});
fetch('catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(d=>{
 data=d;document.querySelectorAll('[data-site-title]').forEach(el=>el.textContent=d.title);
 $('[data-author]').textContent=d.author+'.';$('#about-text').textContent=d.about;
 document.title=d.title+' — игры, тесты и словари';$('.category[data-category="Все"] span').textContent=d.resources.length;
 $('#tags').innerHTML=['игра','тест','словарь','тренажёр','карточки','ЕГЭ'].map(t=>`<button class="tag" data-tag="${t}" aria-pressed="false">#${t}</button>`).join('');
 $('#updates-list').innerHTML=d.updates.map(u=>`<article class="update-item"><time class="update-date" datetime="${escapeHtml(u.date)}">${new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Moscow'}).format(new Date(u.date+'T12:00:00Z'))}</time><div class="update-content"><span class="update-label">${escapeHtml(u.label)}</span><h3>${escapeHtml(u.title)}</h3><p>${escapeHtml(u.text)}</p></div></article>`).join('');render();
  if(location.hash==='#library'){requestAnimationFrame(()=>document.getElementById('library')?.scrollIntoView({block:'start',behavior:'instant'}));}
}).catch(()=>{$('#result-count').textContent='Не удалось загрузить каталог. Обновите страницу или откройте разработки на GitHub.';cards.innerHTML='<a class="primary" href="https://github.com/arenissa" target="_blank" rel="noopener noreferrer">Разработки на GitHub ↗</a>';});
