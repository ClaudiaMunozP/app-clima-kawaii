// Coordenadas de Santiago de Chile
const LATITUD = -33.4489;
const LONGITUD = -70.6693;

const API_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LATITUD}&longitude=${LONGITUD}` +
  `&current=temperature_2m` +
  `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
  `&timezone=America%2FSantiago&forecast_days=6`;

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Elige el icono según el código de clima de Open-Meteo
function elegirIcono(codigo) {
  if (codigo <= 1) {
    return { imagen: "assets/sol.png", texto: "Soleado" };
  }
  if (codigo <= 3 || codigo === 45 || codigo === 48) {
    return { imagen: "assets/sol-nube.png", texto: "Parcialmente nublado" };
  }
  return { imagen: "assets/nubes-lluvia.png", texto: "Lluvia" };
}

// Convierte "2026-12-08" en una fecha, sin problemas de zona horaria
function fechaDesdeTexto(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function mostrarClimaActual(datos) {
  const hoy = fechaDesdeTexto(datos.daily.time[0]);
  const dia = String(hoy.getDate()).padStart(2, "0");

  document.getElementById("fecha").textContent =
    `${DIAS[hoy.getDay()]} ${dia} ${MESES[hoy.getMonth()]}, ${hoy.getFullYear()}`;

  document.getElementById("temperatura").textContent =
    `${Math.round(datos.current.temperature_2m)}° C`;

  document.getElementById("minmax").textContent =
    `MIN. ${Math.round(datos.daily.temperature_2m_min[0])}° / ` +
    `MÁX. ${Math.round(datos.daily.temperature_2m_max[0])}°`;
}

function mostrarPronostico(datos) {
  const lista = document.getElementById("pronostico");
  lista.innerHTML = "";

  // La posición 0 es hoy; mostramos los 5 días siguientes
  for (let i = 1; i <= 5; i++) {
    const fecha = fechaDesdeTexto(datos.daily.time[i]);
    const minima = Math.round(datos.daily.temperature_2m_min[i]);
    const maxima = Math.round(datos.daily.temperature_2m_max[i]);
    const icono = elegirIcono(datos.daily.weather_code[i]);

    const item = document.createElement("li");
    item.className = `dia dia--${i}`;
    item.innerHTML = `
      <span class="dia__nombre">${DIAS[fecha.getDay()]}</span>
      <span class="dia__temp">${minima}° / ${maxima}°</span>
      <img src="${icono.imagen}" alt="${icono.texto}">
    `;
    lista.appendChild(item);
  }
}

async function cargarClima() {
  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) {
      throw new Error(`Error al consultar el clima: ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    mostrarClimaActual(datos);
    mostrarPronostico(datos);
  } catch (error) {
    // Si falla, la página sigue mostrando los datos de ejemplo
    console.error(error);
  }
}

cargarClima();
