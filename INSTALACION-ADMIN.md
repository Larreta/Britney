# Activar la administración de Britney

El menú Administración abre admin.html. Es un panel de acceso por correo y contraseña, separado de la navegación de compra pero dentro del mismo sitio. No utiliza PHP ni contiene una contraseña fija. La URL y la clave pública de tu proyecto Britney ya están incorporadas en config.js. Las tablas, el usuario administrador y la desactivación del registro se configuraron en tu panel. Falta publicar los archivos en un alojamiento HTTPS y probar el acceso real. No repitas los pasos de instalación si tu proyecto ya está configurado.

## 1. Configurar la base y la cuenta

1. En https://supabase.com/dashboard crea una cuenta y un proyecto nuevo. Conserva la contraseña de la base de datos en privado; no es la contraseña de acceso de tu tienda.
2. Abre **SQL Editor** y crea una consulta nueva. Copia todo el archivo instalar-supabase.sql, pulsa Run y verifica que no haya errores.
3. En **Authentication → Users**, crea un usuario con el correo de quien administrará Britney. Establece tú su contraseña robusta y confirma el correo mediante las opciones del panel. No compartas la contraseña por chat ni en archivos. En la configuración de autenticación, deja Email habilitado y deshabilita el registro público de nuevos usuarios.
4. Copia el UUID del usuario que acabas de crear. En SQL Editor ejecuta esta consulta, sustituyendo el UUID de ejemplo por el real:
   ```sql
   insert into public.britney_admins(user_id)
   values ('00000000-0000-0000-0000-000000000000')
   on conflict do nothing;
   ```
   No uses el UUID de ejemplo. Puedes autorizar más personas añadiendo sus UUID. Para quitar un administrador, elimina su fila en britney_admins desde SQL Editor.
5. Obtén la **Project URL** y la **Publishable key** del proyecto desde Connect / Settings → API Keys. Debe empezar por sb_publishable_. No uses una clave sb_secret_, service_role ni la contraseña de la base de datos.
6. En config.js modifica exclusivamente los dos datos públicos:
   ```js
   supabase: {url: "https://TU-PROYECTO.supabase.co", publicKey: "sb_publishable_TU_CLAVE_PUBLICA"},
   ```
   No pongas credenciales privadas en este archivo.

## 2. Publicar y entrar

Sube el contenido del ZIP a tu repositorio de código y conéctalo a un alojamiento comercial de sitios estáticos HTTPS, como Cloudflare Pages, siguiendo las condiciones del proveedor. GitHub Pages no permite emplearlo como alojamiento gratuito de una tienda online y desaconseja transmitir contraseñas en sus páginas. Puedes seguir utilizando GitHub como repositorio del código.

En la tienda publicada pulsa **Administración**, arriba a la derecha, al lado de Mi bolsa. Introduce el correo y contraseña del usuario autorizado. No hay registro público de administradores.

La primera vez verás los modelos de ejemplo. Registra los reales, importa un catálogo anterior si lo tienes y pulsa **Publicar en tienda**. Mantén activado el aviso de catálogo de ejemplo hasta que todos los artículos y existencias sean reales. Cada publicación crea una nueva versión, protegida por los permisos del servidor, y los clientes ven los cambios al entrar o recargar. El respaldo se descarga localmente. Cerrar o recargar el panel termina la sesión local; no se almacena la contraseña ni el token en localStorage.

### Qué protege el sistema

- Las páginas y archivos de código de un sitio estático son públicos. La protección real se aplica a los cambios en la base de datos: solo un usuario autenticado cuyo UUID esté autorizado puede publicar. Las tablas permiten lectura del catálogo, no escritura directa desde el navegador; la función de publicación comprueba autorización y versión.
- Los datos del catálogo (incluidos los códigos identificadores de artículos) son públicos. No guardes datos personales de clientes, contraseñas, secretos u otra información privada en ellos.
- No hay un máximo fijo de artículos en el código. La publicación por lotes de lectura y una transacción de escritura dependen de la capacidad de la base, longitud de solicitud, conexión y tamaño de las fotos. Para catálogos grandes se recomienda almacenar las fotos en almacenamiento de objetos y guardar sus URL; el cliente descarga los datos de todos los modelos.
- Dos administradores no pueden sobrescribir una versión reciente accidentalmente desde el panel: la segunda publicación desde una versión anterior se rechaza. Descarga un respaldo antes de recargar y concilia tus cambios.
- No se descuentan las unidades automáticamente al preparar pedidos por correo. Las ventas confirmadas deben registrarse y publicarse desde el panel. No hay reserva atómica de compras ni actualización instantánea de pestañas abiertas: recarga para recibir la versión publicada.
- El archivo Britney-inventario.html es un editor local sin autenticación, independiente y sin capacidad de modificar la base de datos. Puedes exportar sus cambios y luego importarlos en el panel online. La vista previa descargable contiene una demostración local del editor y no autentica contra Supabase.

## 3. Pruebas imprescindibles antes de abrir a clientes

- Abre el sitio HTTPS: comprueba el catálogo y que Administración muestre el inicio de sesión. Prueba un correo o contraseña incorrectos y una cuenta válida no autorizada. Ninguna debe abrir el panel.
- Accede con tu usuario autorizado, agrega un modelo de prueba, publica, recarga en otro navegador y comprueba que aparece con su stock. Edita el stock a cero, publica y verifica Agotado. Elimina el modelo de prueba del archivo mediante edición local si no es real (no hay botón de eliminar en esta versión).
- Verifica que anon no puede ejecutar britney_publish ni escribir en britney_products y que una cuenta autenticada no autorizada no puede llamar la función de publicación. Comprueba las políticas RLS de las 3 tablas.
- Abre dos sesiones autorizadas y publica desde la primera. La segunda, si no recargó el catálogo, debe recibir un error al publicar. Cierra sesión y confirma que el panel vuelve al acceso.
- Prueba cámara o lector QR real en tu dispositivo, revisa los permisos del navegador y confirma los pedidos de correo.

Referencias oficiales:
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/database/functions
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

## Recuperación de contraseña por correo

Conserva el usuario existente y su permiso de administrador. No es necesario editar las plantillas predeterminadas ni instalar SMTP para probar la recuperación con el correo autorizado del proyecto.

Abre el archivo de recuperación independiente en tu propio navegador, o la página `recuperar.html` desde un alojamiento HTTPS autorizado. Escribe tu correo, pulsa «Enviar correo de recuperación» y revisa la bandeja. En el mensaje original de Supabase, haz clic derecho en «Reset password» y selecciona «Copiar dirección del enlace», sin abrirlo. Pégalo exclusivamente en la herramienta de recuperación y verifica. Si tu plantilla personalizada envía un código numérico, también se acepta. La herramienta comprueba que el enlace sea de este proyecto, verifica el token de recuperación mediante la API HTTPS de Supabase, valida el permiso de administrador y permite elegir una nueva contraseña.

No compartas enlaces, códigos ni contraseñas. La recuperación en GitHub Pages está deshabilitada. El servicio de correo incluido tiene límites y destinatarios restringidos; si no llega el correo, revisa spam y la configuración SMTP antes de solicitar otro.

## QR público para las etiquetas de productos

La opción **Generar QR** ahora incluye un enlace HTTPS del catálogo con la referencia del producto (por ejemplo, `https://larreta.github.io/Britney/?producto=CAD-001`). La cámara del celular abre directamente su ficha pública con foto, precio, descripción, tallas, colores, stock y opción de añadir a la bolsa; no se exige iniciar sesión. El mismo QR funciona en **Leer código QR** del inventario actualizado, por lector USB 2D, cámara compatible o texto del enlace. Los QR internos antiguos `BRITNEY:...` también siguen siendo reconocidos.

Para que funcione, sube la actualización de los archivos web al alojamiento existente. No vuelvas a instalar el SQL, no reemplaces tu base de datos ni cambies los usuarios. Antes de imprimir una etiqueta de un artículo nuevo, guarda y publica ese artículo desde el panel. Verifica el botón «Ver ficha pública». Los QR no contienen precios ni stock fijo: cargan el catálogo publicado cuando se abre el enlace. Si cambias el dominio, actualiza `urlTiendaPublica` de `config.js`; las etiquetas físicamente impresas conservan su dirección anterior.

Las etiquetas antiguas solo abren el inventario: vuelve a generarlas si quieres que funcionen directamente con la cámara del cliente. Para usar un producto real, desactiva el aviso de demostración solo después de sustituir el catálogo de ejemplo.
