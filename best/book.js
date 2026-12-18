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
const w=words,L=a=>a?.[lang]||a?.[0]||'',base='/best/',{rows,reg}=await (await fetch(base+'data.json?v=4')).json()
// Twice the displacement from the alpha bounds to the cell center, in atlas pixels.
// One pair per portrait.
const centers=[
[-1, -4],
[0, -7],
[-1, -22],
[19, -21],
[-13, -10],
[-1, -6],
[5, -3],
[6, 22],
[-4, -4],
[-1, -16],
[-2, -16],
[-2, -14],
[-44, -4],
[-6, 6],
[1, -8],
[0, -3],
[-1, -2],
[-19, -10],
[-3, -4],
[0, -2],
[-1, -5],
[2, 0],
[-10, -16],
[-3, -25],
[-74, -22],
[-3, -4],
[-3, -3],
[16, -18],
[1, -26],
[-42, 0],
[1, -5],
[-53, -9],
[-1, -8],
[1, -7],
[-2, -12],
[4, -4],
[-7, -14],
[-14, -4],
[-4, -5],
[3, -1],
[14, -2],
[-3, -8],
[-11, -3],
[-7, -8],
[0, -8],
[3, 29],
[-42, -9],
[-17, -4],
[29, -2],
[-68, -10],
[-1, 0],
[0, -13],
[-8, -19],
[-29, -1],
[8, -2],
[-11, -6],
[-4, -3],
[-8, 0],
[-8, -2],
[-35, -26],
[3, 1],
[-9, -7],
[-16, -9],
[5, -23],
[20, -5],
[-7, -9],
[14, -7],
[1, 12],
[-7, -5],
[-3, -13],
[11, -6],
[-12, -6],
[1, -1],
[-34, -7],
[-9, 6],
[-26, -7],
[12, -9],
[3, -21],
[16, -2],
[-1, -6],
[-17, -21],
[-24, -18],
[1, 7],
[-19, -20],
[-11, -6],
[-5, -10],
[-18, 0],
[3, -5],
[-14, -13],
[-9, -15],
[12, -15],
[8, -15],
[-3, -14],
[-7, -7],
[-5, -4],
[-6, -6],
[-4, -5],
[-16, 1],
[-33, -9],
[-50, -27],
[-25, -16],
[-34, -29],
[-27, -14],
[-14, -1],
[-27, -12],
[-16, -20],
[-12, -23],
[-34, -24],
[-32, -19],
[-37, -16],
[-22, -11],
[-39, -11],
[-13, -20],
[-41, -12],
[-49, -4],
[-32, -17],
[-33, -10],
[-15, -16],
[-34, -26],
[-22, -17],
[-15, -23],
[-29, -39],
[-40, -42],
[-39, -29],
[-22, -48],
[-32, -41],
[-47, -35],
[-50, -38],
[-52, -26],
[-36, -30],
[-37, -35],
[-28, -6]
]
rows.forEach((x,i)=>x.i=i)
const $=s=>root.querySelector(s),num=i=>String(i).padStart(3,'0'),options=(a,first)=>'<option value="">'+first+'</option>'+a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join(''),select=(id,a,i)=>'<select id="'+id+'" aria-label="'+w[i]+'">'+options(a,w[i])+'</select>'
$('#indexBook').innerHTML=`<div class="tabs"><button aria-pressed="true">${w[0]}</button><button aria-pressed="false">${w[1]}</button><button>⌖ ${w[2]}</button></div>
<form><input type="search" aria-label="${w[3]}" placeholder="${w[3]}…">${select('regionBook',reg.map(L),6)}</form>
<div class="count"><span aria-live="polite"></span><button>↺ ${w[25]}</button></div><div class="folio"></div>
<dialog aria-label="${w[0]}"><button class="shut" aria-label="${w[26]}">×</button><div class="leaf"></div></dialog>`
const tabs=$('.tabs').children,form=$('form'),[query,region]=form.elements,box=$('dialog'),leaf=$('.leaf'),grid=$('.folio'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let bosses=false
const visible=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.style.backgroundImage='var(--art)'
  visible.unobserve(e.target)
 }
},{rootMargin:'400px'})
function render(){
 visible.disconnect()
 const list=rows.filter(x=>(x.q===6)===bosses&&norm(x.n).includes(norm(query.value.trim()))&&(region.value===''||x.r==region.value))
 $('.count span').textContent=list.length+' / '+(bosses?12:120)+'  ·  '+(L(reg[region.value])||w[+bosses])
 grid.innerHTML=list.map(x=>`<div class="entry q${x.q}" data-i="${x.i}"><span class="portrait"><i style="translate:${centers[x.i][0]*50/240}% ${centers[x.i][1]*50/225}%;--art:url(/best/hd${x.r}.webp);background-position:${x.i%11%4*100/3}% ${Math.floor(x.i%11/4)*50}%"></i></span><strong>${x.n}</strong></div>`).join('')||w[28]
 grid.querySelectorAll('i').forEach(el=>visible.observe(el))
}
function mode(b){bosses=b;form.reset();tabs[0].setAttribute('aria-pressed',!b);tabs[1].setAttribute('aria-pressed',b);render()}
tabs[0].onclick=()=>mode(false);tabs[1].onclick=()=>mode(true);form.oninput=render;form.onsubmit=e=>e.preventDefault();$('.count button').onclick=()=>mode(bosses)
$('.shut').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()}
tabs[2].onclick=()=>{
 leaf.innerHTML='<div class="atlas"><div>'+[[47,47],[18,37],[19,60],[47,31],[59,15],[37,9],[81,18],[80,34],[80,58],[17,18],[46,86],[79,85]].map(([a,b],i)=>`<button style="left:${a}%;top:${b}%" title="${L(reg[i])}" data-r="${i}">${i+1}</button>`).join('')+'</div><section><h2>'+w[2]+'</h2>'+reg.map((r,i)=>`<button data-r="${i}">${i+1} · ${L(r)}</button>`).join('')+'</section></div>'
 leaf.querySelectorAll('[data-r]').forEach(el=>el.onclick=()=>{form.reset();region.value=el.dataset.r;render();box.close()});box.showModal()
}
render()
})()
