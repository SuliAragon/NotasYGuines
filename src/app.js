import {createIcons, Sun,Moon,CircleHelp,Download,Upload,FileJson,Library,Star,Trash2,Plus,Search,Clapperboard,StickyNote,ArrowDownWideNarrow,ChevronDown,LayoutGrid,List,Ellipsis,ArrowLeft,Image,Video,Bold,Italic,Heading2,ListOrdered,Link,Undo2,Redo2,X,Eye,Pencil,RotateCcw} from 'lucide'
import DOMPurify from 'dompurify'
import {covers} from './art'
import {examples} from './examples'

const icons=()=>createIcons({icons:{Sun,Moon,CircleHelp,Download,Upload,FileJson,Library,Star,Trash2,Plus,Search,Clapperboard,StickyNote,ArrowDownWideNarrow,ChevronDown,LayoutGrid,List,Ellipsis,ArrowLeft,Image,Video,Bold,Italic,Heading2,ListOrdered,Link,Undo2,Redo2,X,Eye,Pencil,RotateCcw}})
const $=id=>document.getElementById(id)
const icon=name=>`<i data-lucide="${name}"></i>`
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const plain=html=>new DOMParser().parseFromString(html.replace(/<\/(p|div|h2|li)>/gi,' '),'text/html').body.textContent.trim()
const clean=html=>DOMPurify.sanitize(html,{ALLOWED_TAGS:['p','div','br','strong','em','b','i','ul','ol','li','h2','a','figure'],ALLOWED_ATTR:['href','data-file','data-youtube'],ALLOW_DATA_ATTR:false,ADD_URI_SAFE_ATTR:['data-file','data-youtube'],ALLOWED_URI_REGEXP:/^https?:/i})
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let db,entries=[],section='Biblioteca',filter=0,current,reading=false,timer,revision=0
const body=$('body'),title=$('title'),dialog=document.querySelector('dialog')
const urls=new Map()
function url(blob){
 if(!urls.has(blob)) urls.set(blob,URL.createObjectURL(blob))
 return urls.get(blob)
}
function release(){urls.forEach(u=>URL.revokeObjectURL(u));urls.clear()}
function write(items,remove=false){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('entries','readwrite')
  tx.oncomplete=resolve
  tx.onabort=()=>reject(tx.error)
  const store=tx.objectStore('entries')
  for(const item of items) remove?store.delete(item.id):store.put(item)
 })
}
function init(){
 icons()
 const req=indexedDB.open('toma:'+import.meta.env.BASE_URL,1)
 req.onupgradeneeded=()=>{
  const store=req.result.createObjectStore('entries',{keyPath:'id'})
  examples.forEach(item=>store.add(item))
 }
 req.onerror=()=>alert('No se puede abrir el almacenamiento local. Comprueba los permisos del navegador.')
 req.onsuccess=()=>{
  db=req.result
  const all=db.transaction('entries').objectStore('entries').getAll()
  all.onsuccess=()=>{entries=all.result;render()}
 }
}
function modal(label,html,action){
 $('prompt').textContent=label
 $('options').innerHTML=html
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  dialog.close()
  if(e.submitter?.value!=='cancel')action(e.submitter?.value)
 }
 icons()
 dialog.showModal()
}
const button=(name,value='',cls='')=>`<button value="${value}" class="${cls}">${name}</button>`
function pick(accept,callback){
 const file=$('file')
 file.accept=accept
 file.value=''
 file.onchange=()=>{if(file.files[0])callback(file.files[0])}
 file.click()
}
function syncTheme(){
 const dark=document.documentElement.dataset.theme==='dark'
 $('theme').title=dark?'Activar modo claro':'Activar modo oscuro'
 $('theme').setAttribute('aria-label',$('theme').title)
 $('theme').innerHTML=icon(dark?'sun':'moon')
 icons()
}
syncTheme()
$('theme').onclick=()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark'
 document.documentElement.dataset.theme=next
 localStorage.setItem('toma-theme',next)
 syncTheme()
}
function render(){
 const guide=section==='Cómo usarlo'
 $('guide').hidden=!guide
 for(const el of document.querySelectorAll('.filters,.utilities,#cards'))el.hidden=guide

 release()
 $('heading').textContent=section==='Biblioteca'?'Mi biblioteca':section
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===section))
 document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',+b.dataset.filter===filter))
 if(guide)return
 const list=$('cards').classList.contains('list')
 $('list').classList.toggle('active',list)
 $('grid').classList.toggle('active',!list)
 const sort=$('sort').selectedIndex
 $('sortText').textContent=$('sort').value
 const q=normalize($('query').value.trim())
 const found=entries.filter(e=>(section==='Papelera' ? e.trash : !e.trash && (section!=='Favoritos'||e.star))&&(!filter||e.type===['','Guion','Nota'][filter])&&normalize(e.title+' '+plain(e.html)).includes(q))
 found.sort((a,b)=>sort===2?a.title.localeCompare(b.title,'es'):(a.date-b.date)*(sort?1:-1))
 $('cards').innerHTML=found.map((e,i)=>{
  const note=e.type==='Nota'
  const date=new Date(e.date).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'})
  const src=e.files[e.cover]?url(e.files[e.cover]):covers[e.cover]
  return `<div class="card" tabindex="0" data-i="${i}"><img class="art" alt="" src="${src}"><div class="info"><div class="meta"><span class="tag ${note?'note':''}">${icon(note?'sticky-note':'clapperboard')}${e.type}</span><time>${date}</time><button title="${e.star?'Quitar de favoritos':'Añadir a favoritos'}" class="star ${e.star?'on':''}">${icon('star')}</button><button class="more" title="Más opciones">${icon('ellipsis')}</button></div><h2>${escape(e.title||'Sin título')}</h2><p>${escape(plain(e.html.split(/<h2>/i)[0]||e.html).slice(0,200)||'Sin contenido')}</p></div></div>`
 }).join('')||`<div class="empty"><h2>${q||filter?'No hay coincidencias':section==='Favoritos'?'Aún no tienes favoritos':section==='Papelera'?'La papelera está vacía':'Crea tu primera entrada'}</h2></div>`
 icons()
 document.querySelectorAll('.card').forEach(card=>{
  const e=found[card.dataset.i]
  card.onkeydown=ev=>{if(ev.key==='Enter'&&ev.target===card)card.click()}
  card.onclick=ev=>{
   if(ev.target.closest('.star'))change(e,{star:!e.star})
   else if(ev.target.closest('.more')){ev.stopPropagation();menu(card,e)}
   else if(!ev.target.closest('.menu'))openEntry(e,true)
  }
 })
}
async function change(e,patch,remove=false){
 try{
  await write([{...e,...patch}],remove)
  if(remove)entries=entries.filter(x=>x!==e)
  else Object.assign(e,patch)
  render()
 }catch{alert('No se pudo guardar el cambio.')}
}
function menu(card,e){
 const old=document.querySelector('.menu')
 const toggle=old?.parentElement===card
 old?.remove()
 if(toggle)return
 const box=document.createElement('div')
 box.className='menu'
 box.style.top=card.querySelector('.more').offsetTop+32+'px'
 box.innerHTML=e.trash?button(icon('rotate-ccw')+'Restaurar','restore')+button(icon('trash-2')+'Eliminar para siempre','delete'):button(icon('pencil')+'Editar','edit')+button(icon('download')+'Exportar JSON','export')+button(icon('trash-2')+'Mover a la papelera','trash')
 card.append(box)
 icons()
 box.onclick=ev=>{
  const action=ev.target.closest('button')?.value
  ev.stopPropagation()
  box.remove()
  if(action==='export')exportJson([e])
  if(action==='edit')openEntry(e,false)
  if(action==='trash'||action==='restore')change(e,{trash:action==='trash'})
  if(action==='delete')modal('¿Eliminar definitivamente?',button('Eliminar','yes','primary'),()=>change(e,{},true))
 }
}
document.addEventListener('click',ev=>{if(!ev.target.closest('.more'))document.querySelector('.menu')?.remove()})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')document.querySelector('.menu')?.remove()
 if(ev.key==='/'&&!current&&section!=='Cómo usarlo'&&!dialog.open&&ev.target!==$('query')){ev.preventDefault();$('query').focus()}
})
$('query').oninput=$('sort').onchange=render
for(const id of ['grid','list'])$(id).onclick=()=>{$('cards').classList.toggle('list',id==='list');render()}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=+b.dataset.filter;render()})
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>leave(b.dataset.nav))
$('back').onclick=()=>leave()
$('new').onclick=async()=>{
 if(current&&!await save())return
 modal('Nueva entrada',button('Guion de YouTube','Guion')+button('Nota','Nota'),type=>{
  section='Biblioteca';filter=0;$('query').value='';$('sort').selectedIndex=0
  openEntry({id:crypto.randomUUID(),type,title:'',cover:type==='Guion'?0:1,files:{},html:'',date:Date.now()},false)
 })
}
let dirty=false
async function leave(nav){
 if(current&&!await save())return
 current=null
 body.replaceChildren()
 $('library').hidden=false
 $('post').hidden=true
 if(nav){section=nav;filter=0;$('query').value=''}
 render()
 window.scrollTo(0,0)
}
function openEntry(e,preview){
 release()
 current=e
 dirty=false
 $('status').textContent=''
 $('post').hidden=false
 $('library').hidden=true
 $('type').value=e.type
 title.textContent=e.title
 body.innerHTML=clean(e.html)
 body.querySelectorAll('figure').forEach(fill)
 setMode(preview)
 count()
 window.scrollTo(0,0)
 if(!preview)title.focus()
}
function setMode(preview){
 reading=preview
 document.querySelector('article').classList.toggle('reading',preview)
 $('kind').textContent=current.type
 $('mode').innerHTML=current.trash?icon('rotate-ccw')+'Restaurar':preview?icon('pencil')+'Editar':icon('eye')+'Vista previa'
 title.contentEditable=preview?'false':'plaintext-only'
 body.contentEditable=String(!preview)
 if(preview)title.textContent=current.title||'Sin título'
 else title.textContent=current.title
 icons()
}
$('mode').onclick=async()=>{
 if(current.trash){await change(current,{trash:false});await leave('Biblioteca');return}
 if(await save())setMode(!reading)
}
function count(){
 const n=body.innerText.replaceAll('Quitar','').trim().match(/\S+/g)?.length||0
 $('words').textContent=n+(n===1?' palabra':' palabras')
}
function updated(){
 dirty=true
 revision++
 count()
 $('status').textContent='Guardando…'
 clearTimeout(timer)
 timer=setTimeout(save,400)
}
body.oninput=title.oninput=$('type').onchange=updated
title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();body.focus()}}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()})
async function save(){
 clearTimeout(timer)
 if(!dirty)return true
 const rev=revision
 const clone=body.cloneNode(true)
 clone.querySelectorAll('figure').forEach(f=>f.replaceChildren())
 const html=clean(clone.innerHTML)
 const files=Object.fromEntries(Object.entries(current.files).filter(([id])=>current.cover===id||html.includes(id)))
 const next={...current,title:title.textContent.trim(),html,type:$('type').value,date:Date.now(),files}
 try{
  await write([next])
  if(rev!==revision)return false
  Object.assign(current,next)
  if(!entries.includes(current))entries.push(current)
  $('status').textContent='Guardado'
  dirty=false
  return true
 }catch{
  $('status').textContent='Error al guardar. Comprueba el espacio disponible.'
  return false
 }
}
$('cover').onclick=()=>modal('Elige una portada','<div class="choices">'+covers.map((src,i)=>button(`<img alt="Portada ${i+1}" src="${src}">`,i)).join('')+'</div>'+button('Subir imagen','custom','primary'),value=>{
 if(value==='custom')pick('image/*',file=>{
  if(!file.type.startsWith('image/'))return
  current.cover=crypto.randomUUID()
  current.files[current.cover]=file
  updated()
 })
 else{current.cover=+value;updated()}
})
function fill(fig){
 const file=current.files[fig.dataset.file],yt=fig.dataset.youtube
 let media
 if(yt&&/^[\w-]{11}$/.test(yt)){
  media=document.createElement('iframe')
  media.allowFullscreen=true
  media.title='Vídeo de YouTube'
  media.src='https://www.youtube-nocookie.com/embed/'+yt
 }else if(file instanceof Blob){
  media=document.createElement(file.type.startsWith('image/')?'img':'video')
  media.controls=true
  media.src=url(file)
 }else{fig.remove();return}
 fig.contentEditable='false'
 const del=document.createElement('button')
 del.textContent='Quitar'
 del.onclick=()=>{fig.remove();updated()}
 fig.replaceChildren(media,del)
}
function selectionRange(){
 const s=window.getSelection()
 if(s.rangeCount&&body.contains(s.anchorNode)&&body.contains(s.focusNode))return s.getRangeAt(0).cloneRange()
 const range=document.createRange()
 range.selectNodeContents(body)
 range.collapse(false)
 return range
}
function selectRange(range){
 body.focus()
 const s=window.getSelection()
 s.removeAllRanges()
 s.addRange(range)
}
function insert(range,file,yt){
 const fig=document.createElement('figure')
 if(file){
  if(!/^(image|video)\//.test(file.type))return alert('Selecciona una imagen o un vídeo.')
  fig.dataset.file=crypto.randomUUID()
  current.files[fig.dataset.file]=file
 }else fig.dataset.youtube=yt
 fill(fig)
 range.deleteContents()
 range.insertNode(fig)
 const line=document.createElement('div')
 line.append(document.createElement('br'))
 fig.after(line)
 range.setStart(line,0)
 range.collapse(true)
 selectRange(range)
 updated()
}
body.onpaste=e=>{
 e.preventDefault()
 const image=e.clipboardData.files[0]
 if(image)insert(selectionRange(),image)
 else document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))
}
body.ondrop=e=>e.preventDefault()
body.onclick=e=>{
 const a=e.target.closest('a')
 if(a){e.preventDefault();if(reading&&/^https?:/.test(a.href))window.open(a.href,'_blank','noopener,noreferrer')}
}
$('tools').onmousedown=e=>e.preventDefault()
$('tools').onclick=e=>{
 const cmd=e.target.closest('button')?.dataset.cmd
 if(!cmd)return
 const range=selectionRange()
 if(cmd==='photo')return pick('image/*',f=>insert(range,f))
 if(cmd==='video'||cmd==='createLink'){
  const video=cmd==='video'
  return modal(video?'Insertar vídeo':'Insertar enlace',`<input type="url" required pattern="https?://.+" id="address" placeholder="${video?'Enlace de YouTube':'https://…'}"><button class="primary">Insertar</button>`+(video?'<button value="local" formnovalidate>Subir vídeo del dispositivo</button>':''),action=>{
   if(action==='local')return pick('video/*',f=>insert(range,f))
   const link=new URL($('address').value)
   if(video){
    const host=link.hostname.replace(/^(www|m)\./,'')
    const id=host==='youtu.be'?link.pathname.slice(1):host==='youtube.com'?link.searchParams.get('v')||link.pathname.split('/')[2]:''
    if(!id||!/^[-\w]{11}$/.test(id))return alert('El enlace de YouTube no es válido.')
    insert(range,null,id)
   }else{
    selectRange(range)
    if(range.collapsed)document.execCommand('insertHTML',false,`<a href="${escape(link.href)}">${escape(link.href)}</a>`)
    else document.execCommand(cmd,false,link.href)
    updated()
   }
  })
 }
 selectRange(range)
 document.execCommand(cmd,false,cmd==='formatBlock'?(document.queryCommandValue(cmd)==='h2'?'p':'h2'):null)
 updated()
}
const encode=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result)
 reader.onerror=reject
 reader.readAsDataURL(blob)
})
$('json').onclick=()=>modal('Biblioteca en JSON','<p>La copia incluye todas las entradas, la papelera y los archivos adjuntos.</p>'+button(icon('download')+'Exportar JSON','backup','primary')+button(icon('upload')+'Importar JSON','restore'),action=>$(action).click())
$('backup').onclick=()=>exportJson(entries)
async function exportJson(selection){
 try{
  const data=[]
  for(const entry of selection){
   const files={}
   for(const [id,file] of Object.entries(entry.files))files[id]=await encode(file)
   data.push({...entry,files})
  }
  const link=document.createElement('a')
  link.download=(selection===entries?'toma-':'toma-entrada-')+new Date().toISOString().slice(0,10)+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify({toma:1,data})],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch{alert('No se pudo exportar la biblioteca. Comprueba el tamaño de los vídeos.')}
}
$('restore').onclick=()=>pick('.json',async file=>{
 try{
  const {toma,data}=JSON.parse(await file.text())
  if(toma!==1||!Array.isArray(data))throw Error()
  const items=[]
  for(const e of data){
   if(typeof e.title!=='string'||typeof e.html!=='string'||!['Guion','Nota'].includes(e.type)||!Number.isFinite(e.date)||!/^[-\da-f]{36}$/.test(e.id))throw Error()
   const files={}
   for(const [id,src] of Object.entries(e.files)){
    if(!/^[-\da-f]{36}$/.test(id)||!/^data:(image|video)\/[\w.+-]+;base64,/.test(src))throw Error()
    files[id]=await (await fetch(src)).blob()
   }
   if(Number.isInteger(e.cover) ? !covers[e.cover] : typeof e.cover!=='string'||!Object.hasOwn(files,e.cover))throw Error()
   if(items.some(item=>item.id===e.id))throw Error()
   items.push({...e,html:clean(e.html),files})
  }
  const matches=items.filter(item=>entries.some(e=>e.id===item.id)).length
  modal('¿Importar '+items.length+(items.length===1?' entrada?':' entradas?'),'<p>Entradas nuevas: '+(items.length-matches)+'. Se reemplazarán '+matches+' de tu biblioteca. El resto se conservará.</p>'+button('Importar','','primary'),async()=>{
   try{
    await write(items)
    entries=[...new Map([...entries,...items].map(e=>[e.id,e])).values()]
    leave('Biblioteca')
   }catch{alert('No hay espacio suficiente para importar.')}
  })
 }catch{alert('La copia no tiene un formato válido.')}
})
init()
