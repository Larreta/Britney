"use strict";
// Apariencia independiente del inventario. Solo se admiten colores hexadecimales.
window.BRITNEY_THEME=(()=>{
  const palettes={
    "Vino y champagne":{primary:"#761D47",header:"#42152E",hero:"#651937",accent:"#E9C995",background:"#FFF9F6",surface:"#FFFFFF",text:"#30232A"},
    "Azul noche y oro":{primary:"#174778",header:"#11243C",hero:"#193A5A",accent:"#EBCB8D",background:"#F6F8FC",surface:"#FFFFFF",text:"#202E42"},
    "Esmeralda elegante":{primary:"#18664F",header:"#123E35",hero:"#155644",accent:"#EBD3A6",background:"#F5FAF7",surface:"#FFFFFF",text:"#233831"},
    "Rosa sofisticado":{primary:"#9F3962",header:"#652548",hero:"#8C315A",accent:"#F3C9CF",background:"#FFF7FA",surface:"#FFFFFF",text:"#382731"},
    "Negro y oro":{primary:"#5A4327",header:"#181719",hero:"#242124",accent:"#EDCA83",background:"#FAF7EF",surface:"#FFFFFF",text:"#302B24"},
    "Azul petróleo y cobre":{primary:"#176B73",header:"#123D45",hero:"#20545D",accent:"#E9AD83",background:"#F4F9F8",surface:"#FFFFFF",text:"#243B40"},
    "Verde salvia y arena":{primary:"#57715C",header:"#344D40",hero:"#496954",accent:"#E7D6B7",background:"#F5F7F1",surface:"#FFFFFF",text:"#2F3C34"},
    "Terracota y crema":{primary:"#A34D35",header:"#633226",hero:"#8E452F",accent:"#F2CDA8",background:"#FCF5EF",surface:"#FFFDF9",text:"#433028"},
    "Grafito y platino":{primary:"#424E5A",header:"#222A33",hero:"#323B46",accent:"#D3DEEA",background:"#F4F6F8",surface:"#FFFFFF",text:"#26313D"},
    "Lavanda y plata":{primary:"#7061A2",header:"#40365E",hero:"#584A86",accent:"#DDD9F2",background:"#F8F6FC",surface:"#FFFFFF",text:"#342C48"},
    "Azul real y perla":{primary:"#2654A8",header:"#1D345D",hero:"#244785",accent:"#F2E8D0",background:"#F5F7FC",surface:"#FFFFFF",text:"#25344D"},
    "Nude y cacao":{primary:"#966455",header:"#5B3B34",hero:"#7F5145",accent:"#F0D8C8",background:"#FBF6F1",surface:"#FFFCFA",text:"#3C2925"},
    "Carbón y turquesa":{primary:"#147D78",header:"#203332",hero:"#284B48",accent:"#8DE0D6",background:"#F3F9F8",surface:"#FFFFFF",text:"#213735"},
    "Ciruela y cobre rosado":{primary:"#7E4173",header:"#492742",hero:"#673A60",accent:"#E9BFAB",background:"#FBF5F9",surface:"#FFFFFF",text:"#3E2B3D"},
    "Nogal y marfil":{primary:"#745339",header:"#46362B",hero:"#634B39",accent:"#E5CFAD",background:"#F8F5EE",surface:"#FFFDF8",text:"#3C3127"},
    "Coral y marfil":{primary:"#B24F47",header:"#6D3337",hero:"#9A4848",accent:"#F8D6BF",background:"#FFF7F2",surface:"#FFFFFF",text:"#452E30"},
    "Oliva y champán":{primary:"#68713C",header:"#3D482C",hero:"#505D37",accent:"#E8D5AB",background:"#F7F8F0",surface:"#FFFFFF",text:"#363C2C"}
  };
  const labels={primary:"Botones y enlaces",header:"Cabecera y pie de página",hero:"Portada principal",accent:"Detalles y acentos",background:"Fondo general",surface:"Tarjetas y formularios",text:"Texto general"};
  const keys=Object.keys(labels),defaults=palettes["Vino y champagne"];
  const $=id=>document.getElementById(id);
  const validColor=x=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x);
  function normalize(data){return Object.fromEntries(keys.map(key=>[key,validColor(data?.[key])?data[key].toUpperCase():defaults[key]]));}
  const channels=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
  const luminance=x=>channels(x).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);
  const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  const readable=(prefer,bg)=>contrast(prefer,bg)>=4.5?prefer:contrast("#000000",bg)>=contrast("#FFFFFF",bg)?"#000000":"#FFFFFF";
  const mix=(a,b,t)=>"#"+channels(a).map((v,i)=>Math.round(v*(1-t)+channels(b)[i]*t).toString(16).padStart(2,"0")).join("").toUpperCase();
  function muted(text,bg){for(let t=.35;t>=0;t-=.05){const c=mix(text,bg,t);if(contrast(c,bg)>=4.5)return c;}return text;}
  function controlBorder(text,bg){for(let t=.45;t<=1;t+=.05){const c=mix(bg,text,t);if(contrast(c,bg)>=3)return c;}return text;}
  function tokens(data){
    const t=normalize(data),bgText=readable(t.text,t.background),cardText=readable(t.text,t.surface),tint=mix(t.surface,t.primary,.08),tintText=readable(t.text,tint);
    return {...t,"on-primary":readable("#FFFFFF",t.primary),"on-header":readable("#FFFFFF",t.header),"on-hero":readable("#FFFFFF",t.hero),"on-accent":readable(t.text,t.accent),
      "on-bg":bgText,"on-surface":cardText,"muted":muted(bgText,t.background),"muted-surface":muted(cardText,t.surface),
      "brand-bg":readable(t.primary,t.background),"brand-surface":readable(t.primary,t.surface),"accent-header":readable(t.accent,t.header),"accent-hero":readable(t.accent,t.hero),
      "border":mix(t.surface,cardText,.18),"control-border":controlBorder(cardText,t.surface),"tint":tint,"on-tint":tintText,"brand-tint":readable(t.primary,tint),"muted-tint":muted(tintText,tint),"warning-surface":readable("#925614",t.surface),"danger-surface":readable("#A52F2F",t.surface),"hover":mix(t.primary,readable("#FFFFFF",t.primary),.12)};
  }
  function apply(data,target=document.documentElement){
    const vars=tokens(data);
    for(const [key,value] of Object.entries(vars))target.style.setProperty("--theme-"+key,value);
    if(target===document.documentElement){
      const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=vars.header;
    }
    return normalize(data);
  }
  // Cache únicamente de una paleta confirmada por el servidor; nunca de una vista previa.
  const cloud=window.BRITNEY_CLOUD;
  const online=Boolean(cloud?.configured&&typeof cloud.readTheme==="function");
  const cacheKey="britney-theme-publicada-v2:"+String(window.TIENDA?.supabase?.url||"local");
  function readCache(){
    try {
      const record=JSON.parse(localStorage.getItem(cacheKey)||"null");
      if(record&&Number.isSafeInteger(record.version)&&record.version>=0&&keys.every(k=>validColor(record.theme?.[k])))return {theme:normalize(record.theme),version:record.version};
    } catch {}
    return null;
  }
  function remember(){
    try{localStorage.setItem(cacheKey,JSON.stringify({theme:saved,version}));}catch{}
  }
  const cached=readCache();
  let saved=cached?.theme||normalize(online?palettes["Grafito y platino"]:null),version=cached?.version??0,available=false,loadPromise=null,loading=false;
  function finishBoot(){window.BRITNEY_THEME_BOOT?.finish();document.documentElement.classList?.remove("theme-loading");}
  async function readWithDeadline(){
    let timer;
    try{return await Promise.race([cloud.readTheme(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Tiempo de espera de apariencia agotado.")),5000);})]);}
    finally{clearTimeout(timer);}
  }
  function load(retry=false){
    if(loadPromise&&(loading||!retry||available||!online))return loadPromise;
    loading=true;
    loadPromise=(async()=>{
      if(online){
        try{const data=await readWithDeadline();version=data.version;saved=normalize(data.data);available=true;remember();}
        catch{available=false;}
      }
      // La página se revela solo después de aplicar todos los colores. Una respuesta
      // tardía no puede cambiar el tema una vez vencido el plazo.
      apply(saved);finishBoot();loading=false;
      return {theme:{...saved},version,available};
    })();
    return loadPromise;
  }
  load();
  const openButton=$("appearanceOpen"),dialog=$("appearanceDialog");
  if(openButton&&dialog){
    let draft={...saved},busy=false;
    const controls=$("themeColors"),select=$("themePreset"),form=$("themeForm"),saveButton=$("themeSave");
    select.innerHTML='<option value="">Personalizada</option>'+Object.keys(palettes).map(n=>'<option>'+n+'</option>').join("");
    const gallery=$("themePaletteGrid");
    if(gallery){
      gallery.innerHTML=Object.entries(palettes).map(([name,p])=>'<button type="button" class="palette-tile" data-palette="'+name+'" aria-pressed="false"><span class="palette-stripes">'+[p.header,p.primary,p.accent,p.background].map(c=>'<span style="background:'+c+'"></span>').join("")+'</span><span class="palette-title">'+name+'</span></button>').join("");
      gallery.addEventListener("click",e=>{const name=e.target.closest?.("button[data-palette]")?.dataset.palette;if(!busy&&palettes[name]){draft=normalize(palettes[name]);render();}});
    }
    controls.innerHTML=keys.map(k=>'<label class="theme-color"><span>'+labels[k]+'</span><span class="theme-color-value"><input type="color" id="theme-'+k+'" aria-label="'+labels[k]+'"><output id="hex-'+k+'"></output></span></label>').join("");
    const status=(msg,kind="")=>{$("themeStatus").textContent=msg;$("themeStatus").className="status "+kind;};
    function match(){return Object.keys(palettes).find(n=>keys.every(k=>draft[k]===palettes[n][k]))||"";}
    function render(){
      select.value=match();
      if(gallery)for(const tile of gallery.querySelectorAll("button[data-palette]"))tile.setAttribute("aria-pressed",String(tile.dataset.palette===select.value));
      for(const k of keys){const input=$("theme-"+k);if(input.value.toUpperCase()!==draft[k])input.value=draft[k];$("hex-"+k).textContent=draft[k];}
      apply(draft);
      apply(draft,$("themePreview"));
      saveButton.disabled=busy||!available;
    }
    function setBusy(on){
      busy=on;saveButton.disabled=on||!available;
      for(const el of form.querySelectorAll("input,select,button"))el.disabled=on;
      saveButton.disabled=on||!available;$("closeAppearance").disabled=on;
    }
    openButton.addEventListener("click",async()=>{
      openButton.disabled=true;
      try{await load(!available);draft={...saved};render();status(available?"Personaliza la tienda y publica cuando estés conforme.":"No se pudo conectar con la apariencia online. Puedes ver una vista previa; vuelve a abrir este panel cuando recuperes la conexión.","");
        if(!dialog.open)dialog.showModal();
      }finally{openButton.disabled=false;}
    });
    select.addEventListener("change",()=>{if(palettes[select.value]){draft=normalize(palettes[select.value]);render();}});
    for(const key of keys)$("theme-"+key).addEventListener("input",e=>{if(validColor(e.target.value)){draft={...draft,[key]:e.target.value.toUpperCase()};render();}});
    $("themeReset").addEventListener("click",()=>{draft=normalize(null);render();status("Paleta original restaurada en la vista previa.");});
    function close(){if(!busy){apply(saved);dialog.close();}}
    $("closeAppearance").addEventListener("click",close);$("themeCancel").addEventListener("click",close);
    dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault();else apply(saved);});
    dialog.addEventListener("close",()=>apply(saved));
    form.addEventListener("submit",async e=>{
      e.preventDefault();if(busy||!available)return;
      setBusy(true);status("Publicando la apariencia…");
      try{
        const next=await cloud.saveTheme({data:normalize(draft),version});
        version=next;saved=normalize(draft);remember();apply(saved);
        status("Apariencia publicada. Los clientes la verán al volver a cargar la tienda.","success");
      }catch(err){status("No se guardaron los cambios: "+err.message,"error");}
      finally{setBusy(false);}
    });
  }
  return {palettes,normalize,tokens,apply,load,contrast};
})();
