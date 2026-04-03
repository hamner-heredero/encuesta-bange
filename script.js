/* ═══════════════════════════════════════════════════════════
   ENCUESTA BANGE 2020-2025  –  script.js
   ═══════════════════════════════════════════════════════════ */

// ── URL del Google Apps Script (reemplazar tras desplegar Code.gs) ──
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwQ48scMKfm8TCIWQjxvyS9_7neHP23uN_Chty7nWwvCmYXdQ9XUGEjOYkDISAdUsueow/exec';

// ── Preguntas Likert exactas de ENCUESTA.md ──────────────────────────

const CH_ROWS = [   // Capital Humano P7-P13
  'Los programas de capacitación han mejorado mis competencias profesionales',
  'Existen oportunidades reales de desarrollo y promoción',
  'La formación recibida es pertinente para mis funciones',
  'El banco invierte en el desarrollo del personal',
  'Las competencias del equipo han mejorado',
  'Dispongo de herramientas y recursos adecuados',
  'El ambiente laboral favorece aprendizaje e innovación'
];

const TD_ROWS = [   // Transformación Digital P16-P22
  'La plataforma digital es fácil de usar',
  'Los servicios digitales satisfacen mis necesidades',
  'La transformación digital ha sido exitosa',
  'Me siento seguro utilizando los canales digitales',
  'Recomendaría estos servicios',
  'Los canales digitales funcionan correctamente',
  'La banca digital facilita mis operaciones'
];

const GC_ROWS = [   // Gobernanza Corporativa P24-P30
  'BANGE opera con transparencia',
  'La gestión ha mejorado en los últimos años',
  'Confío en la solidez institucional',
  'Los procesos son claros',
  'Cumple con normativas bancarias',
  'La comunicación institucional es efectiva',
  'Responde a las necesidades de los clientes'
];

const EO_ROWS = [   // Expansión Operativa P31-P36
  'Las nuevas sucursales facilitan el acceso',
  'Los horarios son adecuados',
  'La ubicación es conveniente',
  'La red de cajeros es suficiente',
  'Los tiempos de espera son razonables',
  'La accesibilidad ha mejorado'
];

// ── Estado de navegación ─────────────────────────────────────────────
let currentSec = 1;
const TOTAL_SECS = 6;   // secciones visibles máximas

// ── Inicialización ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildLikert('likert-ch', CH_ROWS, 'ch');
  buildLikert('likert-td', TD_ROWS, 'td');
  buildLikert('likert-gc', GC_ROWS, 'gc');
  buildLikert('likert-eo', EO_ROWS, 'eo');
  updateProgress();

  // Escuchar cambio en P15 para mostrar/ocultar bloque digital
  document.querySelectorAll('input[name="p15"]').forEach(r =>
    r.addEventListener('change', toggleBloqueDigital)
  );
});

// ── Construir tabla Likert ───────────────────────────────────────────
function buildLikert(tableId, rows, prefix) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  if (!tbody) return;
  tbody.innerHTML = rows.map((text, i) => `
    <tr>
      <td>${text}</td>
      ${[1,2,3,4,5].map(v => `
        <td><input type="radio" name="${prefix}_${i}" value="${v}" aria-label="${text} – ${v}"></td>
      `).join('')}
    </tr>
  `).join('');
}

// ── Mostrar/ocultar P16-22 según P15 ────────────────────────────────
function toggleBloqueDigital() {
  const val = document.querySelector('input[name="p15"]:checked')?.value ?? '';
  const bloque = document.getElementById('bloque-digital');
  const usaDigital = val.startsWith('Sí');
  bloque.style.display = usaDigital ? 'block' : 'none';

  // Quitar required de las filas si se ocultan
  bloque.querySelectorAll('input[type="radio"]').forEach(r => {
    r.required = usaDigital;
  });
}

// ── Barra de progreso ────────────────────────────────────────────────
function updateProgress() {
  const pct = ((currentSec - 1) / (TOTAL_SECS - 1)) * 100;
  document.getElementById('progressBar').style.width = pct + '%';
}

// ── Obtener sección activa ───────────────────────────────────────────
function getSection(n) {
  return document.querySelector(`.section[data-sec="${n}"]`);
}

// ── Validar sección actual ───────────────────────────────────────────
function validateCurrent() {
  const sec = getSection(currentSec);

  // Radios obligatorios: verificar que cada grupo tenga al menos uno marcado
  const radioNames = new Set(
    [...sec.querySelectorAll('input[type="radio"]')]
      .filter(r => r.required || r.closest('table'))   // tablas Likert + radios sueltos
      .map(r => r.name)
  );

  for (const name of radioNames) {
    const group = sec.querySelectorAll(`input[name="${name}"]`);
    // Si el bloque digital está oculto, saltar sus radios
    if (group[0]?.closest('#bloque-digital')?.style.display === 'none') continue;
    const checked = [...group].some(r => r.checked);
    if (!checked) {
      alert('Por favor, responda todas las preguntas obligatorias antes de continuar.');
      return false;
    }
  }

  // Selects obligatorios
  for (const sel of sec.querySelectorAll('select[required]')) {
    if (!sel.value) {
      alert('Por favor, seleccione una opción en todos los campos obligatorios.');
      return false;
    }
  }

  return true;
}

// ── Siguiente sección ────────────────────────────────────────────────
function next() {
  if (!validateCurrent()) return;

  // Lógica condicional: si no es empleado, saltar sección II
  if (currentSec === 1) {
    const tipo = document.querySelector('input[name="p1"]:checked')?.value ?? '';
    if (tipo !== 'Empleado de BANGE') {
      getSection(2).dataset.skip = 'true';
    } else {
      delete getSection(2).dataset.skip;
    }
  }

  getSection(currentSec).classList.remove('active');
  currentSec++;

  // Saltar secciones marcadas
  while (getSection(currentSec)?.dataset.skip === 'true') currentSec++;

  getSection(currentSec)?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateProgress();
}

// ── Sección anterior ─────────────────────────────────────────────────
function back() {
  getSection(currentSec).classList.remove('active');
  currentSec--;

  while (currentSec > 1 && getSection(currentSec)?.dataset.skip === 'true') currentSec--;

  getSection(currentSec)?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateProgress();
}

// ── Recopilar datos del formulario ───────────────────────────────────
function collectData() {
  const fd = new FormData(document.getElementById('form'));
  const data = { timestamp: new Date().toISOString() };
  for (const [k, v] of fd.entries()) data[k] = v;

  // Likert: agrupar por prefijo
  ['ch','td','gc','eo'].forEach(prefix => {
    const rows = { ch: CH_ROWS, td: TD_ROWS, gc: GC_ROWS, eo: EO_ROWS }[prefix];
    rows.forEach((_, i) => {
      const val = document.querySelector(`input[name="${prefix}_${i}"]:checked`)?.value ?? '';
      data[`${prefix}_${i}`] = val;
    });
  });

  return data;
}

// ── Enviar encuesta ───────────────────────────────────────────────────
function enviar() {
  if (!validateCurrent()) return;

  const data = collectData();

  // Si no hay URL configurada, mostrar éxito directamente (modo demo)
  if (SCRIPT_URL === 'TU_URL_APPS_SCRIPT_AQUI') {
    console.log('Datos de la encuesta:', data);
    mostrarExito();
    return;
  }

  fetch(SCRIPT_URL, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' }
  })
    .then(r => r.json())
    .then(() => mostrarExito())
    .catch(err => {
      console.error(err);
      alert('Error al enviar. Por favor, inténtelo de nuevo.');
    });
}

// ── Pantalla de éxito ─────────────────────────────────────────────────
function mostrarExito() {
  document.querySelector('.body').innerHTML = `
    <div class="success">
      <div class="check">✅</div>
      <h2>¡Gracias por su participación!</h2>
      <p>Sus respuestas han sido registradas correctamente.</p>
      <p style="margin-top:10px">La información proporcionada será utilizada exclusivamente
      con fines académicos y de investigación, garantizando en todo momento
      la confidencialidad de los datos.</p>
    </div>
  `;
  document.getElementById('progressBar').style.width = '100%';
}
