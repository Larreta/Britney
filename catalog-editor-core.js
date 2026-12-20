"use strict";
window.BRITNEY_CATALOG=(()=>{
  const str=x=>String(x??"").trim();
  const code=x=>str(x).toUpperCase();
  const unique=x=>[...new Set(String(x??"").split(",").map(str).filter(Boolean))];
  const validId=x=>/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(x);
  const safeImage=x=>!x||/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(x)||/^https:\/\/[^\s<>]+$/i.test(x)||/^assets\/[\w./%-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(x)&&!x.includes("..");
  // QR público: una URL HTTPS estable con la referencia inmutable del modelo.
  function storeURL(){
    const configured=str(window.TIENDA?.urlTiendaPublica);
    if(!configured)return null;
    try{
      const base=new URL(configured);
      if(base.protocol!=="https:"||base.username||base.password||base.search||base.hash)return null;
      if(base.pathname.endsWith("/index.html"))base.pathname=base.pathname.slice(0,-10);
      if(!base.pathname.endsWith("/"))base.pathname+="/";
      return base;
    }catch{return null;}
  }
  function productURL(id){
    const base=storeURL();
    if(!base||!validId(id))return null;
    base.searchParams.set("producto",id);
    return base.href;
  }
  const scanCode=x=>{
    const raw=str(x);
    if(/^BRITNEY:/i.test(raw)){try{return decodeURIComponent(raw.slice(8));}catch{return raw.slice(8);}}
    try{
      const base=storeURL(),link=new URL(raw);
      const samePath=base&&(link.pathname===base.pathname||link.pathname===base.pathname+"index.html");
      const id=link.searchParams.get("producto");
      if(base&&link.origin===base.origin&&samePath&&!link.username&&!link.password&&link.searchParams.getAll("producto").length===1&&validId(id||""))return id;
    }catch{}
    return raw;
  };
  function findCode(items,raw){
    const text=str(raw),id=scanCode(text);
    if(!text)return undefined;
    return items.find(p=>code(p.id)===code(id)||str(p.codigoQR)===text);
  }
  function nextId(items){
    const used=new Set(items.map(p=>code(p.id)));let i=1;
    while(used.has("BRI-"+String(i).padStart(5,"0")))i++;
    return "BRI-"+String(i).padStart(5,"0");
  }
  function draftFromCode(items,raw){
    const txt=str(raw),id=scanCode(txt);
    return {id:validId(id)&&!items.some(p=>code(p.id)===code(id))?code(id):nextId(items),codigoQR:txt};
  }
  function integer(value,max=999999){
    const n=Number(value);if(str(value)===""||!Number.isSafeInteger(n)||n<0||n>max)throw Error("El stock debe ser un entero entre 0 y "+max+".");return n;
  }
  function fromFields(fields,rows,items,editingId=null){
    const id=editingId||code(fields.id),name=str(fields.nombre),category=str(fields.categoria),tipo=str(fields.tipo)||"General",qr=str(fields.codigoQR),price=Number(fields.precio);
    if(!validId(id))throw Error("Usa una referencia de 1 a 64 caracteres: letras, números, guion, punto o guion bajo.");
    if(!name||!category)throw Error("Completa el nombre y la categoría.");
    if(category.toLowerCase()==="todos")throw Error("El nombre de categoría «Todos» está reservado para el filtro.");
    if(!["Mujer","Hombre","Unisex"].includes(fields.publico))throw Error("Selecciona el público.");
    if(str(fields.precio)===""||!Number.isFinite(price)||price<0||price>99999999)throw Error("Introduce un precio válido.");
    if(qr.length>512)throw Error("El código QR admite hasta 512 caracteres de contenido.");
    if(!safeImage(str(fields.imagen)))throw Error("Usa una foto cargada, una URL HTTPS o una ruta dentro de assets/.");
    const others=items.filter(p=>p.id!==editingId);
    if(others.some(p=>code(p.id)===code(id)||p.codigoQR&&code(scanCode(p.codigoQR))===code(id)))throw Error("La referencia ya está registrada.");
    if(qr&&others.some(p=>code(p.id)===code(scanCode(qr))||str(p.codigoQR)===qr))throw Error("Ese código QR ya pertenece a otro producto.");
    const tallas=unique(fields.tallas);if(!tallas.length)tallas.push("Única");
    const colores=unique(fields.colores);if(!colores.length)colores.push("Único");
    const p={id,nombre:name,categoria:category,tipo,publico:fields.publico,precio:Math.round(price*100)/100,detalle:str(fields.detalle),imagen:str(fields.imagen),color:colores[0],colores,tallas,stock:0};
    if(qr)p.codigoQR=qr;
    if(fields.mode==="variants"){
      const stockMap=new Map(rows.map(r=>[JSON.stringify([r.talla,r.color]),r.stock]));
      p.inventario=tallas.flatMap(t=>colores.map(c=>({talla:t,color:c,stock:integer(stockMap.get(JSON.stringify([t,c]))??"0")})));
      p.stock=p.inventario.reduce((s,r)=>s+r.stock,0);
    }else p.stock=integer(fields.stock);
    return p;
  }
  return {str,code,unique,validId,safeImage,productURL,scanCode,findCode,nextId,draftFromCode,fromFields};
})();
