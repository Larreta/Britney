"use strict";
// Only public project configuration belongs in config.js. Passwords and tokens stay in memory.
window.BRITNEY_CLOUD=(()=>{
  const c=window.TIENDA.supabase||{};
  const url=String(c.url||"").replace(/\/$/,"");
  const key=String(c.publicKey||"");
  const requested=Boolean(url||key);
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  let session=null;
  function requireConfig(){if(!configured)throw Error("Conecta primero el proyecto Supabase con su URL y clave pública.");}
  async function request(path,{method="GET",body,auth=false}={}){
    requireConfig();
    const headers={apikey:key,"Accept":"application/json"};
    if(auth){
      if(!session||Date.now()>=session.expires)throw Error("Tu sesión caducó. Exporta los cambios pendientes y vuelve a iniciar sesión.");
      headers.Authorization="Bearer "+session.token;
    }
    if(body!==undefined)headers["Content-Type"]="application/json";
    const res=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",credentials:"omit",redirect:"error"});
    if(!res.ok){
      let data={};try{data=await res.json();}catch{}
      if(data.code==="40001")throw Error("Otra sesión publicó cambios primero. Exporta tu trabajo y vuelve a cargar el catálogo antes de continuar.");
      if(res.status===401||res.status===403)throw Error("Acceso no autorizado o sesión caducada.");
      throw Error("No se pudo completar la operación ("+res.status+"). Comprueba la configuración y conexión.");
    }
    return res.status===204?null:res.json();
  }
  async function signIn(email,password){
    session=null;
    const data=await request("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}});
    if(!data?.access_token||!data.user?.id)throw Error("No se pudo iniciar sesión.");
    session={token:data.access_token,expires:Date.now()+Number(data.expires_in||3600)*1000,email:data.user.email||email};
    try{
      const rows=await request("/rest/v1/britney_admins?select=user_id&limit=1",{auth:true});
      if(!Array.isArray(rows)||rows.length!==1||rows[0].user_id!==data.user.id)throw Error("Esta cuenta no tiene permiso de administración.");
      return {email:session.email,expires:session.expires};
    }catch(err){await signOut();throw err;}
  }
  async function signOut(){
    try{if(session&&Date.now()<session.expires)await request("/auth/v1/logout",{method:"POST",auth:true});}catch{}
    finally{session=null;}
  }
  async function state(){const rows=await request("/rest/v1/britney_state?id=eq.1&select=version,initialized,demo");if(!Array.isArray(rows)||rows.length!==1)throw Error("No se encontró la configuración del catálogo. Ejecuta el SQL de instalación.");return rows[0];}
  async function publicCatalog(){
    // Read by batches; verifies no publish occurred while the pages were loading.
    for(let attempt=0;attempt<3;attempt++){
      const start=await state();
      if(!start.initialized)return {...start,items:null};
      const items=[];let offset=0;
      for(;;){
        const rows=await request("/rest/v1/britney_products?select=data&order=position.asc,sku.asc&limit=200&offset="+offset);
        if(!Array.isArray(rows))throw Error("Respuesta de catálogo inválida.");
        if(!rows.length)break;
        rows.forEach(row=>items.push(row.data));offset+=rows.length;
      }
      const end=await state();
      if(String(start.version)===String(end.version))return {...end,items};
    }
    throw Error("El catálogo está cambiando. Vuelve a cargar la página.");
  }
  async function publish({items,version,demo}){
    const result=await request("/rest/v1/rpc/britney_publish",{method:"POST",auth:true,body:{expected_version:version,new_products:items,is_demo:demo}});
    if(!Number.isSafeInteger(result))throw Error("No se pudo verificar la versión nueva. Recarga el catálogo.");
    return result;
  }
  return {requested,configured,signIn,signOut,publicCatalog,publish};
})();
