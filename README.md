# Catálogo NClick

Catálogo web estático para productos personalizados. No usa dependencias, servidor ni base de datos: puedes abrir `index.html` directamente en un navegador.

## Actualizar productos

Edita el archivo `catalog-data.js`. Cada producto usa esta estructura:

```js
{
  id: 'nombre-unico-y-estable',
  name: 'Nombre del producto',
  category: 'Categoría',
  description: 'Descripción breve del producto.',
  image: './assets/mi-imagen.jpg',
  price: 'Bs 45',
}
```

- Mantén cada `id` único; usa minúsculas, números y guiones.
- Para agregar un producto, copia un bloque existente dentro de `products` y cambia sus valores.
- Para eliminarlo, borra su bloque completo.
- Guarda las imágenes en `assets/` y actualiza la ruta de `image`.
- Si una imagen no existe o falla al cargar, el sitio muestra `assets/placeholder.svg`.
- Las categorías del filtro se crean automáticamente a partir de los productos que existan.

## Configurar contacto

En la sección `contact` de `catalog-data.js`, completa los campos que quieras publicar:

```js
contact: {
  whatsappNumber: '59171234567',
  phone: '+591 71234567',
  email: 'contacto@tudominio.com',
  facebookUrl: 'https://www.facebook.com/tu-pagina',
  instagramUrl: 'https://www.instagram.com/tu-cuenta',
}
```

`whatsappNumber` debe contener sólo números e incluir el código de país. Cuando esté configurado, cada tarjeta mostrará un botón de consulta con el producto incluido en el mensaje. Los campos vacíos no se muestran en la web.

## Funciones incluidas

- Búsqueda por nombre, descripción o categoría, sin distinguir mayúsculas ni acentos.
- Filtro por categorías disponibles, contador de resultados y botón para limpiar filtros.
- URL compartible con la búsqueda y categoría activas.
- Tarjetas con carga diferida de imágenes y consulta directa por WhatsApp.
- Menú adaptable a móvil, navegación por teclado y estilos de impresión.
- Opción “Imprimir / Guardar como PDF” mediante el diálogo del navegador.

## Publicar

Sube todos los archivos del proyecto, incluida la carpeta `assets/` y `catalog-data.js`, a cualquier hosting estático. No existe panel de administración ni almacenamiento en el navegador: los cambios se hacen editando `catalog-data.js` y volviendo a publicar los archivos.
