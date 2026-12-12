let context,editingId=null,photos=[],uploading=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₦'+Number(n||0).toLocaleString('en-NG');
const amenityOptions=['Wi-Fi','24-hour power','Parking','Pool','Security','Smart TV','Air conditioning','City view','Garden','Terrace'];

export function renderAdmin({listings,clicks,settings}){
  const active=listings.filter(p=>p.status!=='Archived');
  return `<main class="admin-page admin-v2">
    <div class="admin-note"><strong>Local management workspace</strong><span>Listings and uploaded photos are saved in this project folder. This local editor needs authentication before the site goes online.</span></div>
    <div class="admin-head"><div><span class="eyebrow">LEVINE / MANAGEMENT</span><h1>Your properties</h1><p>Keep your collection up to date in a few steps.</p></div><button class="button dark" data-admin="new">+ Add a property</button></div>
    <div class="admin-stats"><div><span>Live short lets</span><strong>${active.filter(p=>p.type==='stay').length}</strong></div><div><span>Homes for sale</span><strong>${active.filter(p=>p.type==='sale').length}</strong></div><div><span>Available</span><strong>${active.filter(p=>p.status==='Available').length}</strong></div><div><span>Enquiry clicks*</span><strong>${clicks.length}</strong></div></div>
    <p class="admin-caption">*Clicks from this browser only. They are not confirmed bookings.</p>
    <div class="admin-toolbar"><div><h2>All listings</h2><p>${listings.length} properties, including archived</p></div><input id="admin-search" type="search" placeholder="Search name, area or reference" aria-label="Search properties"></div>
    <div class="admin-list">${listings.map(p=>`<div class="admin-row" data-search="${esc(`${p.name} ${p.location} ${p.id}`.toLowerCase())}"><img src="${esc(p.images?.[0])}" alt=""><div><b>${esc(p.name)}</b><small>${esc(p.id)} · ${esc(p.location)} · ${p.type==='stay'?'Short let':'For sale'}</small></div><span class="admin-status">${esc(p.status)}</span><strong>${money(p.price)}</strong><button data-admin="edit" data-id="${esc(p.id)}">Edit ↗</button></div>`).join('')}</div>
    <div class="admin-settings"><h2>WhatsApp enquiries</h2><p>Add the firm's number once. You can give an individual property a different number in its editor.</p><label>Business number, international format<input id="default-whatsapp" placeholder="2348012345678" value="${esc(settings.whatsapp)}" inputmode="numeric"></label><button class="button dark" data-admin="settings">Save number</button></div>
  </main><dialog id="property-editor" class="property-editor"><form id="property-form" method="dialog">
    <div class="editor-top"><div><span class="eyebrow">PROPERTY EDITOR</span><h2 id="editor-heading">Add a property</h2></div><button type="button" data-admin="close" aria-label="Close editor">×</button></div>
    <p class="editor-helper">Fill in the essentials, add photos, then save. Your listing appears on the website immediately.</p>
    <div class="editor-section"><span class="editor-section-title">01 / The basics</span>
      <div class="form-pair"><label>Listing category<select name="type" required><option value="stay">Short let apartment</option><option value="sale">Property for sale</option></select></label><label>Reference<input name="id" required maxlength="30" placeholder="LP-007"><small>Suggested automatically; keep it unique.</small></label></div>
      <label>Property name<input name="name" required maxlength="100" placeholder="e.g. The Palm Residence"></label>
      <div class="form-pair"><label>Neighbourhood<input name="area" required placeholder="e.g. Lekki Phase 1"></label><label>Full location<input name="location" required placeholder="e.g. Lekki Phase 1, Lagos"></label></div>
      <label>Short description<textarea name="description" rows="2" placeholder="A concise introduction to the space"></textarea></label>
    </div>
    <div class="editor-section"><span class="editor-section-title">02 / Price & details</span>
      <div class="form-pair"><label>Price in naira <small id="price-hint">per night</small><input name="price" type="number" min="1" required placeholder="120000"></label><label>Availability<select name="status"><option>Available</option><option>Reserved</option><option>Booked</option><option>Sold</option><option>Archived</option></select></label></div>
      <div class="form-triple"><label>Bedrooms<input name="beds" type="number" min="0" value="1"></label><label>Bathrooms<input name="baths" type="number" min="0" value="1"></label><label>Max guests<input name="guests" type="number" min="0" value="2"></label></div>
      <fieldset class="amenity-field"><legend>Highlights & amenities</legend><div>${amenityOptions.map(a=>`<label><input type="checkbox" name="amenity" value="${esc(a)}"> ${esc(a)}</label>`).join('')}</div></fieldset>
    </div>
    <div class="editor-section"><span class="editor-section-title">03 / Photos & video</span><p class="editor-instruction">The first photo becomes the cover image and WhatsApp link preview.</p>
      <label class="upload-zone" id="upload-zone"><span class="upload-icon">＋</span><strong>Add property photos</strong><small>Choose JPG, PNG or WebP · up to 8 MB each</small><input id="photo-files" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label>
      <div id="photo-list" class="photo-list"></div>
      <div class="url-add"><input id="photo-url" type="url" placeholder="Or paste a hosted photo URL"><button type="button" data-admin="add-url">Add URL</button></div>
      <label>Video tour URL (optional)<input name="video" type="url" placeholder="https://..."></label>
    </div>
    <div class="editor-section"><span class="editor-section-title">04 / Publish settings</span>
      <label>Property WhatsApp number (optional)<input name="whatsapp" inputmode="numeric" placeholder="Uses the business number when empty"></label>
      <label class="checkbox"><input name="featured" type="checkbox"> Feature on the homepage</label>
    </div>
    <div class="editor-actions"><button type="button" class="archive-button" data-admin="archive">Archive listing</button><button type="submit" class="button dark" id="save-property">Save property ↗</button></div>
  </form></dialog>`;
}

function editor(){return document.querySelector('#property-editor')}
function listPhotos(){let target=document.querySelector('#photo-list');if(!target)return;target.innerHTML=photos.map((src,i)=>`<div class="photo-item"><img src="${esc(src)}" alt="Photo ${i+1}"><div><strong>${i===0?'Cover photo':`Photo ${i+1}`}</strong><small>${i===0?'Shown first on the listing':'Use arrows to change the order'}</small></div><button type="button" data-admin="photo-up" data-index="${i}" aria-label="Move photo up" ${i===0?'disabled':''}>↑</button><button type="button" data-admin="photo-down" data-index="${i}" aria-label="Move photo down" ${i===photos.length-1?'disabled':''}>↓</button><button type="button" data-admin="photo-remove" data-index="${i}" aria-label="Remove photo">×</button></div>`).join('')||'<p class="no-photos">No photos yet. Add at least one to publish this property.</p>'}
function openEditor(item){editingId=item?.id||null;photos=[...(item?.images||[])];let f=document.querySelector('#property-form');f.reset();f.onsubmit=saveProperty;let next=Math.max(0,...context.getListings().map(p=>Number(p.id.match(/^LP-(\d+)$/)?.[1]||0)))+1;f.elements.id.value=item?.id||'LP-'+String(next).padStart(3,'0');for(const name of ['type','name','area','location','description','price','status','beds','baths','guests','video','whatsapp'])if(item?.[name]!=null)f.elements[name].value=item[name];f.elements.featured.checked=!!item?.featured;f.querySelectorAll('[name=amenity]').forEach(el=>el.checked=!!item?.amenities?.includes(el.value));f.querySelector('#editor-heading').textContent=item?'Edit property':'Add a property';f.querySelector('.archive-button').hidden=!item;f.querySelector('#price-hint').textContent=f.elements.type.value==='stay'?'per night':'asking price';listPhotos();editor().showModal()}
const toDataURL=file=>new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
async function upload(files){let arr=[...files];if(!arr.length)return;uploading++;let button=document.querySelector('#save-property');button.disabled=true;button.textContent='Uploading photos…';try{for(const file of arr){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024){context.notify(`${file.name}: choose a JPG, PNG or WebP under 8 MB.`);continue}let res=await fetch('/api/media',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:await toDataURL(file)})});let data=await res.json();if(!res.ok)throw new Error(data.error||'Upload failed');photos.push(data.url);listPhotos()}context.notify(`${arr.length} photo${arr.length===1?'':'s'} processed`)}catch(err){context.notify(err.message)}finally{uploading--;button.disabled=false;button.textContent='Save property ↗';document.querySelector('#photo-files').value=''}}
async function persist(items){let res=await fetch('/api/listings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(items)});let data=await res.json();if(!res.ok)throw new Error(data.error||'Could not save');context.setListings(items)}

async function saveProperty(e){
  e.preventDefault();e.stopPropagation();
  if(uploading){context.notify('Wait for photos to finish uploading.');return}
  if(!photos.length){context.notify('Add at least one property photo.');return}
  const f=e.target,d=Object.fromEntries(new FormData(f)),items=context.getListings();
  if(items.some(p=>p.id===d.id&&p.id!==editingId)){context.notify('That reference is already in use.');return}
  let original=items.find(p=>p.id===editingId);
  let slug=original?.slug||d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(items.some(p=>p.slug===slug&&p.id!==editingId))slug+='-'+d.id.toLowerCase();
  const item={id:d.id.trim(),slug,type:d.type,name:d.name.trim(),area:d.area.trim(),location:d.location.trim(),description:d.description.trim(),price:Number(d.price),status:d.status,beds:Number(d.beds||0),baths:Number(d.baths||0),guests:Number(d.guests||0),video:d.video,whatsapp:d.whatsapp.replace(/\D/g,''),featured:!!d.featured,amenities:[...f.querySelectorAll('[name=amenity]:checked')].map(el=>el.value),images:[...photos]};
  const button=f.querySelector('#save-property');button.disabled=true;button.textContent='Saving...';
  try{await persist(editingId?items.map(p=>p.id===editingId?item:p):[item,...items]);editor()?.close();context.notify('Property saved and visible on the website')}
  catch(err){context.notify(err.message)}finally{button.disabled=false;button.textContent='Save property ↗'}
}

export function initAdmin(options){context=options;
  document.addEventListener('click',async e=>{let b=e.target.closest('[data-admin]');if(!b)return;let action=b.dataset.admin,items=context.getListings();try{
    if(action==='new')openEditor(null);
    if(action==='edit')openEditor(items.find(p=>p.id===b.dataset.id));
    if(action==='close')editor().close();
    if(action==='photo-up'||action==='photo-down'){let i=Number(b.dataset.index),j=i+(action==='photo-up'?-1:1);if(j>=0&&j<photos.length)[photos[i],photos[j]]=[photos[j],photos[i]];listPhotos()}
    if(action==='photo-remove'){photos.splice(Number(b.dataset.index),1);listPhotos()}
    if(action==='add-url'){let input=document.querySelector('#photo-url'),value=input.value.trim();if(!/^https?:\/\//i.test(value)){context.notify('Enter a full image URL starting with https://');return}photos.push(value);input.value='';listPhotos()}
    if(action==='archive'&&editingId){if(confirm('Archive this property? It will disappear from public listings, and you can restore it by editing its status.')){await persist(items.map(p=>p.id===editingId?{...p,status:'Archived'}:p));editor()?.close();context.notify('Property archived')}}
    if(action==='settings'){let phone=document.querySelector('#default-whatsapp').value.replace(/\D/g,'');if(phone&& !/^\d{10,15}$/.test(phone)){context.notify('Use an international number, such as 2348012345678.');return}context.setSettings({whatsapp:phone});context.notify('Business WhatsApp number saved in this browser')}
  }catch(err){context.notify(err.message)}});
  document.addEventListener('change',e=>{if(e.target.id==='photo-files')upload(e.target.files);if(e.target.name==='type'&&e.target.closest('#property-form'))document.querySelector('#price-hint').textContent=e.target.value==='stay'?'per night':'asking price'});
  document.addEventListener('input',e=>{if(e.target.id==='admin-search'){let q=e.target.value.toLowerCase();document.querySelectorAll('.admin-row').forEach(row=>row.hidden=!row.dataset.search.includes(q))}});
  document.addEventListener('dragover',e=>{if(e.target.closest('#upload-zone'))e.preventDefault()});
  document.addEventListener('drop',e=>{if(e.target.closest('#upload-zone')){e.preventDefault();upload(e.dataTransfer.files)}});
  document.addEventListener('submit',async e=>{if(e.target.id!=='property-form')return;e.preventDefault();if(uploading){context.notify('Wait for photos to finish uploading.');return}if(!photos.length){context.notify('Add at least one property photo.');return}let f=e.target,d=Object.fromEntries(new FormData(f)),items=context.getListings();if(items.some(p=>p.id===d.id&&p.id!==editingId)){context.notify('That reference is already in use.');return}let original=items.find(p=>p.id===editingId),slug=original?.slug||d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(items.some(p=>p.slug===slug&&p.id!==editingId))slug+='-'+d.id.toLowerCase();let item={id:d.id.trim(),slug,type:d.type,name:d.name.trim(),area:d.area.trim(),location:d.location.trim(),description:d.description.trim(),price:Number(d.price),status:d.status,beds:Number(d.beds||0),baths:Number(d.baths||0),guests:Number(d.guests||0),video:d.video,whatsapp:d.whatsapp.replace(/\D/g,''),featured:!!d.featured,amenities:[...f.querySelectorAll('[name=amenity]:checked')].map(el=>el.value),images:[...photos]};let button=f.querySelector('#save-property');button.disabled=true;button.textContent='Saving…';try{await persist(editingId?items.map(p=>p.id===editingId?item:p):[item,...items]);editor()?.close();context.notify('Property saved and visible on the website')}catch(err){context.notify(err.message)}finally{button.disabled=false;button.textContent='Save property ↗'}});
}
