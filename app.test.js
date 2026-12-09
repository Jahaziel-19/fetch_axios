const test = require("node:test");
const assert = require("node:assert/strict");
const { API_URL, obtenerConFetch, obtenerConAxios, renderCharacters } = require("./app");

function crearDomMock() {
  function crearNodo(tagName) {
    return {
      tagName,
      className: "",
      textContent: "",
      src: "",
      alt: "",
      loading: "",
      children: [],
      appendChild(child) {
        if (child.tagName === "#fragment") {
          this.children.push(...child.children);
        } else {
          this.children.push(child);
        }
        return child;
      },
      replaceChildren() {
        this.children = [];
      },
    };
  }

  return {
    createElement(tag) {
      return crearNodo(tag);
    },
    createDocumentFragment() {
      return crearNodo("#fragment");
    },
  };
}

const PERSONAJES_MOCK = [
  {
    id: 1,
    name: "Rick Sanchez",
    status: "Alive",
    species: "Human",
    image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  },
  {
    id: 2,
    name: "Morty Smith",
    status: "Alive",
    species: "Human",
    image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
  },
];

test("obtenerConFetch consulta API_URL y devuelve results", async () => {
  let urlLlamada = null;
  const mockFetch = async (url) => {
    urlLlamada = url;
    return {
      ok: true,
      status: 200,
      async json() {
        return { results: PERSONAJES_MOCK };
      },
    };
  };

  const resultado = await obtenerConFetch(mockFetch);
  assert.equal(urlLlamada, API_URL);
  assert.deepEqual(resultado, PERSONAJES_MOCK);
});

test("obtenerConFetch lanza error cuando la respuesta HTTP no es exitosa", async () => {
  const mockFetchError = async () => ({
    ok: false,
    status: 500,
  });

  await assert.rejects(() => obtenerConFetch(mockFetchError), /Error HTTP 500/);
});

test("obtenerConAxios consulta API_URL y devuelve results desde response.data", async () => {
  let urlLlamada = null;
  const mockAxios = {
    async get(url) {
      urlLlamada = url;
      return { data: { results: PERSONAJES_MOCK } };
    },
  };

  const resultado = await obtenerConAxios(mockAxios);
  assert.equal(urlLlamada, API_URL);
  assert.deepEqual(resultado, PERSONAJES_MOCK);
});

test("obtenerConAxios propaga errores de red o solicitud", async () => {
  const mockAxiosError = {
    async get() {
      throw new Error("Network Error");
    },
  };

  await assert.rejects(() => obtenerConAxios(mockAxiosError), /Network Error/);
});

test("renderCharacters renderiza tarjetas en data-container y maneja lista vacía", () => {
  const doc = crearDomMock();
  const container = doc.createElement("div");

  renderCharacters(PERSONAJES_MOCK, container, doc);
  assert.equal(container.children.length, 2);
  assert.equal(container.children[0].className, "character-card");
  assert.equal(container.children[0].children[0].src, PERSONAJES_MOCK[0].image);
  assert.equal(container.children[0].children[1].children[0].textContent, "Rick Sanchez");

  renderCharacters([], container, doc);
  assert.equal(container.children.length, 1);
  assert.match(container.children[0].textContent, /no se encontraron personajes/i);
});
