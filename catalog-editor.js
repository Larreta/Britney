"use strict";
window.BRITNEY_EDITOR=(()=>{
const C=window.BRITNEY_CATALOG,S=window.STOCK;
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);
function init(api){
 let editingId=null,imageSrc="",rowMemory=new Map(),imageBusy=false,photoSession=0,stream=null,scanSession=0,activeLabel=null;
 const editor=$("productEditor"),scanner=$("scanDialog"),label=$("labelDialog");
 function populateCategories(){
  $("categoryOptions").innerHTML=[...new Set(api.items().map(p=>p.categoria))].map(x=>'<option value="'+esc(x)+'"></option>').join("");
  populateTypes();
 }
 function populateTypes(){
  const cat=$("itemCategory").value.trim();
  $("typeOptions").innerHTML=[...new Set(api.items().filter(p=>p.categoria===cat).map(p=>p.tipo).filter(Boolean))].map(x=>'<option value="'+esc(x)+'"></option>').join("");
 }
 function readRows(){
  for(const input of $("itemVariantRows").querySelectorAll("input[data-variant]")){
   try{rowMemory.set(input.dataset.variant,input.value);}catch{}
  }
 }
 const sizes=()=>{const v=C.unique($("itemSizes").value);return v.length?v:["Única"]};
 const colors=()=>{const v=C.unique($("itemColors").value);return v.length?v:["Único"]};
 function showRows(){
  readRows();
  const variants=$("itemMode").value==="variants";
  $("itemVariantSection").hidden=!variants;$("totalStockLabel").hidden=variants;$("itemStock").disabled=variants;
  if(!variants){$("itemVariantRows").innerHTML="";return;}
  $("itemVariantRows").innerHTML=sizes().flatMap(t=>colors().map(c=>{
    const key=JSON.stringify([t,c]);
    return '<label>'+esc(t)+' · '+esc(c)+'<input type="number" min="0" max="999999" step="1" required data-variant="'+esc(key)+'" value="'+esc(rowMemory.get(key)??"0")+'"></label>';
  })).join("");
 }
 function imagePreview(){
  const src=$("itemImageURL").value.trim()||imageSrc;
  $("imagePreview").innerHTML=src&&C.safeImage(src)?'<img src="'+esc(src)+'" alt="Vista previa de la fotografía">':'<span>Sin fotografía</span>';
 }
 function error(msg){$("editorError").hidden=!msg;$("editorError").textContent=msg||"";}
 function open(p=null,draft={}){
  editingId=p?.id||null;photoSession++;imageBusy=false;$("saveItem").disabled=false;
  $("productForm").reset();rowMemory=new Map();$("itemVariantRows").innerHTML="";
  $("itemId").value=p?.id||draft.id||C.nextId(api.items());$("itemId").readOnly=Boolean(p);
  $("itemQR").value=p?.codigoQR||draft.codigoQR||"";$("itemName").value=p?.nombre||"";
  $("itemCategory").value=p?.categoria||draft.categoria||"";$("itemType").value=p?.tipo||"";
  $("itemGender").value=p?.publico||"Unisex";$("itemPrice").value=p?.precio??"";
  $("itemSizes").value=p?S.sizes(p).join(", "):"Única";$("itemColors").value=p?S.colors(p).join(", "):"Único";
  $("itemDesc").value=p?.detalle||"";$("itemMode").value=p&&S.hasVariants(p)?"variants":"total";$("itemStock").value=p?S.total(p):0;
  if(p&&S.hasVariants(p))for(const row of p.inventario)rowMemory.set(JSON.stringify([row.talla,row.color]),row.stock);
  imageSrc=p?.imagen||"";$("itemImageURL").value=imageSrc.startsWith("data:")?"":imageSrc;
  $("imageStatus").textContent="Las fotos cargadas se comprimen y quedan incluidas en catálogo.js.";
  populateCategories();showRows();imagePreview();error("");
  $("editorTitle").textContent=p?"Editar producto":"Nuevo producto";
  if(!editor.open)editor.showModal();
  $("itemName").focus();
 }
 function close(){photoSession++;if(editor.open)editor.close();}
 $("addItem").addEventListener("click",()=>open());
 $("closeEditor").addEventListener("click",close);$("cancelEditor").addEventListener("click",close);
 editor.addEventListener("close",()=>{photoSession++;});
 for(const id of ["itemSizes","itemColors","itemMode"])$(id).addEventListener("change",showRows);
 $("itemCategory").addEventListener("input",populateTypes);
 $("itemImageURL").addEventListener("input",imagePreview);
 $("removeImage").addEventListener("click",()=>{photoSession++;imageBusy=false;$("saveItem").disabled=false;imageSrc="";$("itemImageURL").value="";$("itemImageFile").value="";imagePreview();});
 $("itemImageFile").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)){error("Elige una imagen JPG, PNG, WebP o AVIF.");e.target.value="";return;}
  const session=++photoSession;imageBusy=true;$("saveItem").disabled=true;$("imageStatus").textContent="Procesando la fotografía…";
  let url,bitmap;
  try{
   let img;
   if(typeof createImageBitmap==="function"){bitmap=await createImageBitmap(file);img=bitmap;}
   else{url=URL.createObjectURL(file);img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;});}
   const scale=Math.min(1,900/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const result=canvas.toDataURL("image/webp",.83);const data=result.startsWith("data:image/webp")?result:canvas.toDataURL("image/jpeg",.85);
   if(session!==photoSession||!editor.open)return;
   imageSrc=data;$("itemImageURL").value="";imagePreview();error("");$("imageStatus").textContent="Foto preparada. Se incluirá al guardar el producto.";
  }catch{if(session===photoSession)error("No se pudo cargar la foto. Prueba con otra imagen.");}
  finally{if(url)URL.revokeObjectURL(url);bitmap?.close();if(session===photoSession){imageBusy=false;$("saveItem").disabled=false;e.target.value="";}}
 });
 $("productForm").addEventListener("submit",e=>{
  e.preventDefault();if(imageBusy){error("Espera a que termine de procesarse la imagen.");return;}
  try{
   readRows();
   const rows=sizes().flatMap(t=>colors().map(c=>({talla:t,color:c,stock:rowMemory.get(JSON.stringify([t,c]))??"0"})));
   const p=C.fromFields({id:$("itemId").value,codigoQR:$("itemQR").value,nombre:$("itemName").value,categoria:$("itemCategory").value,tipo:$("itemType").value,publico:$("itemGender").value,precio:$("itemPrice").value,tallas:$("itemSizes").value,colores:$("itemColors").value,detalle:$("itemDesc").value,imagen:$("itemImageURL").value.trim()||imageSrc,mode:$("itemMode").value,stock:$("itemStock").value},rows,api.items(),editingId);
   api.save(p,editingId);close();
  }catch(err){error(err.message);}
 });
 function scanText(text){
  const raw=String(text??"").trim();if(!raw){$("scanStatus").textContent="Introduce o escanea un código.";return;}
  if(raw.length>512){$("scanStatus").textContent="El código es demasiado largo (máximo 512 caracteres).";return;}
  const known=C.findCode(api.items(),raw);stopCam();scanner.close();
  if(known){api.locate(known.id);api.message("Código reconocido: "+known.nombre+". Puedes registrar entradas y ventas.");}
  else{open(null,C.draftFromCode(api.items(),raw));api.message("Código nuevo: completa la ficha para registrarlo.");}
 }
 function stopCam(){
  scanSession++;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
  $("qrVideo").srcObject=null;$("qrVideo").hidden=true;$("stopCamera").hidden=true;$("startCamera").disabled=false;
 }
 function openScan(){stopCam();$("scanInput").value="";$("scanStatus").textContent="Usa tu lector USB, escribe el código o escanéalo con la cámara de un navegador compatible.";if(!scanner.open)scanner.showModal();$("scanInput").focus();}
 $("scanOpen").addEventListener("click",openScan);
 $("closeScan").addEventListener("click",()=>{stopCam();scanner.close();});
 scanner.addEventListener("close",stopCam);
 $("stopCamera").addEventListener("click",()=>{stopCam();$("scanStatus").textContent="Cámara detenida.";});
 $("scanForm").addEventListener("submit",e=>{e.preventDefault();scanText($("scanInput").value);});
 async function detector(){
  if(typeof BarcodeDetector==="undefined")throw Error("Este navegador no incluye lectura QR por cámara o imagen. Usa un lector USB, o escanea con tu teléfono y pega aquí el código.");
  const desired=["qr_code","ean_13","ean_8","upc_a","upc_e","code_128","code_39"];
  const supported=typeof BarcodeDetector.getSupportedFormats==="function"?await BarcodeDetector.getSupportedFormats():["qr_code"];
  const formats=desired.filter(f=>supported.includes(f));
  if(!formats.includes("qr_code"))throw Error("El lector de este navegador no admite QR. Usa un lector USB o pega el código.");
  return new BarcodeDetector({formats});
 }
 $("startCamera").addEventListener("click",async()=>{
  stopCam();const session=++scanSession;$("startCamera").disabled=true;
  try{
   const reader=await detector();
   if(!navigator.mediaDevices?.getUserMedia)throw Error("La cámara no está disponible en este contexto. Abre el panel en HTTPS o usa un lector USB.");
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
   if(session!==scanSession||!scanner.open){media.getTracks().forEach(t=>t.stop());return;}
   stream=media;const video=$("qrVideo");video.srcObject=stream;video.hidden=false;$("stopCamera").hidden=false;await video.play();
   $("scanStatus").textContent="Acerca el QR a la cámara.";
   async function loop(){
    if(session!==scanSession||!scanner.open)return;
    try{if(video.readyState>=2){const codes=await reader.detect(video);if(session!==scanSession)return;if(codes.length&&codes[0].rawValue){scanText(codes[0].rawValue);return;}}}
    catch{if(session!==scanSession)return;$("scanStatus").textContent="No se pudo leer la imagen de cámara. Puedes usar una foto o el lector USB.";stopCam();return;}
    setTimeout(loop,200);
   }
   loop();
  }catch(err){if(session===scanSession){stopCam();$("scanStatus").textContent=err.name==="NotAllowedError"?"No se concedió permiso de cámara. Puedes pegar un código o utilizar un lector USB.":err.message;}}
 });
 $("qrImage").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;stopCam();const session=++scanSession;let img,url;
  try{const reader=await detector();
   if(typeof createImageBitmap==="function")img=await createImageBitmap(file);
   else{url=URL.createObjectURL(file);img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;});}
   const codes=await reader.detect(img);if(session!==scanSession||!scanner.open)return;
   if(codes.length&&codes[0].rawValue)scanText(codes[0].rawValue);else $("scanStatus").textContent="No se encontró un QR legible en la imagen. Prueba una foto más nítida.";
  }catch(err){if(session===scanSession)$("scanStatus").textContent=err.message||"No se pudo leer la foto.";}
  finally{img?.close?.();if(url)URL.revokeObjectURL(url);e.target.value="";}
 });
 function qrLabel(p){
  activeLabel=p;const publicLink=C.productURL(p.id),text=publicLink||"BRITNEY:"+encodeURIComponent(p.id);
  try{
   const matrix=window.BRITNEY_QR.matrix(text),size=matrix.length,quiet=4,scale=8,canvas=$("qrCanvas");
   canvas.width=canvas.height=(size+quiet*2)*scale;const ctx=canvas.getContext("2d");
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#000";
   matrix.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);}));
   $("labelProduct").textContent=p.nombre;$("labelCode").textContent=p.id;
   const link=$("labelPublicLink"),help=$("labelHelp");
   link.hidden=!publicLink;
   if(publicLink){
    link.href=publicLink;
    help.textContent="Escanea con la cámara del celular para ver la ficha, el precio y las existencias publicadas. El mismo QR sirve para identificar este modelo en el inventario.";
    $("labelPublishNote").hidden=false;
   }else{
    link.removeAttribute("href");help.textContent="QR interno de inventario. Configura la URL pública de la tienda para que también abra la ficha del producto.";
    $("labelPublishNote").hidden=true;
   }
   if(!label.open)label.showModal();
  }catch(err){api.message("No se pudo generar el QR: "+err.message,"error");}
 }
 $("closeLabel").addEventListener("click",()=>label.close());
 $("downloadQR").addEventListener("click",()=>{
  if(!activeLabel)return;const a=document.createElement("a");a.href=$("qrCanvas").toDataURL("image/png");a.download="Britney-QR-"+activeLabel.id.replace(/[^A-Za-z0-9._-]/g,"_")+".png";document.body.appendChild(a);a.click();a.remove();
 });
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopCam();});
 window.addEventListener("pagehide",stopCam);
 return {open,openScan,qrLabel,scanText};
}
return {init};
})();
