const API_URL = "https://rickandmortyapi.com/api/character";

/**
 * Obtiene los personajes utilizando la API nativa `fetch`.
 * @param {typeof fetch} [fetchImpl] Implementación de fetch (inyectable para pruebas).
 * @returns {Promise<Array<object>>}
 */
async function obtenerConFetch(fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch no está disponible en este entorno.");
  }

  const respuesta = await fetchImpl(API_URL);
  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status} al consultar con Fetch.`);
  }

  const datos = await respuesta.json();
  return Array.isArray(datos.results) ? datos.results : [];
}

/**
 * Obtiene los personajes utilizando `axios`.
 * @param {{ get: Function }} [axiosImpl] Instancia de axios (inyectable para pruebas).
 * @returns {Promise<Array<object>>}
 */
async function obtenerConAxios(axiosImpl = globalThis.axios) {
  if (!axiosImpl || typeof axiosImpl.get !== "function") {
    throw new Error("Axios no está cargado. Verifica la conexión o el script CDN.");
  }

  const respuesta = await axiosImpl.get(API_URL);
  const datos = respuesta && respuesta.data ? respuesta.data : {};
  return Array.isArray(datos.results) ? datos.results : [];
}

/**
 * Crea una tarjeta HTML segura para un personaje.
 * @param {object} personaje
 * @param {Document} doc
 * @returns {HTMLElement}
 */
function crearTarjetaPersonaje(personaje, doc) {
  const card = doc.createElement("article");
  card.className = "character-card";

  const img = doc.createElement("img");
  img.className = "character-image";
  img.src = personaje.image || "";
  img.alt = personaje.name || "Personaje";
  img.loading = "lazy";

  const info = doc.createElement("div");
  info.className = "character-info";

  const title = doc.createElement("h2");
  title.className = "character-name";
  title.textContent = personaje.name || "Sin nombre";

  const species = doc.createElement("p");
  species.className = "character-meta";
  species.textContent = `Especie: ${personaje.species || "Desconocida"}`;

  const badge = doc.createElement("span");
  const statusNormalizado = (personaje.status || "unknown").toLowerCase();
  let statusClase = "status-badge";
  if (statusNormalizado === "alive") statusClase += " status-alive";
  if (statusNormalizado === "dead") statusClase += " status-dead";

  badge.className = statusClase;
  badge.textContent = `Estado: ${personaje.status || "Desconocido"}`;

  info.appendChild(title);
  info.appendChild(species);
  info.appendChild(badge);
  card.appendChild(img);
  card.appendChild(info);

  return card;
}

/**
 * Renderiza la lista de personajes dentro del contenedor `#data-container`.
 * @param {Array<object>} personajes
 * @param {HTMLElement} container
 * @param {Document} [doc]
 */
function renderCharacters(personajes, container, doc = globalThis.document) {
  container.replaceChildren();

  if (!Array.isArray(personajes) || personajes.length === 0) {
    const empty = doc.createElement("p");
    empty.className = "status-message";
    empty.textContent = "No se encontraron personajes para mostrar.";
    container.appendChild(empty);
    return;
  }

  const fragment = doc.createDocumentFragment();
  for (const personaje of personajes) {
    fragment.appendChild(crearTarjetaPersonaje(personaje, doc));
  }
  container.appendChild(fragment);
}

/**
 * Inicializa los eventos de la interfaz en el navegador.
 */
function inicializarApp() {
  const fetchBtn = document.getElementById("fetch-btn");
  const axiosBtn = document.getElementById("axios-btn");
  const clearBtn = document.getElementById("clear-btn");
  const dataContainer = document.getElementById("data-container");
  const statusMessage = document.getElementById("status-message");

  if (!fetchBtn || !axiosBtn || !clearBtn || !dataContainer || !statusMessage) {
    return;
  }

  function setCargando(cargando) {
    fetchBtn.disabled = cargando;
    axiosBtn.disabled = cargando;
    clearBtn.disabled = cargando;
  }

  function actualizarEstado(texto, esError = false) {
    statusMessage.textContent = texto;
    statusMessage.classList.toggle("is-error", esError);
  }

  async function cargarPersonajes(metodo, solicitante) {
    setCargando(true);
    actualizarEstado(`Cargando personajes con ${metodo}...`);
    const inicio = performance.now();

    try {
      const personajes = await solicitante();
      const duracionMs = Math.round(performance.now() - inicio);
      renderCharacters(personajes, dataContainer);
      actualizarEstado(
        `Se cargaron ${personajes.length} personajes usando ${metodo} en ${duracionMs} ms.`
      );
    } catch (error) {
      dataContainer.replaceChildren();
      actualizarEstado(`Error con ${metodo}: ${error.message}`, true);
    } finally {
      setCargando(false);
    }
  }

  fetchBtn.addEventListener("click", () => {
    cargarPersonajes("Fetch", () => obtenerConFetch());
  });

  axiosBtn.addEventListener("click", () => {
    cargarPersonajes("Axios", () => obtenerConAxios());
  });

  clearBtn.addEventListener("click", () => {
    dataContainer.replaceChildren();
    actualizarEstado("Contenedor limpio. Selecciona Fetch o Axios para cargar personajes.");
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", inicializarApp);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    API_URL,
    obtenerConFetch,
    obtenerConAxios,
    renderCharacters,
    crearTarjetaPersonaje,
    inicializarApp,
  };
}
