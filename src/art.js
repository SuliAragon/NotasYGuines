const ink='#201f1e', paper='#fff6df'
const circle=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rays=(x,y,r,n,l)=>Array.from({length:n},(_,i)=>`<path transform="translate(${x} ${y}) rotate(${360*i/n})" d="M0 -${r}v-${l}"/>`).join('')
const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${ink}" d="M0-23Q2-2 17 0Q2 2 0 23Q-2 2-17 0Q-2-2 0-23"/>`
const reel=x=>`<g transform="translate(${x} 76)">${circle(-6,2,43)}${circle(0,0,43,paper)}${circle(0,0,5)}${Array.from({length:5},(_,i)=>`<g transform="rotate(${i*72})">${circle(0,-24,10)}</g>`).join('')}</g>`
const camera=`<g transform="rotate(-9 240 130)">
<path d="M221 173l-59 110h16l57-110m-1 0v110h13V173m0 0 45 110h18l-52-110" fill="${ink}"/>
${reel(189)}${reel(278)}
<rect x="149" y="106" width="157" height="84" rx="13" fill="${ink}"/>
<rect x="158" y="102" width="150" height="81" rx="10" fill="${paper}"/>
<rect x="169" y="110" width="130" height="65" rx="6" fill="${ink}"/>
<path fill="${ink}" d="M307 125h17l48-21v76l-48-22h-17zM147 121h-21v25h21z"/>
<path stroke="${paper}" d="M323 128v28m41-40v52m-183-48h25m-25 8h25m-25 8h25"/>
${circle(279,128,8,'#ff6446')}
<path d="M385 117l26-11m-25 32h37m-38 22 28 11" stroke-width="5"/>
</g>${star(92,100,1)}${star(115,66,.45)}${star(358,49,.65)}<path d="M157 144q-56 4-28 54t-84 68" stroke-width="5"/>`
const sound=`<g transform="rotate(12 240 125)">
<path d="M146 164C116 -12 357 -12 333 164" stroke-width="22"/>
<path d="M146 164C116 -12 357 -12 333 164" stroke="${paper}" stroke-width="11"/>
<path d="M151 94C174 11 301 8 328 91" stroke-width="24"/>
<path d="M151 88C174 7 301 7 328 85" stroke="${paper}" stroke-width="4"/>
${[1,-1].map(s=>`<g transform="translate(240 0) scale(${s} 1) rotate(-13 -75 168)">
<ellipse cx="-85" cy="170" rx="35" ry="43" fill="${ink}"/>
<rect x="-99" y="119" width="34" height="102" rx="16" fill="${paper}"/>
<rect x="-82" y="118" width="29" height="104" rx="14" fill="${ink}"/>
<path stroke="${paper}" stroke-width="2" d="M-65 129v81"/></g>`).join('')}
<path d="M171 216C177 253 279 209 268 285" stroke-width="5"/></g>
<path d="M77 106l22 10m-9-33 18 16m-40 33 24 1M366 113l26-16m-20 33 35-5m-38 23 25 6" stroke-width="5"/>
${star(110,194,.7)}${star(376,59,.8)}${star(350,197,.45)}`
const vision=`<g transform="rotate(-7 240 125)">
<path d="M90 128Q232-20 390 128Q243 270 90 128Z" fill="${paper}" stroke-width="7"/>
${circle(240,128,68)}<g stroke="#ffcc58" stroke-width="2">${rays(240,128,44,52,17)}</g>
${circle(223,108,16,paper)}${circle(255,141,7,paper)}
<path d="M240 38V9m-45 33-9-24m-33 42-19-24m-17 47L95 65m191-20 12-26m28 44 20-23m12 46 25-16M240 216v25m-48-34-12 25m-28-43-20 21m153-4 9 23m34-43 17 22" stroke-width="6"/>
</g>${star(66,94,.85)}${star(413,165,1)}${star(436,140,.4)}`
const landscape=`${circle(297,93,64,'#ff6a46')}<path fill="${paper}" d="M-5 212L144 46l101 107L361 75l135 134v59H-5Z"/><path fill="${ink}" d="M-5 212L144 46l-32 78 28-13-34 61 74-56 65 37 116-78-63 95 83-47 120 79v57H-5Z"/><path stroke="${paper}" stroke-width="5" d="M-5 232Q301 99 495 212M-5 252Q301 119 495 232"/>${star(62,65,.8)}`
const mic=`<g transform="rotate(13 240 130)"><path d="M240 202v75M168 126a72 80 0 0 0 144 0" stroke-width="15"/>
<rect x="184" y="23" width="112" height="156" rx="55" fill="${paper}"/>
<rect x="194" y="33" width="92" height="121" rx="44" fill="${ink}"/>
<path stroke="${paper}" stroke-width="6" d="M194 64h30m-30 17h30m-30 17h30m-30 17h30m32-51h30m-30 17h30m-30 17h30m-30 17h30"/></g>${star(119,96,1)}${star(373,135,.8)}`
const board=`<g transform="rotate(-8 240 125)"><rect x="132" y="92" width="216" height="133" rx="9" fill="${ink}"/>
<path stroke="${paper}" d="M145 135h190m-190 42h190m-129 0v36m70-36v36"/>
${[0,-16].map(a=>`<g transform="rotate(${a} 132 92)"><path fill="${ink}" d="M132 92h216v31H132Z"/><path stroke="${paper}" stroke-width="18" stroke-linecap="butt" d="M145 122l24-29m27 29 24-29m27 29 24-29m27 29 24-29"/></g>`).join('')}</g>${star(98,66,.8)}${star(393,95,1)}`
export const covers=[camera,sound,vision,landscape,mic,board].map((drawing,i)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250"><rect width="480" height="250" fill="${['#ff7357','#a8c9ea','#ffd061','#a8c8ae','#c5b5e5','#f8a899'][i]}"/><g stroke="${ink}" stroke-width="3.6" fill="none" stroke-linejoin="round" stroke-linecap="round">${drawing}</g><filter id="grain"><feTurbulence baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#grain)" opacity=".36" style="mix-blend-mode:multiply"/></svg>`))
