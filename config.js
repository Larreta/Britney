// EDITA ESTE ARCHIVO PARA PERSONALIZAR TU TIENDA.
window.TIENDA = {
  nombre: "Britney",
  correoPedidos: "prof.pablolarreta@gmail.com",
  // Opcional: crea un formulario en https://formspree.io y pega aquí su ID público.
  // Si queda vacío, el navegador prepara un correo que el cliente debe enviar.
  formspreeId: "",
  // Cambia a false solo cuando reemplaces los productos, precios, fotos y existencias de ejemplo.
  catalogoDemo: true,
  // Muestra el aviso de últimas unidades cuando el stock sea igual o inferior a este valor.
  umbralStockBajo: 3,
  // Activación opcional de la administración online. Clave pública, nunca secreta.
  supabase: {url: "https://rtchrtlcrcnunoiefadh.supabase.co", publicKey: "sb_publishable_o0p3fWGktT3_Pws_5etBtQ_Ho-bwlrI"},
  // URL pública estable para las etiquetas impresas. Si cambias de dominio, actualiza esta dirección.
  urlTiendaPublica: "https://larreta.github.io/Britney/",
  moneda: "USD"
};
