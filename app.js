/* NAVEGACIÓN ENTRE SECCIONES */
function irSeccion(id) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.target === id);
  });
  document.querySelectorAll(".panel").forEach((p) => {
    p.classList.toggle("active", p.id === id);
  });
}

/* 1. CALCULADORA DE BENEFICIOS E INDEMNIZACIÓN */
function toggleFinPacto() {
  const esFijo = document.getElementById("c-tipo").value === "plazo_fijo";
  document.getElementById("c-fin-pacto-box").classList.toggle("hidden", !esFijo);
}

function toggleAsig() {
  const activa = document.getElementById("c-asig-check").checked;
  document.getElementById("c-asig-fields").classList.toggle("hidden", !activa);
  calcularLiquidacion();
}

function calcularLiquidacion() {
  const sueldo = parseFloat(document.getElementById("c-sueldo").value) || 0;
  const asigActiva = document.getElementById("c-asig-check").checked;
  const asigMonto = asigActiva ? (parseFloat(document.getElementById("c-asig-monto").value) || 0) : 0;
  const asigCond = document.getElementById("c-asig-cond").value;

  const remComputable = sueldo + asigMonto;
  const ingreso = new Date(document.getElementById("c-ingreso").value + "T00:00:00");
  const cese = new Date(document.getElementById("c-cese").value + "T00:00:00");
  const finPacto = new Date(document.getElementById("c-fin-pacto").value + "T00:00:00");
  const tipo = document.getElementById("c-tipo").value;
  const motivo = document.getElementById("c-motivo").value;

  const mCts = Math.min(6, Math.max(0, parseInt(document.getElementById("c-mcts").value) || 0));
  const mGrati = Math.min(6, Math.max(0, parseInt(document.getElementById("c-mgrati").value) || 0));
  const mVac = Math.min(11, Math.max(0, parseInt(document.getElementById("c-mvac").value) || 0));

  const gratiTrunca = (remComputable / 6) * mGrati;
  const bonif9 = gratiTrunca * 0.09;
  const ctsTrunca = ((remComputable + remComputable / 6) / 12) * mCts;
  const vacTruncas = (remComputable / 12) * mVac;

  let indemnizacion = 0;
  let detalleIndem = "No aplica por motivo de cese";

  if (motivo === "despido_arbitrario" && remComputable > 0) {
    const tope = remComputable * 12;
    if (tipo === "indeterminado") {
      const anios = Math.max(0, Math.floor((cese - ingreso) / (1000 * 60 * 60 * 24 * 365)));
      indemnizacion = Math.min(tope, 1.5 * remComputable * anios);
      detalleIndem = `${anios} año(s) x 1.5 rem. (tope 12 rem.)`;
    } else {
      const mesesRest = Math.max(0, Math.ceil((finPacto - cese) / (1000 * 60 * 60 * 24 * 30)));
      indemnizacion = Math.min(tope, 1.5 * remComputable * mesesRest);
      detalleIndem = `${mesesRest} mes(es) restante(s) x 1.5 rem. (tope 12 rem.)`;
    }
  }

  const total = ctsTrunca + gratiTrunca + bonif9 + vacTruncas + indemnizacion;

  document.getElementById("c-resultado").innerHTML = `
    <div class="res-line"><span>Sueldo básico</span><strong>S/ ${sueldo.toFixed(2)}</strong></div>
    <div class="res-line sky-line">
      <span>Asignación familiar (${asigActiva ? asigCond : "No aplica"})</span>
      <strong>S/ ${asigMonto.toFixed(2)}</strong>
    </div>
    <div class="res-line"><span>Remuneración computable</span><strong>S/ ${remComputable.toFixed(2)}</strong></div>
    <div class="res-line"><span>CTS trunca (${mCts} mes(es))</span><strong>S/ ${ctsTrunca.toFixed(2)}</strong></div>
    <div class="res-line"><span>Gratificación trunca (${mGrati} mes(es))</span><strong>S/ ${gratiTrunca.toFixed(2)}</strong></div>
    <div class="res-line"><span>Bonificación extraordinaria (9%)</span><strong>S/ ${bonif9.toFixed(2)}</strong></div>
    <div class="res-line"><span>Vacaciones truncas (${mVac} mes(es))</span><strong>S/ ${vacTruncas.toFixed(2)}</strong></div>
    <div class="res-line ${indemnizacion > 0 ? "danger-line" : ""}">
      <span>Indemnización (${detalleIndem})</span>
      <strong>S/ ${indemnizacion.toFixed(2)}</strong>
    </div>
    <div class="res-total">
      <span>TOTAL ESTIMADO</span>
      <span>S/ ${total.toFixed(2)}</span>
    </div>
  `;
}

/* 2. CONTROL DE CONTRATOS (FECHA DE INICIO + FECHA DE VENCIMIENTO) */
let contratos = [
  {
    id: 1,
    trabajador: "Valeria Mendoza",
    modalidad: "Plazo fijo",
    puesto: "Suplencia legal",
    inicio: "2023-12-15",
    venc: "2026-12-20",
    tope: 36,
    indicio: false
  },
  {
    id: 2,
    trabajador: "Servicios Norte S.A.C.",
    modalidad: "Intermediación",
    puesto: "Mantenimiento",
    inicio: "2024-04-01",
    venc: "2027-03-10",
    tope: 36,
    indicio: true
  }
];

function registrarContrato() {
  const trabajador = document.getElementById("ct-trabajador").value.trim();
  const modalidad = document.getElementById("ct-modalidad").value;
  const puesto = document.getElementById("ct-puesto").value.trim() || "Puesto asignado";
  const inicio = document.getElementById("ct-inicio").value;
  const venc = document.getElementById("ct-venc").value;
  const tope = parseFloat(document.getElementById("ct-tope").value) || 12;
  const indicio = document.getElementById("ct-indicio").checked;

  if (!trabajador || !inicio || !venc) return;

  contratos.push({ id: Date.now(), trabajador, modalidad, puesto, inicio, venc, tope, indicio });
  renderContratos();
  actualizarSelectContratos();
  document.getElementById("ct-trabajador").value = "";
  document.getElementById("ct-puesto").value = "";
  document.getElementById("ct-indicio").checked = false;
}

function eliminarContrato(id) {
  contratos = contratos.filter((c) => c.id !== id);
  renderContratos();
  actualizarSelectContratos();
}

function renderContratos() {
  const tbody = document.getElementById("ct-tabla");
  const hoy = new Date();
  tbody.innerHTML = "";

  contratos.forEach((c) => {
    const fIni = new Date(c.inicio + "T00:00:00");
    const fVen = new Date(c.venc + "T00:00:00");
    const mesesTrans = Math.max(0, ((hoy - fIni) / (1000 * 60 * 60 * 24 * 30.44))).toFixed(1);
    const diasRest = Math.ceil((fVen - hoy) / (1000 * 60 * 60 * 24));

    let badge = "b-ok";
    let estado = "Vigente";

    if (c.indicio || parseFloat(mesesTrans) >= c.tope || diasRest < 0) {
      badge = "b-risk";
      estado = "Riesgo desnaturalización";
    } else if (diasRest <= 20 || parseFloat(mesesTrans) >= c.tope * 0.