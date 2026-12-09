# Consumo de APIs con Fetch y Axios (`fetch_axios`)

Aplicación web sencilla para consultar personajes de la API pública de [Rick & Morty](https://rickandmortyapi.com/documentation/#get-all-characters) comparando el uso de `fetch` y `axios`.

## Archivos

- `index.html`: Estructura HTML con los botones de Fetch/Axios y el contenedor `#data-container`.
- `styles.css`: Estilos responsivos para las tarjetas de personajes y estados de carga/error.
- `app.js`: Funciones `obtenerConFetch`, `obtenerConAxios` y `renderCharacters` para consultar y mostrar los personajes.
- `app.test.js`: Pruebas unitarias con `node:test`.

## Uso

1. Abre `index.html` directamente en tu navegador (o sírvelo con una extensión como Live Server / `npx serve`).
2. Haz clic en **Obtener con Fetch** o **Obtener con Axios** para consultar `https://rickandmortyapi.com/api/character`.

## Pruebas

```bash
npm test
```
