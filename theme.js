"use strict";
// Apariencia independiente del inventario. Solo se admiten colores hexadecimales.
window.BRITNEY_THEME=(()=>{
  const palettes={
    "Vino y champagne":{primary:"#761D47",header:"#42152E",hero:"#651937",accent:"#E9C995",background:"#FFF9F6",surface:"#FFFFFF",text:"#30232A"},
    "Azul noche y oro":{primary:"#174778",header:"#11243C",hero:"#193A5A",accent:"#EBCB8D",background:"#F6F8FC",surface:"#FFFFFF",text:"#202E42"},
    "Esmeralda elegante":{primary:"#18664F",header:"#123E35",hero:"#155644",accent:"#EBD3A6",background:"#F5FAF7",surface:"#FFFFFF",text:"#233831"},
    "Rosa sofisticado":{primary:"#9F3962",header:"#652548",hero:"#8C315A",accent:"#F3C9CF",background:"#FFF7FA",surface:"#FFFFFF",text:"#382731"},
    "Negro y oro":{primary:"#5A4327",header:"#181719",hero:"#242124",accent:"#EDCA83",background:"#FAF7EF",surface:"#FFFFFF",text:"#302B24"}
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
  let saved=normalize(null),version=0,available=false,loadPromise=null;
  const cloud=window.BRITNEY_CLOUD;
  apply(saved);
  function load(){
    if(loadPromise)return loadPromise;
    loadPromise=(async()=>{
      if(cloud?.configured&&typeof cloud.readTheme==="function"){
        try{const data=await cloud.readTheme();version=data.version;saved=normalize(data.data);available=true;apply(saved);}
        catch{available=false;}
      }
      return {theme:{...saved},version,available};
    })();
    return loadPromise;
  }
  // El sitio conserva su apariencia por defecto aunque aún no se haya creado la tabla.
  load();
  const openButton=$("appearanceOpen"),dialog=$("appearanceDialog");
  if(openButton&&dialog){
    let draft={...saved},busy=false;
    const controls=$("themeColors"),select=$("themePreset"),form=$("themeForm"),saveButton=$("themeSave");
    select.innerHTML='<option value="">Personalizada</option>'+Object.keys(palettes).map(n=>'<option>'+n+'</option>').join("");
    controls.innerHTML=keys.map(k=>'<label class="theme-color"><span>'+labels[k]+'</span><span class="theme-color-value"><input type="color" id="theme-'+k+'" aria-label="'+labels[k]+'"><output id="hex-'+k+'"></output></span></label>').join("");
    const status=(msg,kind="")=>{$("themeStatus").textContent=msg;$("themeStatus").className="status "+kind;};
    function match(){return Object.keys(palettes).find(n=>keys.every(k=>draft[k]===palettes[n][k]))||"";}
    function render(){
      select.value=match();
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
      try{await load();draft={...saved};render();status(available?"Personaliza la tienda y publica cuando estés conforme.":"Vista previa disponible. Para guardar online, activa la apariencia en Supabase.","");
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
        version=next;saved=normalize(draft);apply(saved);
        status("Apariencia publicada. Los clientes la verán al volver a cargar la tienda.","success");
      }catch(err){status("No se guardaron los cambios: "+err.message,"error");}
      finally{setBusy(false);}
    });
  }
  return {palettes,normalize,tokens,apply,load,contrast};
})();
