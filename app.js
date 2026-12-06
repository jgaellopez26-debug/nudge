// Nudge - lógica de la app
console.log("Nudge listo");

// 1. La fecha de arriba
const fecha = document.getElementById("fecha");
fecha.textContent = new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long"
});

// 2. Cambiar de pantalla con la barra de abajo
const pantallas = document.querySelectorAll(".pantalla");
const botonesBarra = document.querySelectorAll(".barra button");

function irA(id) {
    pantallas.forEach(p => p.classList.toggle("activa", p.id === id));
    botonesBarra.forEach(b => b.classList.toggle("activo", b.dataset.ir === id));
}

botonesBarra.forEach(b => {
    b.addEventListener("click", () => irA(b.dataset.ir));
});

irA("hoy");

// 3. Elegir categoría (si tocas la misma otra vez, se desmarca)
const chips = document.querySelectorAll(".chips button");
let categoria = "";

chips.forEach(chip => {
    chip.addEventListener("click", () => {
        const yaActiva = chip.classList.contains("activo");
        chips.forEach(c => c.classList.remove("activo"));
        if (yaActiva) {
            categoria = "";
        } else {
            chip.classList.add("activo");
            categoria = chip.dataset.cat;
        }
    });
});

// 4. Pestañas Todas / Pendientes / Hechas
const pestanas = document.querySelectorAll(".pestanas button");
let filtro = "todas";

function marcarPestana() {
    pestanas.forEach(p => p.classList.toggle("activo", p.dataset.filtro === filtro));

}

pestanas.forEach(p => {
    p.addEventListener("click", () => {
        filtro = p.dataset.filtro;
        marcarPestana();
        render();
    });
});

pestanas.forEach(p => {
    p.addEventListener("click", () => {
        filtro = p.dataset.filtro;
        marcarPestana();
    });
});

marcarPestana();

// 5. Guardar tareas en el navegador
let tareas = JSON.parse(localStorage.getItem("nudge_tareas") || "[]");

function guardar() {
    localStorage.setItem("nudge_tareas", JSON.stringify(tareas));
    if (window.nudgeSync) nudgeSync();
}

// 6. Dibujar la lista
const lista = document.getElementById("lista");

function formatoCuando(texto) {
    if (!texto) return "";
    return new Date(texto).toLocaleString("es-MX", {
    day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true   
    });
}

function render() {
    lista.innerHTML = "";

    const visibles = tareas.filter(t => {
        if (filtro === "pendientes") return !t.hecha;
        if (filtro === "hechas") return t.hecha;
        return true;
    });

    if (visibles.length === 0) {
        lista.innerHTML = '<li class="vacio">No hay tareas por aquí</li>';
        return;
    }

    visibles.forEach(t => {
        const detalles = [];
        if (t.categoria) detalles.push(t.categoria);
        if (t.cuando) detalles.push(formatoCuando(t.cuando));
        if (t.repite === "dia") detalles.push("cada día");
        if (t.repite === "semana") detalles.push("cada semana");

        const li = document.createElement("li");
        li.className = t.hecha ? "tarea hecha" : "tarea";
        li.dataset.id = t.id;
        li.innerHTML = `
            <button class="check" data-accion="marcar">${t.hecha ? "✓" : ""}</button>
            <div class="info">
                <span class="titulo"></span>
                <span class="meta"></span>
            </div>
            <button class="editar" data-accion="editar">✎</button>
            <button class="borrar" data-accion="borrar">✕</button>
        `;
        li.querySelector(".titulo").textContent = t.titulo;
        li.querySelector(".meta").textContent = detalles.join(" · ");
        lista.appendChild(li);
    });
}

// 7. Marcar como hecha o borrar
lista.addEventListener("click", e => {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = Number(boton.closest("li").dataset.id);
        if (boton.dataset.accion === "editar") {
        abrirEditar(id);
        return;
    }

    if (boton.dataset.accion === "marcar") {
        const t = tareas.find(t => t.id === id);
        t.hecha = !t.hecha;
        t.hechaEn = t.hecha ? Date.now() : null;
    }
    if (boton.dataset.accion === "borrar") {
        tareas = tareas.filter(t => t.id !== id);
    }

    guardar();
    render();
});

// 8. Añadir una tarea nueva
const form = document.getElementById("captura");

form.addEventListener("submit", e => {
    e.preventDefault();

    const titulo = document.getElementById("nueva").value.trim();
    if (!titulo) return;

    tareas.unshift({
        id: Date.now(),
        titulo: titulo,
        categoria: categoria,
        cuando: document.getElementById("cuando").value,
        repite: document.getElementById("repite").value,
        hecha: false
    });

    guardar();
    form.reset();
    chips.forEach(c => c.classList.remove("activo"));
    categoria = "";
    render();
});

render();

// 9. Enfoque: referencias y ayudas
const reloj = document.getElementById("reloj");
const selTarea = document.getElementById("tareaEnfoque");
const inpHoras = document.getElementById("horas");
const inpMinutos = document.getElementById("minutos");
const ajuste = document.getElementById("ajuste");
const presets = document.getElementById("presets");
const btnIniciar = document.getElementById("btnIniciar");
const btnPausar = document.getElementById("btnPausar");
const btnReiniciar = document.getElementById("btnReiniciar");
const panelFin = document.getElementById("fin");

let enfoque = JSON.parse(localStorage.getItem("nudge_enfoque") || "null");
let timer = null;

function guardarEnfoque() {
    if (enfoque) {
        localStorage.setItem("nudge_enfoque", JSON.stringify(enfoque));
    } else {
        localStorage.removeItem("nudge_enfoque");
    }
}

function formato(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const dos = n => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
}

function duracionElegida() {
    const h = Number(inpHoras.value) || 0;
    const m = Number(inpMinutos.value) || 0;
    return (h * 60 + m) * 60 * 1000;
}
// 10. Selector de tarea
function llenarSelector() {
    const actual = selTarea.value;
    selTarea.innerHTML = '<option value="">Elige una tarea</option>';
    tareas.filter(t => !t.hecha).forEach(t => {
        const op = document.createElement("option");
        op.value = t.id;
        op.textContent = t.titulo;
        selTarea.appendChild(op);
    });
    selTarea.value = actual;
}

botonesBarra.forEach(b => {
    b.addEventListener("click", () => {
        if (b.dataset.ir === "enfoque") llenarSelector();
    });
});

// 11. Dibujar la pantalla y el reloj
function pintarEnfoque() {
    const estado = enfoque ? enfoque.estado : "libre";

    ajuste.hidden = estado !== "libre";
    presets.hidden = estado !== "libre";
    selTarea.disabled = estado !== "libre";
    btnIniciar.hidden = !(estado === "libre" || estado === "pausado");
    btnPausar.hidden = estado !== "corriendo";
    panelFin.hidden = estado !== "terminado";
    btnIniciar.textContent = estado === "pausado" ? "Continuar" : "Iniciar";

    if (estado === "libre") reloj.textContent = formato(duracionElegida());
    if (estado === "pausado") reloj.textContent = formato(enfoque.restante);
    if (estado === "terminado") reloj.textContent = "00:00";
    if (estado !== "corriendo") document.title = "Nudge";
    if (estado === "corriendo") tick();
}

function tick() {
    if (!enfoque || enfoque.estado !== "corriendo") return;
    const falta = enfoque.finEn - Date.now();
    if (falta <= 0) {
        terminar();
        return;
    }
    reloj.textContent = formato(falta);
    document.title = formato(falta) + " · Nudge";
}

function terminar() {
    clearInterval(timer);
    timer = null;
    enfoque.estado = "terminado";
    const sesiones = JSON.parse(localStorage.getItem("nudge_sesiones")  || "[]");
    sesiones.push({ fin: enfoque.finEn, ms: enfoque.total });
    localStorage.setItem("nudge_sesiones", JSON.stringify(sesiones));
    guardarEnfoque();
        if (window.nudgeSesion) nudgeSesion(enfoque.finEn, enfoque.total);
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    pintarEnfoque();
}

function arrancarTimer() {
    clearInterval(timer);
    timer = setInterval(tick, 500);
}
// 12. Botones de Enfoque
btnIniciar.addEventListener("click", () => {
    if (!enfoque) {
        const total = duracionElegida();
        if (total <= 0) return;
        enfoque = {
            estado: "corriendo",
            total: total,
            finEn: Date.now() + total,
            tareaId: selTarea.value ? Number(selTarea.value) : null
        };
    } else if (enfoque.estado === "pausado") {
        enfoque.estado = "corriendo";
        enfoque.finEn = Date.now() + enfoque.restante;
    }
    guardarEnfoque();
    arrancarTimer();
    pintarEnfoque();
});

btnPausar.addEventListener("click", () => {
    enfoque.restante = enfoque.finEn - Date.now();
    enfoque.estado = "pausado";
    clearInterval(timer);
    guardarEnfoque();
    pintarEnfoque();
});

btnReiniciar.addEventListener("click", () => {
    clearInterval(timer);
    enfoque = null;
    guardarEnfoque();
    pintarEnfoque();
});

presets.querySelectorAll("button").forEach(b => {
    b.addEventListener("click", () => {
        const min = Number(b.dataset.min);
        inpHoras.value = Math.floor(min / 60);
        inpMinutos.value = min % 60;
        pintarEnfoque();
    });
});

[inpHoras, inpMinutos].forEach(i => i.addEventListener("input", pintarEnfoque));

// 13. Al terminar el tiempo
document.getElementById("finHecha").addEventListener("click", () => {
    const t = tareas.find(t => t.id === enfoque.tareaId);
    if (t) {
        t.hecha = true;
        t.hechaEn = Date.now();
        guardar();
        render();
    }
    enfoque = null;
    guardarEnfoque();
    llenarSelector();
    pintarEnfoque();
});

document.getElementById("finDescanso").addEventListener("click", () => {
    inpHoras.value = 0;
    inpMinutos.value = 5;
    enfoque = null;
    guardarEnfoque();
    pintarEnfoque();
});

document.getElementById("finOtra").addEventListener("click", () => {
    enfoque = {
        estado: "corriendo",
        total: enfoque.total,
        finEn: Date.now() + enfoque.total,
        tareaId: enfoque.tareaId
    };
    guardarEnfoque();
    arrancarTimer();
    pintarEnfoque();
});

// Al abrir la app: recuperar lo que estaba en marcha
llenarSelector();
if (enfoque && enfoque.tareaId) selTarea.value = enfoque.tareaId;
if (enfoque && enfoque.estado === "corriendo") arrancarTimer();

pintarEnfoque();
// 14. Progreso
function clave(fecha) {
    return new Date(fecha).toLocaleDateString("sv-SE");
}

function minutosTexto(ms) {
    const min = Math.round(ms / 60000);
    if (min < 60) return min + " min";
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m ? h + " h " + m + " min" : h + " h";
}

function inicios() {
    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const diaSemana = (hoy.getDay() + 6) % 7;
    const semana = new Date(hoy);
    semana.setDate(hoy.getDate() - diaSemana);
    const mes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    return { hoy: hoy.getTime(), semana: semana.getTime(), mes: mes.getTime() };
}

function pintarProgreso() {
    const ini = inicios();

    const hechas = tareas.filter(t => t.hecha && t.hechaEn).map(t => t.hechaEn);
    const sesiones = JSON.parse(localStorage.getItem("nudge_sesiones") || "[]");

    const contar = desde => hechas.filter(ts => ts >= desde).length;
    const tiempo = desde => sesiones
        .filter(s => s.fin >= desde)
        .reduce((suma, s) => suma + s.ms, 0);

    document.getElementById("tareasHoy").textContent = contar(ini.hoy);
    document.getElementById("tareasSemana").textContent = contar(ini.semana);
    document.getElementById("tareasMes").textContent = contar(ini.mes);

    document.getElementById("tiempoHoy").textContent = minutosTexto(tiempo(ini.hoy));
    document.getElementById("tiempoSemana").textContent = minutosTexto(tiempo(ini.semana));
    document.getElementById("tiempoMes").textContent = minutosTexto(tiempo(ini.mes));

    // Días con actividad: una tarea hecha o una sesión de enfoque terminada
    const activos = new Set([...hechas, ...sesiones.map(s => s.fin)].map(clave));

    // Racha: días seguidos hasta hoy (o hasta ayer si hoy aún no hay actividad)
    let racha = 0;
    const d = new Date();
    if (!activos.has(clave(d))) d.setDate(d.getDate() - 1);
    while (activos.has(clave(d))) {
        racha++;
        d.setDate(d.getDate() - 1);
    }
    document.getElementById("racha").textContent = racha;

    // Calendario del mes
    const hoyFecha = new Date();
    const anio = hoyFecha.getFullYear();
    const mes = hoyFecha.getMonth();
    document.getElementById("mesTitulo").textContent =
        hoyFecha.toLocaleDateString("es-MX", { month: "long", year: "numeric" });

    const cal = document.getElementById("calendario");
    cal.innerHTML = "";

    function celda(texto, clase) {
        const div = document.createElement("div");
        div.textContent = texto;
        if (clase) div.className = clase;
        cal.appendChild(div);
    }

    const primero = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const diasMes = new Date(anio, mes + 1, 0).getDate();

    for (let i = 0; i < primero; i++) celda("", "vacio");

    for (let dia = 1; dia <= diasMes; dia++) {
        let clase = activos.has(clave(new Date(anio, mes, dia))) ? "activo" : "";
        if (dia === hoyFecha.getDate()) clase += " hoy";
        celda(dia, clase.trim());
    }
}

botonesBarra.forEach(b => {
    b.addEventListener("click", () => {
        if (b.dataset.ir === "progreso") pintarProgreso();
    });
});

pintarProgreso();

// 15. Editar tareas
const modalEditar = document.getElementById("modal-editar");
const editarTexto = document.getElementById("editar-texto");
const editarCuando = document.getElementById("editar-cuando");
const editarRepite = document.getElementById("editar-repite");
const editarChips = document.getElementById("editar-chips");
let editandoId = null;
let editarCategoria = "";

// Copiar las opciones de repetición del formulario de crear
editarRepite.innerHTML = document.getElementById("repite").innerHTML;

// Crear los chips de categoría copiando los de arriba
chips.forEach(chip => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = chip.textContent;
    b.dataset.cat = chip.dataset.cat;
    b.addEventListener("click", () => {
        const yaActiva = b.classList.contains("activo");
        editarChips.querySelectorAll("button").forEach(c => c.classList.remove("activo"));
        if (yaActiva) {
            editarCategoria = "";
        } else {
            b.classList.add("activo");
            editarCategoria = b.dataset.cat;
        }
    });
    editarChips.appendChild(b);
});

function abrirEditar(id) {
    const t = tareas.find(t => t.id === id);
    if (!t) return;
    editandoId = id;
    editarTexto.value = t.titulo;
    editarCuando.value = t.cuando || "";
    editarRepite.value = t.repite || "";
    editarCategoria = t.categoria || "";
    editarChips.querySelectorAll("button").forEach(b =>
        b.classList.toggle("activo", b.dataset.cat === editarCategoria));
    modalEditar.classList.remove("oculto");
    editarTexto.focus();
}

function cerrarEditar() {
    modalEditar.classList.add("oculto");
    editandoId = null;
}

document.getElementById("editar-cancelar").addEventListener("click", cerrarEditar);

document.getElementById("editar-guardar").addEventListener("click", () => {
    const nuevo = editarTexto.value.trim();
    if (!nuevo) return;
    const t = tareas.find(t => t.id === editandoId);
    t.titulo = nuevo;
    t.categoria = editarCategoria;
    t.cuando = editarCuando.value;
    t.repite = editarRepite.value;
    guardar();
    render();
    cerrarEditar();
});

// 16. Mantener presionado (celular)
const menuTarea = document.getElementById("menu-tarea");
let menuId = null;
let pulsacion = null;
let inicioX = 0;
let inicioY = 0;

lista.addEventListener("pointerdown", e => {
    if (e.pointerType !== "touch") return;
    const li = e.target.closest("li.tarea");
    if (!li) return;
    inicioX = e.clientX;
    inicioY = e.clientY;
    pulsacion = setTimeout(() => {
        menuId = Number(li.dataset.id);
        menuTarea.classList.remove("oculto");
        if (navigator.vibrate) navigator.vibrate(30);
    }, 500);
});

lista.addEventListener("pointermove", e => {
    if (Math.abs(e.clientX - inicioX) > 10 || Math.abs(e.clientY - inicioY) > 10) {
        clearTimeout(pulsacion);
    }
});

["pointerup", "pointercancel"].forEach(ev => {
    lista.addEventListener(ev, () => clearTimeout(pulsacion));
});

lista.addEventListener("contextmenu", e => e.preventDefault());

document.getElementById("menu-editar").addEventListener("click", () => {
    menuTarea.classList.add("oculto");
    abrirEditar(menuId);
});

menuTarea.addEventListener("click", e => {
    if (e.target === menuTarea) menuTarea.classList.add("oculto");
});

// Registrar el service worker (para poder instalar la app)
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}