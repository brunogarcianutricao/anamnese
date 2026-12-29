/* Plano alimentar por voz ou texto, usado pelas três fichas.
   1) Este arquivo cria a aba (antes do script da ficha montar as abas).
   2) A ficha chama PLANO.init(api) e depois PLANO.calc() a cada mudança. */
(function(){
const MEALS=[['pl_1','Café da manhã'],['pl_2','Lanche da manhã'],['pl_3','Almoço'],['pl_4','Lanche da tarde'],['pl_5','Jantar'],['pl_6','Ceia'],['pl_0','Sem refeição definida']];
const $=id=>document.getElementById(id);
const deacc=s=>s.normalize('NFC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const MIC='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

// ===== Interpretação do que foi falado =====
const N1={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9},
 N2={dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19},
 N3={vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90},
 N4={cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quatrocentas:400,quinhentos:500,quinhentas:500};
const NW={...N1,...N2,...N3,...N4};
const isNum=w=>/^\d+(?:[.,]\d+)?(?:\/\d+)?$|^½$/.test(w);
const val=w=>w==='½'?.5:w.includes('/')?w.split('/')[0]/(w.split('/')[1]||1):parseFloat(w.replace(',','.'));
const str=n=>String(Math.round(n*100)/100).replace('.',',');
const UNIT=/^(colher(es)?|colheradas?|servir|conchas?|escumadeiras?|pegador(es)?|xicaras?|xicrinhas?|copos?|canecas?|mamadeiras?|latas?|latinhas?|garrafas?|potes?|potinhos?|caixinhas?|pacotes?|fatias?|pedacos?|pedacinhos?|porcao|porcoes|pratos?|pires|saches?|saquinhos?|pontas?|faca|punhados?|folhas?|ramos?|gomos?|cachos?|rodelas?|quadrad(o|inho)s?|barr(a|inha)s?|fio|unidades?|un|g|gr|gramas?|kg|quilos?|ml|mililitros?|l|litros?|american[oa]s?|dupl[oa]s?|ras[oa]s?|fund[oa]s?|chei[oa]s?|pequen[oa]s?|medi[oa]s?|grandes?|de|da|do|das|dos)$/;
const SPOON=/^(sopa|sobremesa|cha|cafe)$/;
const FILL=new Set('ai dai entao tipo ne tambem bota botar coloca colocar quero vai vou comer come coma tomar toma tome beber beba pode ser cerca aproximadamente uns umas ele ela paciente'.split(' '));
// palavra de alimento (não é número, medida nem palavra de ligação); ws = palavras já sem acento
function isFood(ws,i){const w=ws[i];if(w===','||w==='|'||isNum(w)||UNIT.test(w))return false;
 return !(SPOON.test(w)&&/^colher/.test(ws[i-1]==='de'?ws[i-2]||'':ws[i-1]||''))}
function numbers(ws){ // números por extenso viram algarismos
 const o=[];
 for(let i=0;i<ws.length;i++){const d=deacc(ws[i]), nx=k=>ws[i+k]?deacc(ws[i+k]):'';
  if(d==='duzia'||d==='duzias'){const p=o.length&&isNum(o[o.length-1])?val(o.pop()):1;o.push(str(p*12));if(nx(1)==='de')i++;continue}
  if(d==='meia'||d==='meio'){o.push('0,5');continue}
  if(NW[d]!=null){let v=NW[d];
   while(nx(1)==='e'&&NW[nx(2)]!=null&&(v%100===0&&NW[nx(2)]<100&&v>0||v>=20&&v%10===0&&N1[nx(2)]!=null)){v+=NW[nx(2)];i+=2}
   o.push(str(v));continue}
  o.push(ws[i])}
 // "2 e meia", "2 colheres de sopa e meia"
 for(let i=0;i<o.length;i++)if(o[i]==='e'&&/^(0,5|½|1\/2)$/.test(o[i+1]||'')){
  let j=i-1;const dw=o.map(deacc);while(j>=0&&!isNum(o[j])&&!isFood(dw,j)&&o[j]!==',')j--;
  const after=dw[i+2]||'', half=!after||after===','||after==='de'||after==='e'||after==='com'||isNum(after)||(j===i-1);
  if(j>=0&&isNum(o[j])&&half){o[j]=str(val(o[j])+.5);o.splice(i,2)}}
 return o}
function split(text){
 let s=' '+text.normalize('NFC').toLowerCase()+' ';
 s=s.replace(/\bmais ou menos\b|\bpelo menos\b/g,' ')
  .replace(/ (?:[àa]s |[àa] |umas )?\d{1,2}(?::\d{2}|h(?:\d{2})?|\s*horas?)(?: e meia)?(?: da (?:manhã|tarde|noite))?(?=[\s,.;:])/g,' ')
  .replace(/(\d)\s*(g|gr|kg|ml|l)(?=[\s,.;])/g,'$1 $2').replace(/\bc\/\s*/g,' com ')
  .replace(/[;\n+:!?]|[.](?!\d)|,(?!\d)/g,' , ').replace(/[()"“”]/g,' ')
  .replace(/caf[ée] com leite|leite com caf[ée]/g,'café_com_leite').replace(/[áa]gua e sal/g,'água_e_sal');
 let ws=numbers(s.split(/\s+/).filter(Boolean));
 ws=ws.map(w=>{const d=deacc(w);return d==='e'||d==='com'||d==='mais'||d==='depois'?',':d==='ou'?'|':w}).filter(w=>!FILL.has(deacc(w)));
 // "sobremesa" sozinha não é alimento
 ws=ws.filter((w,i)=>!(deacc(w)==='sobremesa'&&!/^colher/.test(deacc(ws[i-1]==='de'?ws[i-2]||'':ws[i-1]||''))));
 const d=ws.map(deacc), out=[];let cur=null,alt=false;
 const flush=()=>{if(cur&&cur.w.length){
   if(!cur.food){const p=out[out.length-1]; // "arroz, 4 colheres": a medida é do alimento anterior
    if(cur.num&&p&&!p.num&&!cur.alt&&!p.alt){p.w.push(...cur.w);p.num=true}
    else if(cur.num&&cur.w.length>1)out.push(cur)}
   else out.push(cur)}cur=null};
 const add=(i)=>{cur=cur||{w:[],num:false,food:false,alt};cur.w.push(ws[i]);if(isNum(d[i]))cur.num=true;if(isFood(d,i))cur.food=true};
 for(let i=0;i<ws.length;i++){
  if(d[i]===','){flush();alt=false;continue}
  if(d[i]==='|'){flush();alt=true;continue}
  if(isNum(d[i])&&cur&&cur.food&&d[i-1]!=='de'){
   let j=i+1;while(j<ws.length&&d[j]!==','&&d[j]!=='|'&&!isNum(d[j])&&!isFood(d,j))j++;
   const food=j<ws.length&&isFood(d,j);
   if(!food){if(cur.num){flush();alt=false}}                 // só medida depois: "arroz 4 colheres"
   else if(!cur.num&&j>i+1&&!/^(de|da|do)$/.test(d[j-1])){    // "arroz 4 colheres feijão 1 concha"
    for(;i<j;i++)add(i);i--;flush();alt=false;continue}
   else{flush();alt=false}}
  if(d[i]==='salada'&&cur&&cur.food&&d[i-1]!=='de'){flush();alt=false} // "1 bife salada de alface"
  add(i)}
 flush();
 return out.map(x=>{let t=x.w.join(' ').replace(/_/g,' ').replace(/^(?:de|da|do|das|dos|a|o|as|os|no|na) /,'').replace(/ (?:de|da|do)$/,'');
  // "1 bife de 150 g de patinho", "2 copos de 200 ml de leite": vale a medida exata
  t=t.replace(/^(\d+(?:,\d+)?) (\S+) de (\d+(?:,\d+)?) (g|gr|gramas?|ml|mililitros?)(?: de)?(?: (.+))?$/,(m,a,u,b,un,r)=>`${str(val(a)*val(b))} ${un} de ${r||u}`);
  return {t,alt:x.alt}}).filter(x=>x.t.length>1);
}
// texto para procurar na tabela: tira o "sem açúcar", que casaria com açúcar
const calcTxt=t=>deacc(t).replace(/ sem (?:adicao de )?\S+/g,'').replace(/cafe com leite/g,'cafecomleite').replace(/agua e sal/g,'aguaesal');
const join=l=>l.map((x,i)=>(i?(x.alt?' ou ':', '):'')+x.t).join('');

// ===== Separar por refeição =====
const MRE=[['pl_1',/cafe da manha|desjejum/],['pl_2',/lanche d[ao] (?:meio da )?manha|colacao/],['pl_4',/lanche d[ae] tarde|cafe da tarde|merenda|lanche/],['pl_3',/almoco/],['pl_5',/jantar|janta/],['pl_6',/ceia|antes de dormir/]];
const MALL=new RegExp('(?:^|[^a-z])((?:(?:e|ai|dai|no|na|pro|pra|para|o|a|de|do) )*)('+MRE.map(m=>m[1].source).join('|')+')(?![a-z])','g');
function byMeal(text,def){
 const t=text.normalize('NFC'), d=deacc(t), r={};let last=def,pos=0,m;
 const put=(id,x)=>{const l=split(x);if(l.length)(r[id]=r[id]||[]).push(join(l))};
 MALL.lastIndex=0;
 while((m=MALL.exec(d))){put(last,t.slice(pos,m.index+1));last=MRE.find(x=>new RegExp('^(?:'+x[1].source+')$').test(m[2]))[0];pos=m.index+m[0].length}
 put(last,t.slice(pos));return r}

// ===== Tela =====
const nec=document.getElementById('s-nec');
nec.insertAdjacentHTML('afterend',`<section id="s-plano">
  <h2>Plano alimentar</h2>
  <p class="sub">Fale ou digite o que vai prescrever e o app calcula pela TACO e pela TBCA.</p>
  <div class="falar">
   <button type="button" class="mic" data-mic="pl_fala">${MIC}<span>Falar o plano</span></button>
   <p class="note">Exemplo: “café da manhã, 3 pães, 2 ovos e 1 copo de leite; almoço, 4 colheres de sopa de arroz e 1 concha de feijão”. Ao dizer o nome da refeição, cada alimento vai para o lugar certo.</p>
   <label class="f">Texto do plano<small>Aparece aqui enquanto você fala. Também dá para digitar ou usar o microfone do teclado.</small><textarea id="pl_fala"></textarea></label>
   <div class="btns"><button type="button" id="pl_por">Colocar nas refeições</button><button type="button" class="sec" id="pl_desf" hidden>Desfazer</button></div>
   <p class="note mst" id="pl_msg" role="status"></p>
   <p class="note">A voz é transcrita pelo serviço do próprio aparelho ou navegador (Apple ou Google) e pode passar pela internet: não fale o nome do paciente.</p>
  </div>
  <div class="meals">${MEALS.map(([id,l])=>`<div class="meal" id="bx_${id}"${id==='pl_0'?' hidden':''}><div class="mh"><label for="${id}">${l}</label><button type="button" class="sec mic mini" data-mic="${id}" aria-label="Falar: ${l}">${MIC}<span>Falar</span></button></div><textarea id="${id}"></textarea><div class="itens" id="it_${id}"></div></div>`).join('')}</div>
  <div id="planTot"></div>
</section>`);
document.querySelector('.nav a[href="#s-nec"]').insertAdjacentHTML('afterend','<a href="#s-plano">Plano alimentar</a>');
document.head.insertAdjacentHTML('beforeend',`<style>
.falar{background:var(--creme);border-radius:14px;padding:16px;margin-bottom:16px}
button.mic{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:10px 26px;font-size:17px}
button.mic.mini{min-height:44px;padding:6px 16px;font-size:14px}
button.mic.on{background:var(--tomate);border-color:var(--tomate);color:var(--cartao)}
@media(prefers-reduced-motion:no-preference){button.mic.on svg{animation:mic 1s ease-in-out infinite alternate}}
@keyframes mic{to{transform:scale(1.25)}}
.mh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;font-weight:600}
.mst{font-weight:700;color:var(--berinjela)}.mst:empty{display:none}
.it.alt{opacity:.75}
</style>`);

// ===== Colocar o texto nas refeições =====
let undo=null;
const say=t=>{$('pl_msg').textContent=t};
const fire=el=>{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
function place(text,def){
 const r=byMeal(text,def), ids=Object.keys(r);
 if(!ids.length)return false;
 undo=Object.fromEntries([...MEALS.map(m=>m[0]),'pl_fala'].map(id=>[id,$(id).value]));
 ids.forEach(id=>{const e=$(id);e.value=[e.value.trim(),...r[id]].filter(Boolean).join('\n')});
 $('pl_fala').value='';$('pl_desf').hidden=false;fire($('pl_fala'));
 say('Colocado em: '+ids.map(id=>MEALS.find(m=>m[0]===id)[1].toLowerCase()).join(', ')+'. Confira os alimentos e os gramas.');return true}
$('pl_por').addEventListener('click',()=>{if(!place($('pl_fala').value,'pl_0'))say('Fale ou escreva os alimentos primeiro.')});
$('pl_desf').addEventListener('click',()=>{if(!undo)return;for(const k in undo)$(k).value=undo[k];undo=null;$('pl_desf').hidden=true;fire($('pl_fala'));say('Desfeito.')});

// ===== Microfone =====
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const UA=navigator.userAgent, IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1), MOB=IOS||/Android/.test(UA);
let live=null, kb=!SR;
function keyboard(id,why){$(id).focus();$(id).scrollIntoView({block:'center'});
 say((why?why+' ':'')+(MOB?'Toque no campo de texto e use o microfone do teclado para falar.':'Digite o plano no campo de texto. Para falar, abra o app no Chrome, no Edge ou no Safari.')+(id==='pl_fala'?' Depois toque em “Colocar nas refeições”.':''))}
function ui(b,on,t){b.classList.toggle('on',on);b.querySelector('span').textContent=on?t:(b.dataset.mic==='pl_fala'?'Falar o plano':'Falar')}
function listen(b){
 const id=b.dataset.mic;
 if(kb){keyboard(id);return}
 const r=new SR(), base=$('pl_fala').value;let txt='',heard=false,err='',wd,done=false;
 r.lang='pt-BR';r.interimResults=true;r.maxAlternatives=1;r.continuous=!MOB; // no celular a escuta contínua repete frases
 const end=()=>{if(done)return;done=true;clearTimeout(wd);live=null;ui(b,false);
  if(txt.trim()){if(id==='pl_fala')$('pl_fala').value=base; // o ditado entra pelas refeições
   const all=(id==='pl_fala'&&base.trim()?base.trim()+', ':'')+txt;
   if(!place(all,id==='pl_fala'?'pl_0':id)){$('pl_fala').value=all;say('Ouvi “'+txt.trim()+'”, mas não reconheci alimentos. Corrija o texto e toque em “Colocar nas refeições”.')}
   return}
  if(id==='pl_fala')$('pl_fala').value=base;
  if(err==='not-allowed')say('O microfone está bloqueado. Libere o microfone para este site nos ajustes do navegador, ou toque no campo e use o microfone do teclado.');
  else if(err==='network')say('A transcrição precisa de internet. Conecte e tente de novo, ou digite o plano.');
  else if(err==='audio-capture')say('Não encontrei um microfone neste aparelho.');
  else if(err&&err!=='no-speech'&&err!=='aborted'){kb=true;keyboard(id,'O botão de áudio não funciona neste modo do aparelho.')}
  else say('Não ouvi nada. Toque no botão e fale de novo, ou toque no campo e use o microfone do teclado.')};
 r.onresult=e=>{heard=true;clearTimeout(wd);txt=[...e.results].map(x=>x[0].transcript.trim()).join(' ');
  if(id==='pl_fala')$('pl_fala').value=(base.trim()?base.trim()+', ':'')+txt;say('Ouvindo: '+txt)};
 r.onspeechstart=()=>{heard=true};
 r.onerror=e=>{err=e.error};r.onend=end;
 live={stop(){if(IOS)say('Para terminar, é só parar de falar.');else r.stop()}}; // no iOS, cortar a escuta trava as próximas (WebKit 321436)
 const go=()=>{if(done)return;ui(b,true,IOS?'Ouvindo…':'Parar');say(MOB?'Pode falar. Quando você parar, eu calculo.':'Pode falar. Toque em Parar quando terminar.');
  try{r.start()}catch(e){err='start';end();return}
  wd=setTimeout(()=>{if(heard)return;kb=IOS;try{r.abort()}catch(e){}
   if(IOS){done=true;live=null;ui(b,false);keyboard(id,'O microfone do app não respondeu.')}else end()},12000)};
 ui(b,true,'Aguarde…');
 // iOS 27: sem uma fala curta antes, a escuta pode ficar muda (WebKit 321436)
 if(IOS&&window.speechSynthesis){let ok=false;const once=()=>{if(!ok){ok=true;go()}};
  const u=new SpeechSynthesisUtterance('Pode falar');u.lang='pt-BR';u.onend=once;u.onerror=once;speechSynthesis.speak(u);setTimeout(once,2500)}
 else go();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mic]');if(!b)return;if(live){live.stop();return}listen(b)});

// ===== Cálculo =====
let A=null, P=null;
const NK=['kcal','ptn','cho','lip','fib','ca','na','fe'], zero=()=>Object.fromEntries(NK.map(k=>[k,0]));
function calc(){
 const {fmt,esc,fname,itemFrom,nutr}=A, OV=A.ov(), R=A.R(), T=zero(), meals=[];let n=0,miss=0;
 for(const [id,l] of MEALS){
  const M=zero(), rows=split($(id).value).map(({t,alt})=>{const key=id+'|'+t, it=itemFrom(calcTxt(t),OV[key]), nu=it.id?nutr(it):null;
   if(nu&&!alt){NK.forEach(k=>{M[k]+=nu[k];T[k]+=nu[k]});n++}if(!nu&&!it.skip)miss++;
   return {t,alt,key,it,nu}});
  if(id==='pl_0')$('bx_pl_0').hidden=!$(id).value.trim();
  meals.push({id,l,M,rows});
  $('it_'+id).innerHTML=rows.length?rows.map(({t,alt,key,it,nu})=>`<div class="it${alt?' alt':''}"><span class="src">${alt?'ou ':''}${esc(t)}</span>
   <select data-k="${esc(key)}" class="fsel" aria-label="Alimento na tabela">${it.cands.length?it.cands.map(c=>`<option value="${c}"${c===it.id?' selected':''}>${esc(fname(c,it.al))}</option>`).join(''):`<option value="">${esc(it.skip||'Não encontrado: escreva o nome de outro jeito')}</option>`}</select>
   <span class="gw"><input type="text" inputmode="decimal" class="gin" data-k="${esc(key)}" value="${it.g}" aria-label="Gramas">${it.est?'<small title="Medida estimada">≈</small>':''} g</span>
   <span class="nu">${nu?`${fmt(nu.kcal,0)} kcal · ${fmt(nu.ptn)} g ptn${alt?' · opção, não soma':''}`:'—'}</span></div>`).join('')
   +`<div class="mt2"><b>${fmt(M.kcal,0)} kcal</b> · ${fmt(M.ptn)} g proteína · ${fmt(M.cho,0)} g carboidrato · ${fmt(M.lip,0)} g gordura</div>`:'';
 }
 P={T,meals,n};
 if(!n){$('planTot').innerHTML=miss?'<p class="note">Nenhum alimento foi encontrado nas tabelas ainda.</p>':'';return}
 const N=R.nec, e=T.kcal||1, pc=x=>fmt(x/e*100,0)+'%', ad=(v,m)=>m?`<span class="note">${fmt(v/m*100,0)}% da meta (${fmt(m,0)})</span>`:'';
 const dif=N&&N.kcal?T.kcal-N.kcal:null;
 $('planTot').innerHTML=`<div class="tot"><div class="th">Total do plano por dia</div><div class="tg">
  <div><span>Energia</span><b>${fmt(T.kcal,0)} kcal</b>${ad(T.kcal,N&&N.kcal)}</div>
  <div><span>Proteína</span><b>${fmt(T.ptn,0)} g</b>${R.peso?`<span class="note">${fmt(T.ptn/R.peso,2)} g/kg</span>`:''}${ad(T.ptn,N&&N.ptn)}</div>
  <div><span>Carboidrato</span><b>${fmt(T.cho,0)} g</b><span class="note">${pc(T.cho*4)} das kcal</span></div>
  <div><span>Gordura</span><b>${fmt(T.lip,0)} g</b><span class="note">${pc(T.lip*9)} das kcal</span></div>
  <div><span>Fibra</span><b>${fmt(T.fib,0)} g</b></div><div><span>Cálcio</span><b>${fmt(T.ca,0)} mg</b></div>
  <div><span>Sódio dos alimentos</span><b>${fmt(T.na,0)} mg</b><span class="note">sem o sal de preparo</span></div><div><span>Ferro</span><b>${fmt(T.fe,1)} mg</b></div></div>
  ${dif==null?'<p class="note">Preencha a antropometria para comparar com a meta de energia e proteína.</p>':`<ul class="dl"><li class="${Math.abs(dif)<=N.kcal*.1?'k':'m'}">${Math.abs(dif)<=N.kcal*.1?'Energia dentro de 10% da meta.':dif<0?`Faltam ${fmt(-dif,0)} kcal para a meta.`:`O plano passa ${fmt(dif,0)} kcal da meta.`}</li></ul>`}
  ${miss?`<ul class="dl"><li class="w">${miss===1?'1 item não foi encontrado e não entrou':miss+' itens não foram encontrados e não entraram'} no total.</li></ul>`:''}
  <p class="note">Medidas com ≈ foram estimadas: confira os gramas. Itens depois de “ou” são opções de troca e não somam.</p></div>`;
}
function lines(){
 if(!P)return[];const {fmt}=A,R=A.R(),T=P.T,L=[];
 const ms=P.meals.filter(m=>m.rows.length);if(!ms.length)return L;
 L.push('','PLANO ALIMENTAR',...ms.map(m=>`- ${m.l}: ${join(m.rows)}${m.M.kcal?` (${fmt(m.M.kcal,0)} kcal)`:''}`));
 if(P.n)L.push(`- Total calculado: ${fmt(T.kcal,0)} kcal; proteína ${fmt(T.ptn,0)} g${R.peso?` (${fmt(T.ptn/R.peso,2)} g/kg)`:''}; carboidrato ${fmt(T.cho,0)} g; gordura ${fmt(T.lip,0)} g; fibra ${fmt(T.fib,0)} g`);
 return L}
window.PLANO={init(api){A=api},calc,lines,_split:split,_byMeal:byMeal};
})();
