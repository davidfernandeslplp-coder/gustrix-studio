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
// Twice the displacement from the alpha bounds to the cell center, in atlas pixels.
// First pair is the thumbnail, followed by eight directions in sprite order.
const centers=[
[-1, -4, 0, -2, 0, -2, -1, -1, 0, -3, -1, -5, 0, -4, -1, -5, -1, 0],
[0, -7, 0, -4, 1, -4, 0, -4, 0, -4, -1, -4, 2, -4, 1, -5, 2, -4],
[-1, -22, 0, -14, 0, -14, -8, -14, 0, -13, 0, -14, -1, -13, 7, -14, 0, -14],
[19, -21, -2, -11, 13, -13, 17, -22, 2, -5, -1, -5, -5, -7, -17, -25, -16, -12],
[-13, -10, -12, -6, -8, -6, -5, -8, -10, -9, -12, -6, -15, -9, -19, -7, -17, -6],
[-1, -6, 2, -4, 0, -3, 1, -4, -1, -1, 1, -1, 6, -3, 1, -4, 3, -3],
[5, -3, 3, -3, 4, -2, 7, -2, 2, -2, 6, -3, 7, -3, 2, -2, 5, -2],
[6, 22, 5, 16, 5, 15, 7, 16, 2, 17, 5, 14, 7, 17, 3, 16, 5, 17],
[-4, -4, -2, -2, -2, -2, 1, -3, -3, -1, -2, -2, 1, -2, -2, -4, -1, -6],
[-1, -16, 0, -12, 0, -10, -2, -11, 1, -9, 0, -12, 1, -11, 0, -11, 0, -11],
[-2, -16, -1, -11, -1, -10, -1, -7, -1, -10, -1, -11, -2, -10, -1, -8, -1, -11],
[-2, -14, 1, -11, 0, -9, 0, -9, 1, -11, 1, -9, 1, -6, 1, -9, -1, -11],
[-44, -4, 23, 10, -29, -2, 4, -37, 8, -3, -24, -9, -9, -22, 15, -31, 42, -2],
[-6, 6, -8, 0, -3, 5, 3, -8, -27, -8, -5, -8, 52, -8, 23, -8, 6, 8],
[1, -8, 0, -4, 1, -5, 0, -2, 0, -7, 0, -1, 0, 0, 0, -1, 0, -12],
[0, -3, 0, 1, 1, -1, 0, -1, 1, 1, 0, -1, 1, 1, 1, -1, 1, -1],
[-1, -2, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 0, -1, 0],
[-19, -10, -6, -6, -12, -6, -4, -6, -15, -6, -11, -6, 4, -6, -9, -6, 2, -6],
[-3, -4, -1, -2, -1, -2, -1, -2, -1, -2, 0, -2, 0, -2, -1, -2, 0, -2],
[0, -2, 1, -1, 1, -1, 0, -1, 0, -1, 0, -1, 1, -1, 1, -1, 0, -1],
[-1, -5, 0, -2, 0, -2, 1, -2, 0, -2, 0, -2, 0, -2, 0, -2, 1, -2],
[2, 0, 1, 1, 2, 1, 2, -8, 1, -3, 1, -1, 2, -1, 1, -7, 1, 1],
[-10, -16, -6, -8, -6, -10, -6, -12, -6, -17, -6, -17, -5, -15, -6, -9, -6, -7],
[-3, -25, -1, 0, -1, -16, -1, -29, -2, -22, -1, -23, -2, -15, -1, -30, -1, -14],
[-74, -22, 0, -16, -49, -14, -44, -4, -59, -19, 0, -23, 47, -10, 41, -1, 39, -16],
[-3, -4, -2, -5, -1, -2, 0, 0, -1, -5, -2, -7, -1, -5, -1, -1, 0, -4],
[-3, -3, -1, -1, -1, -1, 0, -11, -1, -1, 0, 0, -1, -5, 0, -11, -1, -1],
[16, -18, 11, -12, 11, -11, 11, -12, 11, -11, 11, -11, 11, -11, 11, -12, 11, -12],
[1, -26, 0, -9, 1, -17, 0, -19, 0, -15, 2, 0, 0, -15, 0, -23, 1, -14],
[-42, 0, 5, 13, -28, 1, -42, -7, -46, -6, 8, -16, 52, -12, 42, -6, 26, -3],
[1, -5, 1, 0, 1, -2, 0, -4, 1, -2, 0, -2, 2, -3, 1, -4, 0, 0],
[-53, -9, -9, 0, -35, -5, -22, -7, -15, -6, -9, -3, -8, -5, 21, -5, -3, -2],
[-1, -8, -2, -3, 0, -5, -1, -7, 0, -8, 0, -5, 0, -7, 0, -8, -1, -3],
[1, -7, 2, -4, 2, -4, -1, -4, 2, -5, 2, -5, 1, -6, 1, -5, 2, -4],
[-2, -12, 1, -7, -1, -8, 0, -9, 1, -9, 1, -10, -1, -7, -1, -8, 1, -5],
[4, -4, 4, -4, 4, -2, 3, -6, 4, -4, 5, -5, 3, 0, 4, -5, 3, -5],
[-7, -14, -4, -12, -4, -9, -4, -9, -5, -6, -5, -1, -3, -7, -5, -9, -5, -11],
[-14, -4, 7, -8, -9, -2, -13, -13, 6, -8, 9, -14, 18, -10, 26, -15, 28, -6],
[-4, -5, 0, -1, -2, -2, -2, -6, 1, -2, -1, 3, 0, 0, 0, -6, -1, 0],
[3, -1, 5, -1, 3, 0, 5, -3, 3, 0, 4, 2, 5, 0, 4, -3, 3, 0],
[14, -2, 10, 1, 10, 0, 10, 1, 11, 0, 10, 1, 10, 1, 11, 1, 9, 1],
[-3, -8, -7, -4, -1, -4, 0, 3, 16, -4, 0, -6, -7, -3, -5, 6, -7, -6],
[-11, -3, -5, -1, -6, -2, -5, -2, 15, -1, -4, -1, -25, -2, -4, -2, -4, -2],
[-7, -8, -3, -6, -4, -4, -4, -5, -4, -4, -5, -5, -4, -3, -5, -5, -5, -4],
[0, -8, -1, -4, 1, -4, 1, -8, 0, -3, -1, 1, 0, -2, 2, -8, 1, -1],
[3, 29, 7, 14, 3, 20, -19, 14, 2, 7, 7, -12, 12, 7, 34, 14, 12, 20],
[-42, -9, 0, 3, -27, -5, -29, -13, -28, -8, 0, -2, 28, -9, 29, -12, 27, -4],
[-17, -4, -1, -5, -11, -2, -9, -6, 5, -3, -1, 1, -5, -3, 9, -6, 11, -2],
[29, -2, 2, -2, 20, -1, 1, -7, -7, -5, 1, -2, 7, -5, -1, -7, -20, -1],
[-68, -10, 1, -6, -44, -6, -30, -4, -42, -6, 1, -2, 41, -6, 30, -4, 44, -6],
[-1, 0, -1, 4, 0, 0, 0, 3, -1, 4, 0, 4, 1, 4, 0, 3, 0, 0],
[0, -13, -1, -7, 0, -7, 2, -20, 3, -8, 0, -28, -3, -8, -3, -20, 0, -7],
[-8, -19, -17, -13, -5, -12, -8, -14, -9, -14, 9, -13, -7, -13, 8, -14, -11, -13],
[-29, -1, 0, 5, -18, 0, -7, 4, -10, 7, -1, -1, 10, 7, 7, 4, 18, 0],
[8, -2, 0, 6, 6, -1, 0, -11, -2, -11, 2, -6, 2, -11, 0, -11, -6, -1],
[-11, -6, 0, -2, -6, -3, 5, -1, -9, -4, 0, -1, 9, -4, -6, -1, 6, -3],
[-4, -3, 0, 0, -3, -1, -8, 0, 3, 0, 1, 1, -3, 0, 8, 0, 2, -1],
[-8, 0, 2, -2, -5, 0, -3, -3, 1, -5, 0, -8, -1, -5, 3, -3, 4, 0],
[-8, -2, 1, 1, -5, -1, -7, -5, 1, -5, 1, -3, -1, -5, 7, -5, 5, -1],
[-35, -26, 14, -17, -23, -17, -5, -20, 13, -5, 8, -23, 5, -5, 24, -21, 41, -17],
[3, 1, -8, -10, 3, 1, 9, 2, -7, 2, -8, 0, -9, 3, -22, 3, 1, 0],
[-9, -7, 7, 0, -5, -4, -2, -4, -3, -3, -2, -1, 3, -3, 2, -4, 5, -4],
[-16, -9, -11, -8, -9, -5, -12, -9, -9, -7, -10, -3, -7, -2, -10, -11, -12, -3],
[5, -23, -2, 1, 5, -15, 7, -34, 1, -3, -1, 8, -2, -2, -8, -33, -5, -15],
[20, -5, -3, -8, 15, -3, 0, -12, 8, -8, 13, -8, 18, -13, 21, -7, 5, -6],
[-7, -9, -5, -1, -4, -5, -10, -7, -13, -4, -4, -8, 3, -4, 0, -7, -6, -5],
[14, -7, 1, -2, 9, -4, 4, -9, 0, -10, -3, -3, 0, -10, -4, -9, -10, -4],
[1, 12, -3, 7, 1, 9, -3, 9, -7, 11, -4, -8, 7, 11, 3, 9, -1, 9],
[-7, -5, 1, -3, -4, -3, -5, -3, -5, -3, 4, -1, 5, -3, 5, -3, 4, -3],
[-3, -13, -1, -5, -1, -7, 5, -7, -4, 3, -1, 0, 4, 3, -6, -7, 1, -7],
[11, -6, -1, -1, 8, -3, 9, -2, -8, -1, 1, 0, 8, -1, -9, -2, -8, -3],
[-12, -6, 7, -7, -8, -4, 3, 0, -10, 0, -5, -7, 19, 0, 6, 0, 16, -4],
[1, -1, 2, 4, 2, -1, 3, -8, 2, -8, -2, 4, -2, -8, -3, -8, -2, -1],
[-34, -7, -2, -1, -22, -4, -29, -5, -13, -2, -2, -2, 13, -2, 29, -5, 22, -4],
[-9, 6, -10, 7, -5, 5, -7, 7, -15, 5, -11, 7, -3, 5, -11, 7, -13, 5],
[-26, -7, -10, -9, -17, -4, -22, -4, 3, -6, -10, -6, -20, -6, 4, -4, 0, -4],
[12, -9, -2, -2, 10, -6, 12, -5, 6, -3, 0, -4, -6, -3, -12, -5, -10, -6],
[3, -21, -2, 0, 2, -13, -5, -20, -5, -8, 2, 3, 5, -8, 5, -20, -3, -13],
[16, -2, 0, 3, 11, -1, 5, -3, -2, 0, 1, 4, 2, 0, -5, -3, -11, -1],
[-1, -6, -2, 0, 0, -3, 4, -5, 0, -9, -2, 0, 0, -9, -4, -5, 0, -3],
[-17, -21, -16, -11, -10, -13, -5, -27, -18, -18, -16, -9, -11, -18, -23, -27, -18, -13],
[-24, -18, -19, -10, -15, -12, -27, -14, -21, -13, -18, -12, -19, -13, -12, -14, -24, -12],
[1, 7, -8, 5, 1, 5, 1, 6, -8, 4, -10, 4, -10, 4, -19, 6, -19, 5],
[-19, -20, -20, -19, -12, -13, -11, -16, -5, -18, -20, -19, -35, -18, -29, -16, -28, -13],
[-11, -6, -10, -4, -7, -4, -12, -4, -13, -4, -11, -5, -4, -4, -5, -4, -10, -4],
[-5, -10, -6, -5, -3, -6, -9, -23, -11, -8, -7, -2, -1, -8, -3, -23, -9, -6],
[-18, 0, -14, 5, -12, 1, -14, 3, -14, 3, -13, 3, -7, 4, -8, 3, -8, 1],
[3, -5, 0, 0, 3, -2, -5, -12, -5, -3, 0, -1, 5, -3, 5, -12, -3, -2],
[-14, -13, -12, -8, -9, -8, -13, -8, -14, -8, -12, -7, -10, -8, -11, -8, -15, -8],
[-9, -15, 0, -11, -5, -9, 15, -11, 8, -10, 0, -11, -8, -10, -16, -11, 4, -9],
[12, -15, -2, -10, 8, -9, 25, -12, 11, -12, 2, -11, -11, -12, -25, -12, -9, -9],
[8, -15, -1, -10, 6, -9, 2, -11, 2, -11, 0, -10, -2, -11, -3, -11, -6, -9],
[-3, -14, -9, -8, -1, -9, -11, -7, -2, -8, -9, -9, -16, -8, -7, -7, -18, -9],
[-7, -7, -2, -3, -4, -3, -6, -3, -3, -3, 0, -3, 3, -3, 6, -3, 4, -3],
[-5, -4, -7, -1, -2, -2, -16, 0, -1, 0, -7, 0, -10, 0, 6, 0, -9, -2],
[-6, -6, -10, -6, -3, -3, -7, 1, 2, -5, -11, -2, -20, -5, -11, 1, -13, -3],
[-4, -5, -1, -2, -3, -3, -5, -3, 7, -3, -1, -2, -7, -3, 5, -3, 2, -3],
[-16, 1, -1, 1, -10, 2, -3, 4, -11, 1, -5, -8, 9, 1, 6, 2, 16, 1],
[-33, -9, -24, -4, -22, -5, -25, -7, -21, -6, -23, -5, -26, -6, -22, -7, -26, -5],
[-50, -27, -33, -18, -32, -17, -31, -17, -32, -16, -32, -16, -31, -16, -32, -17, -32, -17],
[-25, -16, -16, -10, -16, -10, -15, -9, -15, -9, -15, -10, -15, -9, -16, -9, -14, -8],
[-34, -29, -21, -19, -21, -19, -19, -20, -21, -19, -19, -19, -20, -18, -21, -20, -20, -20],
[-27, -14, -7, -5, -18, -9, 8, -12, -1, -7, -9, -8, -16, -4, -12, -12, -2, -7],
[-14, -1, -15, -2, -9, 0, -10, -4, -5, -4, -15, -2, -28, -4, -36, -4, -25, -4],
[-27, -12, -3, -6, -18, -7, -30, -5, -44, -7, -1, -7, 36, -5, 20, -6, 10, -6],
[-16, -20, -10, -11, -10, -13, -25, -13, -1, -13, -7, -13, -12, -13, -3, -12, -12, -13],
[-12, -23, -10, -14, -7, -15, -7, -16, -13, -15, -10, -16, -7, -14, -23, -14, -5, -16],
[-34, -24, -18, -13, -21, -15, -23, -12, -19, -12, -20, -12, -23, -14, -19, -13, -23, -14],
[-32, -19, -25, -11, -20, -12, -27, -11, -26, -12, -24, -9, -27, -12, -20, -11, -26, -12],
[-37, -16, -24, -10, -23, -10, -24, -10, -23, -8, -24, -9, -24, -8, -23, -8, -23, -10],
[-22, -11, -20, -7, -14, -7, -26, -4, -28, -7, -20, -8, -13, -6, -13, -6, -25, -7],
[-39, -11, -25, -7, -25, -7, -24, -5, -24, -6, -26, -5, -25, -5, -25, -6, -25, -7],
[-13, -20, -20, -20, -8, -13, -3, 5, -4, 5, -19, 2, -29, 5, -36, 5, -30, -11],
[-41, -12, -26, -9, -27, -8, -25, -8, -25, -8, -25, -8, -26, -8, -26, -9, -26, -7],
[-49, -4, -34, -1, -31, -2, -32, -1, -32, -3, -31, -1, -34, -1, -33, -3, -32, -2],
[-32, -17, -16, -11, -21, -11, -10, -11, -18, -9, -15, -11, -14, -10, -20, -11, -11, -10],
[-33, -10, -10, -7, -21, -6, -18, -6, -16, -7, -12, -6, -3, -7, 1, -6, -1, -6],
[-15, -16, -17, -11, -9, -10, 12, -11, 17, -9, -8, -9, -21, -9, -32, -9, -13, -11],
[-34, -26, -20, -19, -22, -17, -20, -19, -19, -17, -20, -17, -20, -26, -23, -17, -22, -17],
[-22, -17, -19, -11, -14, -10, -12, -10, -22, -10, -20, -11, -18, -10, -31, -11, -26, -11],
[-15, -23, -7, -14, -9, -14, -8, -19, -7, -14, -8, -14, -4, -14, -5, -18, 0, -14],
[-29, -39, -19, -25, -19, -25, -18, -25, -19, -25, -18, -25, -19, -25, -19, -25, -18, -25],
[-40, -42, -27, -26, -25, -27, -26, -29, -27, -29, -26, -27, -24, -28, -24, -29, -26, -28],
[-39, -29, 0, -27, -26, -19, -50, -17, -52, -17, 0, -27, 55, -17, 49, -17, 35, -20],
[-22, -48, -13, -30, -15, -30, -13, -30, -15, -29, -15, -29, -14, -31, -13, -30, -14, -29],
[-32, -41, -21, -26, -20, -27, -21, -27, -20, -27, -19, -25, -19, -26, -21, -25, -20, -27],
[-47, -35, -31, -22, -31, -23, -31, -23, -30, -20, -30, -23, -31, -20, -30, -23, -31, -23],
[-50, -38, -33, -25, -33, -25, -31, -25, -33, -25, -32, -25, -33, -25, -31, -23, -33, -25],
[-52, -26, -10, -17, -34, -17, -34, -16, -38, -16, -8, -16, 24, -17, 30, -16, 23, -17],
[-36, -30, -25, -21, -24, -19, -27, -21, -23, -19, -24, -21, -23, -19, -27, -21, -24, -19],
[-37, -35, -23, -22, -23, -23, -23, -23, -23, -22, -23, -23, -24, -23, -23, -22, -24, -22],
[-28, -6, 1, -2, -17, -3, -28, -2, -28, -1, -1, -22, 18, -2, 21, -2, 16, -2]
]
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
 grid.innerHTML=list.map(x=>`<button class="entry q${x.q}" data-i="${x.i}"><small>№ ${num(x.i+1)} <b>${x.b&&sort.value?x.b[sort.value]:x.q>=4?'◆':'✧'}</b></small><span class="portrait"><i style="translate:${centers[x.i][0]*50/240}% ${centers[x.i][1]*50/225}%;--art:url(/best/hd${x.r}.webp);background-position:${x.i%11%4*100/3}% ${Math.floor(x.i%11/4)*50}%"></i></span><strong>${x.n}</strong>${w[14+x.q]}</button>`).join('')||w[28]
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
  // Keep a fixed origin throughout each action so the attack can travel.
  const offset=centers[x.i],pair=2+2*(f<8?f:1)
  surface.style.translate=offset[pair]*100/320+'% '+offset[pair+1]*100/300+'%'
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
