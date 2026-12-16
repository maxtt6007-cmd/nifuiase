'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)], dialog=$('#panel'),view=$('#view');
const demo=new URLSearchParams(location.search).get('show');
const money=n=>n.toLocaleString('ru-RU')+' ₽', amount=xs=>xs.reduce((a,b)=>a+b.count,0), cost=xs=>xs.reduce((a,b)=>a+unit(b)*b.count,0), unit=l=>product[l.id].price+(l.extra?extras(product[l.id])[1]:0);
const address='проспект 22-го Партсъезда, 95', city='Минеральные Воды';
const maps='https://yandex.ru/maps/?text='+encodeURIComponent(city+', '+address);
const zones='https://garazhbar-shop.yumapos.ru/fa5d7d84-e16b-47f8-bd3f-df5a514cf179/delivery-zones';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const getData=(k,f)=>{try{return !demo&&JSON.parse(localStorage.getItem('garage26'+k))||f}catch{return f}};
const saveData=(k,v)=>{try{if(!demo)localStorage.setItem('garage26'+k,JSON.stringify(v))}catch{}};
let cat='Все меню',sub='',query='',sortby=0,mode=getData('mode','Доставка'),fav=new Set(getData('fav',[])),cart=getData('items',[]),lastOrder=getData('order',[]),draft,reviewFilter=false,screen='',dest='',comment='',payment='Картой при получении';
const tabs=['Все меню',...categories],quick=tabs.slice(0,7),icons=['grid','roll','pizza','set','bowl','snack','soup'];
const sorts=['Рекомендуем','Сначала дешевле','Сначала дороже'];
const menuTop=()=>$('#menu').scrollIntoView({block:'start',behavior:'instant'});
const title=t=>`<h2 id="modalHeading">${t}</h2>`;
const normal=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9車]/g,' ');
const stems=w=>w.replace(/^(лосос|кревет|сырн|сыр|куриц|огур|гриб|угр|тунц|пицц|сет|ролл|закус|салат|суп|соус|миди|краб|овощ|манго|калифорни|филадельфи|говядин|запечен|жарен|холодн|остр)[а-я]*$/,'$1').replace(/^угорь$/,'угр').replace('остр','спайси');
const counter=(value,op,id,el='')=>`<div class="counter"><button data-go="${op}-" data-id="${id}" aria-label="Уменьшить ${el}" ${op==='qty'&&value===1?'disabled':''}>${icon('minus')}</button><span>${value}</span><button data-go="${op}+" data-id="${id}" aria-label="Увеличить ${el}" ${value>=99?'disabled':''}>${icon('plus')}</button></div>`;
const saveBtn=id=>`<button data-go="heart" data-id="${id}" class="save ${fav.has(id)?'saved':''}" aria-label="${fav.has(id)?'Убрать из избранного':'В избранное'} · ${product[id].name}" aria-pressed="${fav.has(id)}">${icon('heart',fav.has(id))}</button>`;
const img=(id,alt='',style='')=>`<img loading="lazy" src="media/${id}.webp" alt="${alt}" class="${style}">`;
const custom=f=>f.cat==='Вок'||f.sub==='Фирменное';
const extras=f=>f.cat==='Пицца'?['Сырный бортик',200]:f.cat==='Вок'?['Сливочный соус',100]:null;
const choices=f=>f.cat==='Вок'?['Удон','Соба','Харусаме']:f.sub==='Фирменное'?['Рис','Гречневая лапша','Рисовая лапша','Пшеничная лапша']:[];
const baseLine=f=>({id:f.id,count:1,choice:choices(f)[0]||'',extra:false});
const same=(a,b)=>a.id===b.id&&a.extra===b.extra&&a.choice===b.choice;
function stepper(id){
 let lines=cart.filter(l=>l.id===id),f=product[id];
 return lines.length?counter(amount(lines),'change',id,f.name):`<button data-go="add" data-id="${id}" class="add" aria-label="Добавить · ${f.name}">${icon('plus')}</button>`;
}
const card=f=>`<article class="food"><button class="detail" data-go="dish" data-id="${f.id}"><span class="shot">${img(f.id,'',f.cat==='Роллы'?'single':'')}</span><span class="info"><span class="itemname">${f.name}</span><span class="size">${f.note?f.note+' · ':''}${f.size}</span></span></button>${saveBtn(f.id)}<div class="prices"><span class="price">${money(f.price)}</span><div data-step="${f.id}">${stepper(f.id)}</div></div></article>`;
function switchView(){return ['Доставка','Самовывоз'].map((m,i)=>`<button data-go="mode" data-id="${m}" class="${mode===m?'on':''}" aria-pressed="${mode===m}">${icon(i?'store':'moto')}${m}</button>`).join('')}
function sync(){
 const sum=cost(cart),n=amount(cart);
 $$('.switch').forEach(el=>el.innerHTML=switchView());
 saveData('items',cart);saveData('fav',[...fav]);saveData('mode',mode);
 $('#sum').textContent=n?money(sum):'Корзина'; $('.basket').setAttribute('aria-label',n?'Корзина · '+money(sum):'Корзина');
 $('#floatCart').hidden=!n;
 $('#floatCart').innerHTML=`<span class="row">${icon('bag')}Корзина · ${n}</span>${money(sum)}`;
 $('#bottom').innerHTML=[['menu','Меню','home'],['reviews','Отзывы','reviews'],['gift','Бонусы','bonus'],['bag','Корзина','cart'],['user','Профиль','profile']].map(([ic,t,a])=>`<button data-go="${a}" class="${a===(screen||'home')?'current':''}">${icon(ic)}${t}${a==='cart'&&n?'<span class="badge">'+n+'</span>':''}</button>`).join('');
 $('.top [data-go="fav"]').classList.toggle('onFav',!!fav.size);
 $$('[data-step]').forEach(x=>x.innerHTML=stepper(x.dataset.step));
}
function empty(ic,t,msg,action='start',label='Выбрать блюда'){
 return `<div class="empty">${icon(ic)}<h3>${t}</h3><p>${msg}</p><button class="primary" data-go="${action}">${label}</button></div>`;
}
function chips(){
 const active=query?'':cat;
 $('#categories').innerHTML=quick.map((c,i)=>`<button class="chip ${active===c?'active':''}" aria-pressed="${active===c}" data-go="cat" data-id="${c}">${icon(icons[i])}${c}</button>`).join('')+`<button class="chip ${!quick.includes(active)&&active?'active':''}" data-go="cats">Ещё${icon('down')}</button>`;
}
const sortUI=()=>`<label class="sort">${icon('sort')}${sorts[sortby]}<select aria-label="Сортировка" id="sortList">${sorts.map((t,i)=>`<option value="${i}" ${i===sortby?'selected':''}>${t}</option>`).join('')}</select></label>`;
function render(){
 let grid='',canSort=true;
 const block=(t,items,filters='')=>{
 let list=[...items];if(sortby)list.sort((a,b)=>(a.price-b.price)*(sortby===1?1:-1));
 grid+=`<section class="shelf"><div class="heading"><h2>${t}${t==='Хиты меню'?'<i class="streak"></i>':''}</h2>${canSort?sortUI():''}</div>${filters}<div class="grid">${list.map(card).join('')}</div></section>`;canSort=false};
 if(query){
 let find=normal(query).trim().split(/\s+/).filter(Boolean).map(stems);
 let results=food.filter(f=>{let words=normal([f.name,f.sub,f.cat,f.desc,f.note,choices(f).join(' '),f.cat==='Пицца'?'сырный бортик':''].join(' '));return find.length&&find.every(w=>words.includes(w))});
 if(results.length)block('Нашли в меню',results);
 else grid=empty('search','Таких блюд не нашли','Попробуйте «лосось», «пицца» или «вок».','cancelSearch','Сбросить поиск');
 }else if(cat===tabs[0]){
 if(sortby)block('Все блюда',food);
 else{block('Хиты меню',hits);categories.forEach(c=>block(c,food.filter(f=>f.cat===c)))}
 }else{
 let items=food.filter(f=>f.cat===cat),ss=[...new Set(items.map(f=>f.sub))];
 let filters=ss.length<2?'':`<div class="sub">${['',...ss].map(s=>`<button data-go="sub" data-id="${s}" class="${sub===s?'active':''}">${s||'Все'}</button>`).join('')}</div>`;
 block(cat,items.filter(f=>!sub||sub===f.sub),filters);
 }
 $('#catalog').innerHTML=grid;
}
function selectCat(c,scroll=true){
 cat=c;sub='';query='';sortby=0;$('#q').value=$('#mq').value='';$('#mobile-search').hidden=true;
 closePanel();chips();render();if(scroll)menuTop();
 let rail=$('#categories'),current=rail.querySelector('.active');rail.scrollLeft=current?current.offsetLeft-rail.offsetLeft-20:0;
}
function closePanel(){if(dialog.open)dialog.close();screen='';sync()}
let toasting;
function toast(message){let e=$('#toast');e.textContent=message;e.classList.add('pop');clearTimeout(toasting);toasting=setTimeout(()=>e.classList.remove('pop'),1800)}
function show(key,heading,content,actions='',keep=false){
 let y=keep?dialog.scrollTop:0;
 screen=key;
 view.innerHTML=(heading?`<div class="dialogTop">${title(heading)}<button class="round" data-go="close" aria-label="Закрыть">${icon('x')}</button></div><div class="inset">${content}</div>`:content)+(actions?`<div class="actions">${actions}</div>`:'');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=y;sync();
}
function browse(){
 show('cats','Категории',`<div class="pickcats">${tabs.map((c,i)=>`<button class="${cat===c?'on':''}" data-go="cat" data-id="${c}">${img(i?food.find(f=>f.cat===c).id:'track')}${c}</button>`).join('')}</div>`);
}
function pickDish(id){
 let f=product[id],ex=extras(f),options=choices(f);
 draft=baseLine(f);
 show('dish','',`<div class="dialogpic">${img(id,f.name)}<button class="absoluteClose round" data-go="close" aria-label="Закрыть">${icon('x')}</button>${saveBtn(id)}</div>
 <div class="inset foodInfo"><span class="muted">${f.cat}${f.sub===f.cat?'':' · '+f.sub.toLowerCase()} · ${f.size}</span>${title(f.name)}<p>${f.desc}</p>
 ${options.length?`<h3 class="groupTitle">${f.cat==='Вок'?'Лапша':'Гарнир'}</h3><div class="choices">${options.map((op,i)=>`<label class="choice"><input type="radio" name="option" value="${op}" ${i?'':'checked'}>${op}</label>`).join('')}</div>`:''}
 ${ex?`<label class="extra"><input type="checkbox" id="extra">${ex[0]} <b>+${money(ex[1])}</b></label>`:''}
 ${/^p\d/.test(id)?'<p class="note">Иллюстрация для макета. Подача может отличаться.</p>':''}</div>`,draftActions());
}
function draftActions(){return counter(draft.count,'qty','dish')+`<button class="primary" data-go="commit">В корзину · ${money(cost([draft]))}</button>`}
function put(line){
 const old=cart.find(x=>same(line,x));
 if(old)old.count=Math.min(99,old.count+line.count);else cart.push({...line});sync();
}
function changeLine(i,delta){
 if(!cart[i])return;
 cart[i].count+=delta;if(cart[i].count<=0)cart.splice(i,1);sync();
 if(screen==='cart')showCart(true);
}
function favorite(id){
 if(fav.has(id))fav.delete(id);else fav.add(id);
 $$('[data-go=heart]').filter(el=>el.dataset.id===id).forEach(el=>el.outerHTML=saveBtn(id));
 sync();if(screen==='fav')showFav();else if(!screen)toast(fav.has(id)?'В избранном · Профиль':'Убрано из избранного');
}
function showFav(){
 show('fav','Избранное',fav.size?[...fav].map(id=>`<div class="cartrow"><button data-go="dish" data-id="${id}">${img(id)}</button><div class="rowText"><strong>${product[id].name}</strong><small>${money(product[id].price)} · ${product[id].size}</small></div><button class="round saved" aria-label="Убрать из избранного" data-go="heart" data-id="${id}">${icon('heart',true)}</button><div data-step="${id}">${stepper(id)}</div></div>`).join(''):empty('heart','Сохраните любимые блюда','Нажмите на сердечко в меню, и блюдо появится здесь.'));
}

const optionText=l=>[product[l.id].size,l.choice,l.extra?extras(product[l.id])[0]:''].filter(Boolean).join(' · ');
const nextButton=(act,label)=>`<button class="primary" data-go="${act}">${label}</button>`;
const listBtn=(ic,act,label,subtext='')=>`<button data-go="${act}" class="listbtn">${icon(ic)}<span>${label}${subtext?'<small>'+subtext+'</small>':''}</span></button>`;
const menuSwitch=()=>`<div class="seg switch">${switchView()}</div>`;
function summary(items){return items.map(l=>`<div class="singleRow"><span>${product[l.id].name} × ${l.count}<small>${optionText(l)}</small></span><strong>${money(unit(l)*l.count)}</strong></div>`).join('')}
function showCart(keep=false){
 if(!cart.length)return show('cart','Корзина',empty('bag','Что закажем?','Добавьте блюда из меню. Корзина сохранится на этом устройстве.'));
 let suggestions=(cart.some(l=>['Сеты','Роллы'].includes(product[l.id].cat))?['773abd81','b0eab8ed','4a5a35fc','117d09de','fries']:['fries','sticks','5f0f8bff','c6aff918','rings']).filter(id=>!cart.some(l=>l.id===id)).slice(0,3);
 show('cart','Корзина',menuSwitch()+cart.map((l,i)=>`<div class="cartrow">${img(l.id)}<div class="rowText"><strong>${product[l.id].name}</strong><span class="size">${optionText(l)}</span><div class="split"><span class="price">${money(unit(l)*l.count)}</span>${counter(l.count,'line',i,product[l.id].name)}</div></div></div>`).join('')+
 `<div class="split"><button data-go="close" class="textbtn">Добавить блюда</button><button data-go="clearAsk" class="muted">Очистить</button></div>`+
 (suggestions.length?`<h3 class="groupTitle">Добавить к заказу</h3><div class="suggest">${suggestions.map(id=>`<button data-go="suggest" data-id="${id}">${img(id)}${product[id].name}<span class="row">${icon('plus')}${money(product[id].price)}</span></button>`).join('')}</div>`:'')+
 `<div class="split total"><span>Блюда</span><b>${money(cost(cart))}</b></div><p class="note">${mode==='Доставка'?'Стоимость доставки зависит от адреса и не входит в сумму.':'Самовывоз · '+address}</p>`,nextButton('checkout','К оформлению · '+money(cost(cart))),keep);
}
function inputAddress(){return mode==='Доставка'?`<label class="fieldtitle">Улица и дом в Минеральных Водах<input class="field" placeholder="Например, ул. Пушкина, 10" autocomplete="off" maxlength="120" type="text" name="dest" required value="${esc(dest)}"></label><button data-go="example" class="textbtn">Взять адрес из примера</button><p class="note">В демо нет расчёта зон и тарифа. <a class="under" href="${zones}" target="_blank" rel="noopener">Зоны на сайте бара</a></p>`:`<div class="singleRow">${icon('pin')}<span>${address}<small>${city} · Гараж-бар НИ車УЯСЕ</small></span></div>`}
function delivery(){
 show('delivery','Получение заказа',menuSwitch()+inputAddress(),nextButton('close','Готово'));
}
function checkout(keep=false){
 show('checkout','Оформление',`<p class="demo">Это пробный заказ. Ресторан его не получит, деньги не спишутся. Для проверки можно взять адрес из примера.</p>${menuSwitch()}${inputAddress()}
 <label class="fieldtitle">Комментарий<textarea name="comment" rows="2" placeholder="Например, без звонка" class="field" maxlength="240">${esc(comment)}</textarea></label>
 <h3 class="groupTitle">Оплата в демо</h3>
 <div class="choices">${['Картой при получении','Наличными'].map(m=>`<label class="choice"><input name="payment" type="radio" value="${m}" ${m===payment?'checked':''}>${m}</label>`).join('')}</div>
 <h3 class="groupTitle">Ваш заказ</h3>${summary(cart)}
 <div class="split total"><span>${mode==='Доставка'?'Без доставки':'Итого'}</span><b>${money(cost(cart))}</b></div>`,
 `<button data-go="cart" class="soft">Корзина</button>`+nextButton('finish','Завершить демо'),keep);
}
function finish(){
 if(!cart.length)return showCart();
 if(mode==='Доставка'&&dest.trim().length<3){
 let field=$('input[name=dest]');field.setCustomValidity('Введите улицу и дом или выберите адрес из примера');field.reportValidity();return;
 }
 lastOrder=cart.map(l=>({...l}));saveData('order',lastOrder);cart=[];
 show('complete','Демо завершено',`<div class="demo">Заказ остался только на этом устройстве. В бар ничего не отправлено, оплата не проводилась.</div>
 <h3>${mode}</h3><p class="note">${esc(mode==='Доставка'?dest:address)} · ${payment}</p>${comment?'<p class="note">'+esc(comment)+'</p>':''}${summary(lastOrder)}<div class="split total"><span>Блюда</span><b>${money(cost(lastOrder))}</b></div>`,nextButton('home','Вернуться в меню'));
 comment='';dest='';
}
function modeSet(newMode){
 mode=newMode;sync();
 if(screen==='cart')showCart(true);
 else if(screen==='delivery')delivery();
 else if(screen==='checkout')checkout(true);
 else delivery();
}
const ratingStars=()=>`<div class="stars" aria-label="5 звёзд">${icon('star').repeat(5)}</div>`;
const reviews=[['Алёна','14','Огромное спасибо вам за наш такой вкусный ужин. И отдельное спасибо за приложение, с ним намного удобнее сделать выбор.'],['Виктория','14'],['Лина','14'],['Алина','13'],['Александр','13']];
function showReviews(){
 show('reviews','Отзывы гостей',`<div class="summary"><strong>5,0</strong><div>${ratingStars()}<small>29 отзывов о гараж-баре</small></div></div>
 <div class="seg"><button data-go="allReviews" class="${reviewFilter?'':'on'}">Все оценки</button><button data-go="written" class="${reviewFilter?'on':''}">С текстом</button></div>
 ${reviews.filter(r=>!reviewFilter||r[2]).map(([n,day,msg])=>`<article class="review"><div class="reviewTop"><div><b>${n}</b><small>${day} декабря 2026</small></div>${ratingStars()}</div>${msg?'<p>'+msg+'</p>':''}</article>`).join('')}
 <p class="note">В демо доступны 5 оценок из 29, одна из них с комментарием.</p>`,nextButton('start','Перейти в меню'));
}
function showBonus(){
 show('bonus','Бонусы',`<div class="ticket"><span class="check"></span><b>300 бонусов</b>На старте · 300 бонусов = 300 ₽</div>
 <h3>Как растёт кэшбэк</h3><p class="note">Статус зависит от суммы покупок в гараж-баре.</p>
 ${[['Пешеход','Стартовый уровень','300 бонусов'],['Пассажир','от 10 000 ₽','3%'],['Водитель','от 20 000 ₽','5%'],['Драйвер вкуса','от 40 000 ₽','7%']].map(([n,c,b])=>`<div class="singleRow">${icon('flag')}<span>${n}<small>${c}</small></span><strong>${b}</strong></div>`).join('')}
 <p class="note">В демо показаны условия программы. Личный баланс и правила списания уточняйте в гараж-баре.</p>`,nextButton('start','Выбрать блюда'));
}
function about(){
 show('about','О гараж-баре',`<div class="aboutlogo">${img('logo','НИ車УЯСЕ')}</div><p>Гараж-бар в Минеральных Водах с атмосферой японской автокультуры. Готовим роллы, пиццу, вок и стритфуд.</p>
 <a href="${maps}" target="_blank" rel="noopener" class="singleRow">${icon('pin')}<span>${city}, ${address}<small>Посмотреть на Яндекс Картах</small></span></a>
 <a href="tel:+79809996969" class="singleRow">${icon('phone')}+7 980 999-69-69</a>${listBtn('reviews','reviews','Отзывы гостей','5,0 · 29 отзывов')}${listBtn('moto','delivery','Доставка и самовывоз')}<p class="note">Прототип по материалам бара. Фотографии и иллюстрации показывают пример подачи. Уточните состав и наличие аллергенов в баре.</p>`);
}
function profile(){
 show('profile','Профиль',`<p class="demo">Гостевой режим. Меню, избранное и корзина доступны без регистрации.</p>${listBtn('heart','fav','Избранное',fav.size?'Сохранено · '+fav.size:'Сюда попадут блюда с сердечком')}${listBtn('gift','bonus','Бонусная программа','300 бонусов на старте')}${listBtn('pin','delivery','Способ получения',mode)}${listBtn('store','about','О гараж-баре')}${lastOrder.length?'<h3 class="groupTitle">Последний пробный заказ</h3>'+summary(lastOrder)+'<button data-go="repeat" class="full soft">Повторить за '+money(cost(lastOrder))+'</button>':''}`);
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
dialog.addEventListener('click',e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)closePanel()}});
document.addEventListener('input',e=>{
 let t=e.target;
 if(['q','mq'].includes(t.id)){
  query=t.value.trim();$('#q').value=$('#mq').value=t.value;
  cat=tabs[0];sub='';sortby=0;chips();render();menuTop();
 }
 if(t.name==='dest'){dest=t.value;t.setCustomValidity('')}
 if(t.name==='comment')comment=t.value;
});
document.addEventListener('change',e=>{
 let t=e.target;
 if(t.id==='sortList'){sortby=+t.value;render();menuTop()}
 if(t.name==='option')draft.choice=t.value;
 if(t.name==='payment')payment=t.value;
 if(t.id==='extra'){draft.extra=t.checked;$('.actions').innerHTML=draftActions()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&(query||!$('#mobile-search').hidden))selectCat(tabs[0])});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(!b)return;
 const {go:a,id}=b.dataset;let f=product[id];
 switch(a){
 case 'home':selectCat(tabs[0],false);window.scrollTo(0,0);break;
 case 'start':selectCat(tabs[0]);break;
 case 'cats':browse();break;
 case 'cat':selectCat(id);break;
 case 'sub':sub=id;render();menuTop();{const t=$('.sub .active');if(t)t.parentElement.scrollLeft=t.offsetLeft-30}break;
 case 'search':$('#mobile-search').hidden=false;menuTop();$('#mq').focus({preventScroll:true});break;
 case 'cancelSearch':selectCat(tabs[0]);break;
 case 'mode':modeSet(id);break;
 case 'dish':pickDish(id);break;
 case 'heart':favorite(id);break;
 case 'fav':showFav();break;
 case 'cart':showCart();break;
 case 'add':if(custom(f)){pickDish(id);break}put(baseLine(f));if(!screen)toast('Добавлено · '+f.name);break;
 case 'suggest':put(baseLine(f));showCart(true);break;
 case 'change+':case 'change-':{let found=cart.filter(l=>l.id===id);if(found.length>1)return showCart();changeLine(cart.indexOf(found[0]),a.endsWith('+')?1:-1);break}
 case 'line+':case 'line-':changeLine(+id,a.endsWith('+')?1:-1);break;
 case 'qty+':case 'qty-':draft.count+=a.endsWith('+')?1:-1;$('.actions').innerHTML=draftActions();break;
 case 'commit':put(draft);closePanel();toast('В корзине · '+money(cost(cart)));break;
 case 'clearAsk':show('clear','Очистить корзину?','<p>Все выбранные блюда будут удалены.</p>','<button class="soft" data-go="cart">Отмена</button>'+nextButton('clear','Очистить'));break;
 case 'clear':cart=[];showCart();break;
 case 'checkout':checkout();break;
 case 'finish':finish();break;
 case 'example':dest='ул. Пушкина, 10';$('input[name=dest]').value=dest;$('input[name=dest]').setCustomValidity('');break;
 case 'delivery':delivery();break;
 case 'bonus':showBonus();break;
 case 'reviews':case 'allReviews':case 'written':reviewFilter=a==='written';showReviews();break;
 case 'profile':profile();break;
 case 'repeat':lastOrder.forEach(l=>put(l));showCart();break;
 case 'about':about();break;
 case 'close':closePanel();break;
 }
});
chips();render();sync();
if(demo==='reviews')showReviews();
if(demo==='bonus')showBonus();
if(demo==='menu')selectCat('Пицца');
if(demo==='cart'){cart=[baseLine(product.febe6823),baseLine(product.p0)];showCart()}
if(demo==='delivery')delivery();
if(demo==='dish')pickDish('p0');
