# Britney · Tienda online de moda

Proyecto estático creado con HTML, CSS y JavaScript, sin PHP ni Node.js; puede funcionar con catálogo estático o con una conexión opcional a Supabase para autenticar y publicar desde el panel. El nombre Britney fue indicado para la tienda; no se ha verificado como marca registrada. Las fotos generadas y los 36 modelos, precios, colores, tallas y existencias incluidos son ejemplos de diseño, no un inventario real.

## 1. Abrir en tu computadora

Descomprime el ZIP. Abre `index.html` en Chrome, Firefox, Edge u otro navegador actual. Conserva los archivos JavaScript, la hoja de estilos y la carpeta `assets` en la misma ubicación. No necesitas instalar programas ni un servidor para probar el catálogo y el pedido por correo.

## Administración desde la web

El enlace **Administración** está arriba, al lado de Mi bolsa. Abre admin.html con un acceso por correo y contraseña; para activarlo sigue **INSTALACION-ADMIN.md** y ejecuta instalar-supabase.sql en tu proyecto Supabase. Una vez configurado, solo los usuarios autorizados pueden publicar el catálogo; puedes conservar el editor local como respaldo. Sin configurar el servicio, el formulario de acceso permanece bloqueado literalmente (no hay contraseña de demostración). Las secciones siguientes describen el funcionamiento estático y la alternativa de edición local. Cuando se activa el catálogo online, los clientes leen la base de datos y no el archivo estático después de la primera publicación.

## 2. Cambiar el nombre y el correo

Abre `config.js` con un editor de texto. Modifica los valores que se indican:

```js
nombre: "TU MARCA",
correoPedidos: "tu-nuevo-correo@ejemplo.com",
formspreeId: "",
catalogoDemo: true,
moneda: "USD"
```

No borres las comillas ni las comas. El correo actual es el indicado por el solicitante. Es una dirección pública dentro del sitio y del código, no una contraseña ni una clave privada.

## 3. Editar el catálogo

Abre `catalogo.js`. Cada objeto representa un modelo dentro de un catálogo. Modifica nombre, código, categoría, tipo (por ejemplo, Zapatillas o Eslabones), público (Mujer, Hombre o Unisex), precio en dólares, color, tallas y descripción. Los cinco catálogos iniciales son Cadenas, Calzado, Camisetas, Camisas y Bisutería y accesorios. La página crea automáticamente las categorías y tipos a partir de estos datos. Si añades otro producto, usa un identificador único. Para varios colores, añade `colores: ["Negro", "Beige"]` al objeto.

Para sustituir la foto de un producto, añade tu fotografía a `assets/` e indica la ruta dentro del producto:

```js
imagen: "assets/mi-foto.jpg",
```

Las imágenes de ejemplo están en `assets/producto-01.webp` hasta `assets/producto-36.webp`. Sustituye `assets/hero.webp` para cambiar el banner principal. Las imágenes de la demo fueron generadas con IA; carga fotos reales antes de utilizarla como tienda comercial. Cambia `catalogoDemo` a `false` solo cuando tengas el inventario real.

## 4. Funcionamiento del formulario

El cliente entra a un catálogo, explora sus modelos, puede filtrar por tipo, público o búsqueda y ver modelos relacionados en la ficha individual. Elige artículos, tallas, colores y cantidades. Puede indicar también un pedido personalizado sin seleccionar artículos. La página pide datos de contacto y entrega, muestra el subtotal referencial y prepara el mensaje con todo el detalle del pedido.

**Modo inicial — correo:** el botón prepara una vista previa del mensaje y el cliente pulsa "Abrir correo". El navegador utiliza su aplicación de correo; el cliente debe pulsar Enviar. Si no tiene correo configurado, puede copiar el texto y enviarlo manualmente al destinatario mostrado. Este modo no envía automáticamente ni comprueba que el mensaje haya llegado. No se recopilan tarjetas ni pagos.

**Modo opcional — envío automático desde el formulario:** 
1. Crea una cuenta en https://formspree.io/ y verifica el correo de destino.
2. Crea un formulario nuevo y configura las notificaciones al correo que deseas.
3. Copia su ID público, que aparece al final de https://formspree.io/f/TU_ID.
4. En `config.js`, reemplaza `formspreeId: ""` con `formspreeId: "TU_ID"`.
5. Guarda y vuelve a publicar. El formulario usará una solicitud HTTPS, mostrará resultado de éxito o error y conservará la bolsa si falla. Realiza una compra de prueba y verifica que la notificación llegue realmente al destinatario.
6. Para cambiar de correo con Formspree, actualízalo también en su panel. El valor `correoPedidos` solo gobierna en modo correo y contacto visible.

Consulta las condiciones y límites de Formspree antes de operar. No publiques contraseñas ni claves privadas en el repositorio. Antes de publicar adapta el aviso de privacidad, añade tus condiciones de envío, cambios y devoluciones y confirma la disponibilidad y el precio de cada producto.

## 5. Guardar el proyecto en GitHub

1. Crea un repositorio nuevo en GitHub, por ejemplo `tienda-moda`.
2. Descomprime este ZIP y selecciona todos los archivos de su interior, incluyendo `assets/`.
3. En GitHub, usa **Add file → Upload files** para cargarlos. Debe quedar `index.html` en la raíz del repositorio.
4. Guarda los cambios con **Commit changes**.

Importante: GitHub Pages sirve contenido estático, pero sus límites excluyen el uso como alojamiento gratuito de una tienda comercial. Predetermina GitHub como repositorio, no como servidor comercial. Fuente: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

Para alojar el sitio comercial y usar el inicio de sesión protegido, conecta tu repositorio a un proveedor de hosting HTTPS que admita ese uso. Por ejemplo, Cloudflare permite desplegar HTML estático desde GitHub. Sigue su documentación y verifica las condiciones del plan: https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

No necesitas build ni dependencias adicionales: el directorio de salida debe ser la raíz del proyecto.

## Archivos

- index.html: estructura de la página y formulario.
- styles.css: diseño adaptable a escritorio, tablet y celular.
- config.js: nombre, destinatario, modo de envío y moneda.
- catalogo.js: datos del catálogo.
- app.js: buscador, filtros, detalles, bolsa y pedidos.
- assets/: fotografías WebP.
- .nojekyll: compatibilidad con servidores estáticos basados en GitHub Pages (solo para usos compatibles con sus límites).

## Control de stock e inventario

La tienda muestra unidades disponibles, un aviso de últimas unidades (configurable con `umbralStockBajo` en `config.js`) y un aviso **Agotado** cuando las existencias son cero. El carrito impide exceder el stock registrado. Las tarjetas y los filtros descuentan visualmente las unidades que el cliente ya tiene en su bolsa; si llega a cero, aparece «Agotado · en tu bolsa». Al quitar unidades, vuelve a mostrarse la cantidad disponible. Este cambio solo afecta a esa bolsa y no constituye una venta o reserva global. Los modelos agotados todavía se pueden consultar, pero no se pueden añadir a la bolsa. Las tallas o colores sin disponibilidad tampoco se pueden seleccionar para comprar.

### Actualizar existencias sin programar

1. Abre `inventario-local.html` dentro del proyecto.
2. Busca por nombre, referencia o categoría; revisa los indicadores de stock bajo y agotados.
3. Edita las unidades de cada modelo o variante, o registra una venta confirmada con **Venta −** y una reposición con **Entrada +**.
4. Pulsa **Descargar catálogo actualizado**. Se descargará `catalogo.js`.
5. Reemplaza el antiguo `catalogo.js` del proyecto por el descargado y publica los cambios. Los compradores verán el nuevo stock al cargar el sitio actualizado.
6. Si usas el editor HTML independiente, importa el último catálogo antes de hacer nuevos cambios para evitar sobrescribir datos recientes.

El editor local no autentica usuarios ni modifica el sitio publicado por sí solo. La navegación enlaza al panel online admin.html, no al editor local. El stock de los 36 modelos es ilustrativo; actualízalo con tu inventario real.

### Estructura para editar directamente

Un modelo de talla única puede tener `"stock": 12`. Para controlar por talla y color, el modelo puede usar `"inventario": [{"talla":"M","color":"Negro","stock":3}]`; declara una fila por variante. La tienda suma las filas de las combinaciones válidas y no permite vender una combinación sin fila o con stock cero. Si no existe el arreglo `inventario`, el stock se comparte entre todas las tallas y los colores de ese modelo.

### Limitación del sitio estático

Preparar un correo o enviar una solicitud a Formspree no descuenta las existencias reales: una solicitud no es una venta confirmada. El panel permite registrar las ventas confirmadas y publicar el archivo actualizado. El control impide sobrepasar el stock mostrado en una bolsa individual, pero dos personas pueden solicitar las mismas unidades antes de una actualización. El panel online opcional comparte el último catálogo publicado mediante Supabase; no realiza reservas atómicas ni sincroniza pestañas ya abiertas en tiempo real.

## Registrar nuevos artículos, categorías y códigos QR

No hay un límite fijo de modelos en el código. La tienda muestra los productos por páginas de 12 y el panel de administración por bloques de 50. La cantidad práctica depende de la memoria del dispositivo, del tamaño de las fotos y de la capacidad del alojamiento.

1. Abre `inventario-local.html` (o el editor independiente Britney-inventario.html).
2. Pulsa **+ Nuevo producto**. Completa la referencia, nombre, categoría (puede ser nueva), tipo, precio, público, tallas, colores y existencias. La foto se puede cargar desde la computadora, utilizar mediante URL HTTPS, o dejar pendiente. Las fotos cargadas se comprimen y se incluyen dentro de `catalogo.js` para facilitar la publicación.
3. Para registrar por código QR, abre **Leer código QR**. Un lector USB que actúa como teclado escribe el código en el campo; pulsa Enter si el lector no lo hace automáticamente. También puedes pegar el contenido de un QR leído con un teléfono, usar cámara o cargar una fotografía si el navegador ofrece BarcodeDetector y acceso de cámara.
4. Si el QR del artículo ya está registrado, se abre su ficha de inventario. Si no existe, se abre un producto nuevo con el código prellenado. Completa los datos que el QR no contiene; un QR de fabricante no necesariamente incluye nombre, precio, tallas o stock y no se consulta automáticamente un catálogo externo. No se abren enlaces leídos del QR.
5. Guarda el producto. Para editarlo después, abre su ficha y pulsa **Editar producto**. Puedes generar una etiqueta QR interna por referencia con **Generar QR** y descargarla como PNG.
6. Al terminar, pulsa **Descargar catálogo actualizado**, guarda el archivo `catalogo.js` y reemplaza el que está publicado. El panel local no modifica el sitio de manera automática. Si usas el editor independiente posteriormente, importa primero el catálogo más reciente.

La cámara y la lectura de fotos requieren un navegador que implemente BarcodeDetector; en navegadores que no lo tengan, usa un lector USB o escanea el QR desde el teléfono y pega el código. La cámara requiere permiso y un contexto seguro compatible. La generación de etiquetas QR funciona localmente sin servicios externos.
