(async()=>{
const root=document.querySelector('#codex'),lang=Math.max(0,'pt en es de fr ru ja'.split(' ').indexOf(document.documentElement.lang.slice(0,2)))
const words=[
'Criaturas|Guardiões de Maroven|Mapa|Buscar por nome|Raridade|Natureza|Região|Número|Vida|Ataque físico|Ataque mágico|Defesa física|Defesa mágica|Iniciativa|Comum|Incomum|Rara|Épica|Lendária|Primordial|Guardião|Comparar|Ataque|Suprema|Habilidades|Limpar|Fechar|Girar|Nenhum resultado|Ordenar|Em repouso',
'Creatures|Guardians of Maroven|Map|Search by name|Rarity|Nature|Region|Number|Health|Physical attack|Magic attack|Physical defense|Magic defense|Initiative|Common|Uncommon|Rare|Epic|Legendary|Primordial|Guardian|Compare|Attack|Ultimate|Skills|Reset|Close|Rotate|No results|Sort|Idle',
'Criaturas|Guardianes de Maroven|Mapa|Buscar por nombre|Rareza|Naturaleza|Región|Número|Vida|Ataque físico|Ataque mágico|Defensa física|Defensa mágica|Iniciativa|Común|Poco común|Rara|Épica|Legendaria|Primordial|Guardián|Comparar|Ataque|Definitiva|Habilidades|Limpiar|Cerrar|Girar|Sin resultados|Ordenar|Reposo',
'Kreaturen|Wächter von Maroven|Karte|Name suchen|Seltenheit|Natur|Region|Nummer|Leben|Physischer Angriff|Magischer Angriff|Physische Abwehr|Magische Abwehr|Initiative|Gewöhnlich|Ungewöhnlich|Selten|Episch|Legendär|Urzeitlich|Wächter|Vergleichen|Angriff|Ultimativ|Fähigkeiten|Zurücksetzen|Schließen|Drehen|Keine Treffer|Sortieren|Ruhe',
'Créatures|Gardiens de Maroven|Carte|Rechercher un nom|Rareté|Nature|Région|Numéro|Vie|Attaque physique|Attaque magique|Défense physique|Défense magique|Initiative|Commune|Peu commune|Rare|Épique|Légendaire|Primordiale|Gardien|Comparer|Attaque|Ultime|Compétences|Effacer|Fermer|Tourner|Aucun résultat|Trier|Repos',
'Существа|Стражи Маровена|Карта|Поиск по имени|Редкость|Природа|Регион|Номер|Здоровье|Физическая атака|Магическая атака|Физическая защита|Магическая защита|Инициатива|Обычная|Необычная|Редкая|Эпическая|Легендарная|Изначальная|Страж|Сравнить|Атака|Ульта|Навыки|Сбросить|Закрыть|Повернуть|Нет результатов|Сортировка|Покой',
'クリーチャー|マロヴェンの守護者|地図|名前で検索|レア度|性質|地域|番号|体力|物理攻撃|魔法攻撃|物理防御|魔法防御|行動順|コモン|アンコモン|レア|エピック|伝説|原初|守護者|比較|攻撃|必殺技|スキル|リセット|閉じる|回転|該当なし|並べ替え|待機'][lang].split('|')
const w=words,L=a=>a?.[lang]||a?.[0]||'',base='/best/',{rows,reg,nature}=await (await fetch(base+'data.json')).json()
rows.forEach((x,i)=>x.i=i)
const $=s=>root.querySelector(s),num=i=>String(i).padStart(3,'0'),options=(a,first)=>'<option value="">'+first+'</option>'+a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join(''),select=(id,a,i)=>'<select id="'+id+'" aria-label="'+w[i]+'">'+options(a,w[i])+'</select>'
$('#indexBook').innerHTML=`<div class="tabs"><button aria-pressed="true">${w[0]}</button><button aria-pressed="false">${w[1]}</button><button>⌖ ${w[2]}</button></div>
<form><input type="search" aria-label="${w[3]}" placeholder="${w[3]}…">${select('rare',w.slice(14,20),4)+select('typeBook',nature.map(L),5)+select('regionBook',reg.map(L),6)+select('sortBook',w.slice(8,14),29)}</form>
<div class="count"><span aria-live="polite"></span><button>↺ ${w[25]}</button></div><div class="folio"></div>
<dialog aria-label="${w[0]}"><button class="shut" aria-label="${w[26]}">×</button><div class="leaf"></div></dialog>`
const tabs=$('.tabs').children,form=$('form'),[query,rare,type,region,sort]=form.elements,box=$('dialog'),leaf=$('.leaf'),grid=$('.folio'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let bosses=false,timer
const visible=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.style.backgroundImage='var(--art)'
  visible.unobserve(e.target)
 }
},{rootMargin:'400px'})
function render(){
 visible.disconnect()
 const list=rows.filter(x=>(x.q===6)===bosses&&norm(x.n).includes(norm(query.value.trim()))&&(region.value===''||x.r==region.value)&&(rare.value===''||x.q==rare.value)&&(type.value===''||x.t==type.value))
 if(sort.value)list.sort((a,b)=>(b.b?.[sort.value]??-1)-(a.b?.[sort.value]??-1))
 $('.count span').textContent=list.length+' / '+(bosses?12:120)+'  ·  '+(L(reg[region.value])||w[+bosses])
 grid.innerHTML=list.map(x=>`<button class="entry q${x.q}" data-i="${x.i}"><small>№ ${num(x.i+1)} <b>${x.b&&sort.value?x.b[sort.value]:x.q>=4?'◆':'✧'}</b></small><i style="--art:url(/best/hd${x.r}.webp);background-position:${x.i%11%4*100/3}% ${Math.floor(x.i%11/4)*50}%"></i><strong>${x.n}</strong>${w[14+x.q]}</button>`).join('')||w[28]
 grid.querySelectorAll('i').forEach(el=>visible.observe(el))
}
function mode(b){bosses=b;form.reset();rare.hidden=type.hidden=sort.hidden=b;tabs[0].setAttribute('aria-pressed',!b);tabs[1].setAttribute('aria-pressed',b);render()}
tabs[0].onclick=()=>mode(false);tabs[1].onclick=()=>mode(true);form.oninput=render;form.onsubmit=e=>e.preventDefault();$('.count button').onclick=()=>mode(bosses)
$('.shut').onclick=()=>box.close();box.onclose=()=>clearInterval(timer);box.onclick=e=>{if(e.target===box)box.close()}
tabs[2].onclick=()=>{
 leaf.innerHTML='<div class="atlas"><div>'+[[47,47],[18,37],[19,60],[47,31],[59,15],[37,9],[81,18],[80,34],[80,58],[17,18],[46,86],[79,85]].map(([a,b],i)=>`<button style="left:${a}%;top:${b}%" title="${L(reg[i])}" data-r="${i}">${i+1}</button>`).join('')+'</div><section><h2>'+w[2]+'</h2>'+reg.map((r,i)=>`<button data-r="${i}">${i+1} · ${L(r)}</button>`).join('')+'</section></div>'
 leaf.querySelectorAll('[data-r]').forEach(el=>el.onclick=()=>{form.reset();region.value=el.dataset.r;render();box.close()});box.showModal()
}
grid.onclick=e=>{
 const x=rows[e.target.closest('[data-i]')?.dataset.i];if(!x)return
 const others=rows.filter(y=>y.b&&x!==y)
 leaf.innerHTML=`<div class="record q${x.q}"><div class="stage" style="background-image:linear-gradient(#150e2055,#100b1c55 55%,#110e1d),url(/best/r${x.r}.webp)"><i></i><div><button aria-label="${w[27]} −">↶</button>${x.b?[30,22,23].map(a=>'<button>'+w[a]+'</button>').join(''):''}<button aria-label="${w[27]} +">↷</button></div></div>
<section><small>№ ${num(x.i+1)} · ${w[14+x.q]} ${x.t!=null?' · '+L(nature[x.t]):''}</small><h2>${x.n}</h2><em>⌖ ${L(reg[x.r])}</em><p>${L(x.l)}</p>${x.b?select('compareBook',others.map(y=>y.n),21)+'<div class="bars"></div><h3>'+w[24]+'</h3><div class="spells">'+x.s.map((s,j)=>`<span><i style="background-image:url(/best/i${x.r}.webp);background-position:${j*100/7}% ${x.i%11*100/7}%"></i>${L(s)}</span>`).join('')+'</div>':''}</section></div>`
 const sprite=$('.stage i'),controls=$('.stage div').children
 // Draw only the selected cell. Upsampling the whole atlas can bleed adjacent poses.
 const atlas=new Image(), surface=document.createElement('canvas')
 surface.width=320;surface.height=300
 const ctx=surface.getContext('2d',{willReadFrequently:true}), poses=new Map()
 let dir=1,current=1
 function frame(f){
  current=f
  if(!atlas.naturalWidth)return
  if(poses.has(f)){ctx.putImageData(poses.get(f),0,0);return}
  ctx.clearRect(0,0,320,300)
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  ctx.drawImage(atlas,(f%6)*160,Math.floor(f/6)*150,160,150,0,0,320,300)
  const pixels=ctx.getImageData(0,0,320,300),out=pixels.data,src=out.slice(),stride=1280
  // Restore local contrast only on opaque interiors, keeping soft alpha edges.
  if(x.b)for(let y=2;y<298;y++)for(let col=2;col<318;col++){
   const k=y*stride+col*4
   if(src[k+3]<245||src[k-1]<245||src[k+7]<245||src[k-stride+3]<245||src[k+stride+3]<245)continue
   for(let c=k;c<k+3;c++){
    const diff=src[c]-(src[c-8]+src[c+8]+src[c-2*stride]+src[c+2*stride])/4
    out[c]=src[c]+Math.max(-26,Math.min(26,diff*1.65))
   }
  }
  ctx.putImageData(pixels,0,0)
  poses.set(f,pixels)
 }
 atlas.onload=()=>{if(sprite.isConnected){sprite.append(surface);frame(current)}}
 atlas.src='/best/'+num(x.i)+'.webp'
 function rotate(d){clearInterval(timer);dir=(dir+d+8)%8;frame(dir)}
 function play(a){clearInterval(timer);let j=0;const seq=a===0?[1,8,9,10,11,1]:Array.from({length:6},(_,i)=>6+6*a+i);timer=setInterval(()=>{frame(seq[j++]);if(j===6){j=0;if(a)rotate(0)}},a?145:210)}
 controls[0].onclick=()=>rotate(-1);controls[controls.length-1].onclick=()=>rotate(1);rotate(0)
 if(x.b){
  for(let j=0;j<3;j++)controls[j+1].onclick=()=>play(j)
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)play(0)
  const cmp=$('#compareBook')
  cmp.onchange=()=>{const y=others[cmp.value];$('.bars').innerHTML=x.b.map((v,i)=>`<div>${w[8+i]}<b>${v}${y?' / '+y.b[i]:''}</b><u style="--v:${100*v/Math.max(...rows.map(z=>z.b?.[i]||0))}%"></u></div>`).join('')};cmp.onchange()
 }
 box.showModal();box.scrollTop=0
}
render()
})()
