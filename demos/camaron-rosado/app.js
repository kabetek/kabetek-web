/* Camarón Rosado · web con carta digital (propuesta de Kabetek). Platos y precios que envió el restaurante el 2026-12-20; p: null = falta el precio. */
{
  const WHATSAPP = "573019952480";            // número del restaurante
  const TASAS = { usd: null, bs: null };      // cuántos pesos vale $1 y cuántos Bs 1; con null esa moneda no se muestra
  const HORARIO = { dias: [0, 2, 3, 4, 5, 6], abre: 12, cierra: 22 }; // martes a domingo (de ejemplo)

  // n nombre · d descripción · p precio en pesos (null = por confirmar) · foto · real: foto a sangre (sin recortar) · tag etiqueta · op opciones [nombre, +pesos]
  const CATEGORIAS = [
    { id: "mar", titulo: "Marisquería", items: [
      { n: "Cazuela Camarón Rosado", p: 85000, foto: "cazuela-rosado", real: 1, tag: "De la casa" },
      { n: "Cazuela en crema de leche", d: "Zarzuela de mariscos en crema.", p: 85000, foto: "cazuela-crema", real: 1 },
      { n: "Camarones al ajillo", p: null, foto: "ajillo-plato", real: 1 },
      { n: "Camarones gratinados", p: null, foto: "gratinados", real: 1 },
      { n: "Camarones rebosados", p: null, foto: "rebosados", real: 1 },
      { n: "Asopado de camarón", p: null, foto: "asopado", real: 1 },
    ] },
    { id: "carta", titulo: "Carnes, pollo y pasta", items: [
      { n: "Solomo en salsa de camarón", p: 70000, foto: "solomo-camaron", real: 1 },
      { n: "Pechuga en salsa de camarones", p: 50000, foto: "pechuga-camarones", real: 1 },
      { n: "Pasta con camarones", p: null, foto: "pasta-camarones", real: 1 },
      { n: "Cordon bleu", d: "Empanizado y relleno de jamón y queso.", p: null, foto: "cordon-bleu", real: 1 },
    ] },
    { id: "pizzas", titulo: "Pizzas", items: [
      { n: "Pizza Marea Rosada", d: "Mejillones, calamar, almejas y camarón.", p: null, foto: "marea", tag: "La reina" },
      { n: "Pizza de camarones", p: null, foto: "pizza-camaron" },
    ] },
    { id: "bebidas", titulo: "Cócteles", items: [
      { n: "Mojito de frutos rojos", p: null, foto: "mojito", tag: "Viral" },
      { n: "Michelada", p: null, foto: "michelada" },
    ] },
  ];

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const fmt = (n, dec = 2) => new Intl.NumberFormat("es-VE", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  const EN = {
    cop: (n) => `$${fmt(n, 0)} COP`,
    usd: (n) => `US$ ${fmt(n / TASAS.usd)}`,
    bs: (n) => `Bs ${fmt(n / TASAS.bs)}`,
  };
  const MONEDAS = ["cop", "usd", "bs"].filter((m) => m === "cop" || TASAS[m]);
  let moneda = leer("cr-moneda", "cop");
  if (!MONEDAS.includes(moneda)) moneda = "cop";
  const precio = (n) => (n == null ? "Consultar" : EN[moneda](n));
  const enTodas = (n) => MONEDAS.map((m) => EN[m](n)).join(" · ");
  const todos = CATEGORIAS.flatMap((c) => c.items.map((it, i) => ({ ...it, key: `${c.id}-${i}`, cat: c })));
  const item = (key) => todos.find((x) => x.key === key);
  const mesa = (new URLSearchParams(location.search).get("mesa") || "").replace(/\D/g, "").slice(0, 3);

  /* ---------- horario y mesa ---------- */
  const ahora = new Date(Date.now() - 4 * 3600e3); // hora de Venezuela
  const hora = ahora.getUTCHours() + ahora.getUTCMinutes() / 60;
  const abierto = HORARIO.dias.includes(ahora.getUTCDay()) && hora >= HORARIO.abre && hora < HORARIO.cierra;
  $("#estado").className = "estado " + (abierto ? "estado-abierto" : "estado-cerrado");
  $("#estado").textContent = abierto ? "Abierto ahora" : "Cerrado ahora";
  if (mesa) { $("#mesa").hidden = false; $("#mesa").textContent = `Estás en la mesa ${mesa} · pide desde aquí`; }

  /* ---------- menú del día: se pregunta por WhatsApp ---------- */
  $("#menu-hoy").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`🦐 ¡Hola Camarón Rosado! ¿Qué hay de menú hoy y a qué precio?${mesa ? ` Estoy en la mesa ${mesa}.` : ""}`)}`;

  /* ---------- carta con pestañas ---------- */
  let pestana = "todo";
  const pestanas = [["todo", "Todo"], ...CATEGORIAS.map((c) => [c.id, c.titulo])];
  $("#pestanas").innerHTML = pestanas.map(([id, t]) => `<button type="button" role="tab" data-tab="${id}">${esc(t)}</button>`).join("");

  const pintarCarta = () => {
    document.querySelectorAll("#pestanas button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === pestana)));
    const lista = todos.filter((it) => pestana === "todo" || it.cat.id === pestana);
    $("#rejilla").innerHTML = lista.filter((it) => it.foto).map((it, i) => `
      <button class="plato${it.real ? " real" : ""}" type="button" data-item="${it.key}" style="animation-delay:${i * 50}ms">
        ${it.tag ? `<span class="reina-tag">${esc(it.tag)}</span>` : ""}
        <span class="foto"><img src="fotos/${it.foto}.webp" alt="${esc(it.n)}" loading="lazy"></span>
        <h3>${esc(it.n)}</h3><p>${esc(it.d || "")}</p>
        <span class="abajo"><span class="precio" data-p="${it.p ?? ""}">${precio(it.p)}</span><span class="mas" aria-hidden="true">+</span></span>
      </button>`).join("");
    const sinFoto = lista.filter((it) => !it.foto);
    $("#tambien").innerHTML = sinFoto.length ? `<h3>${pestana === "todo" ? "También en la carta" : "Más " + esc(CATEGORIAS.find((c) => c.id === pestana).titulo.toLowerCase())}</h3>` +
      sinFoto.map((it) => `<button class="linea-carta" type="button" data-item="${it.key}">
        <span class="n">${esc(it.n)}${it.d ? `<small>${esc(it.d)}</small>` : it.op ? `<small>${esc(it.op.map((o) => o[0]).join(" · "))}</small>` : ""}</span>
        <span class="relleno"></span><span class="precio" data-p="${it.p ?? ""}">${precio(it.p)}</span></button>`).join("") : "";
  };
  $("#pestanas").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { pestana = b.dataset.tab; pintarCarta(); } });

  /* ---------- moneda ---------- */
  document.querySelectorAll(".moneda button").forEach((b) => { b.hidden = !MONEDAS.includes(b.dataset.m); });
  $(".moneda").hidden = MONEDAS.length < 2;
  const pintarMoneda = () => {
    document.querySelectorAll(".moneda button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === moneda)));
    document.querySelectorAll("[data-p]").forEach((el) => { el.textContent = precio(el.dataset.p === "" ? null : Number(el.dataset.p)); });
    pintarBoton();
  };
  document.querySelectorAll(".moneda button").forEach((b) => b.addEventListener("click", () => { moneda = b.dataset.m; guardar("cr-moneda", moneda); pintarMoneda(); }));

  /* ---------- pedido ---------- */
  let pedido = leer("cr-pedido-2", []).filter((l) => item(l.key));
  const precioLinea = (l) => (item(l.key).p == null ? null : item(l.key).p + (l.extra || 0)); // null = por confirmar
  const total = () => pedido.reduce((t, l) => t + (precioLinea(l) || 0) * l.c, 0);
  const porConfirmar = () => pedido.some((l) => precioLinea(l) == null);
  const totalTexto = (enMoneda = precio) => (porConfirmar() ? (total() ? `${enMoneda(total())} + por confirmar` : "Por confirmar") : enMoneda(total()));
  const boton = $("#pedido-btn");
  function pintarBoton() {
    const n = pedido.reduce((t, l) => t + l.c, 0);
    boton.hidden = n === 0;
    $("#pedido-num").textContent = n;
    $("#pedido-total").textContent = n ? totalTexto() : "";
  }
  const agregar = (key, op, extra, c) => {
    const l = pedido.find((x) => x.key === key && x.op === op);
    if (l) l.c += c; else pedido.push({ key, op, extra, c });
    guardar("cr-pedido-2", pedido); pintarBoton();
  };

  // La foto del plato vuela hasta el botón del pedido
  const vuela = (desde, foto) => {
    const o = desde.getBoundingClientRect();
    boton.hidden = false;
    const d = boton.getBoundingClientRect();
    const c = document.createElement(foto ? "img" : "span");
    c.className = "vuela";
    if (foto) c.src = `fotos/${foto}.webp`; else { c.textContent = "🦐"; c.style.fontSize = "34px"; }
    const x0 = o.left + o.width / 2, y0 = o.top + Math.min(o.height / 2, 90);
    Object.assign(c.style, { left: x0 + "px", top: y0 + "px" });
    document.body.appendChild(c);
    const dx = d.left + d.width / 2 - x0, dy = d.top + d.height / 2 - y0;
    const a = c.animate([
      { transform: "translate(0,0) scale(1.4)" },
      { transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.45, 0) - 120}px) scale(1.1) rotate(-12deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0.6 },
    ], { duration: 750, easing: "cubic-bezier(.45,.05,.35,1)" });
    const fin = () => { c.remove(); boton.animate([{ transform: "translateX(-50%) scale(1)" }, { transform: "translateX(-50%) scale(1.12)" }, { transform: "translateX(-50%) scale(1)" }], { duration: 420, easing: "cubic-bezier(.3,1.6,.5,1)" }); };
    a.finished.then(fin, fin);
    setTimeout(() => { if (c.isConnected) fin(); }, 900);
  };

  /* ---------- diálogos ---------- */
  const velo = $("#velo");
  const abrir = (html) => {
    velo.innerHTML = `<div class="dialogo" role="dialog" aria-modal="true"><button class="cerrar" type="button" aria-label="Cerrar">×</button>${html}</div>`;
    velo.hidden = false; document.body.style.overflow = "hidden"; $(".cerrar", velo).focus();
  };
  const cerrar = () => { velo.hidden = true; velo.innerHTML = ""; document.body.style.overflow = ""; };
  velo.addEventListener("click", (e) => { if (e.target === velo || e.target.closest(".cerrar")) cerrar(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !velo.hidden) cerrar(); });

  const dialogoPlato = (key, origen) => {
    const it = item(key);
    let cant = 1;
    const extra = () => (it.op ? Number($("input[name=op]:checked", velo).dataset.extra) : 0);
    const pintarTotal = () => { $("[data-agregar] span", velo).textContent = precio(it.p == null ? null : (it.p + extra()) * cant); };
    abrir(`${it.foto ? `<img class="foto-dlg${it.real ? " real" : ""}" src="fotos/${it.foto}.webp" alt="">` : ""}
      <h3>${esc(it.n)}</h3>${it.d ? `<p class="desc">${esc(it.d)}</p>` : ""}
      <div class="tres">${it.p == null ? "<span>Precio por confirmar</span>" : MONEDAS.map((m) => `<span class="${m === moneda ? "activa" : ""}">${EN[m](it.p)}</span>`).join("")}</div>
      ${it.op ? `<div class="opciones" role="radiogroup" aria-label="Elige">${it.op.map(([o, x], i) => `<label class="chip"><input type="radio" name="op" value="${esc(o)}" data-extra="${x}" ${i ? "" : "checked"}><span>${esc(o)}${x ? ` +${precio(x)}` : ""}</span></label>`).join("")}</div>` : ""}
      <div class="fila-agregar"><div class="cantidad"><button type="button" data-c="-1" aria-label="Uno menos">−</button><b>1</b><button type="button" data-c="1" aria-label="Uno más">+</button></div>
      <button class="boton rojo" type="button" data-agregar>Agregar · <span>${precio(it.p)}</span></button></div>`);
    const dlg = $(".dialogo", velo);
    dlg.addEventListener("change", pintarTotal);
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]");
      if (b) { cant = Math.max(1, cant + Number(b.dataset.c)); $(".cantidad b", dlg).textContent = cant; pintarTotal(); }
      if (e.target.closest("[data-agregar]")) {
        const op = $("input[name=op]:checked", dlg)?.value || "";
        agregar(key, op, extra(), cant);
        cerrar();
        if (origen) { origen.classList.remove("ok"); void origen.offsetWidth; origen.classList.add("ok"); vuela(origen, it.foto); }
      }
    });
  };

  const enviarPorWhatsApp = (titulo, msg) => {
    abrir(`<h3>${esc(titulo)}</h3>
      <p class="para">Así le llega al WhatsApp de Camarón Rosado:</p>
      <div class="burbuja">${esc(msg)}</div>
      <a class="boton verde" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
      <button class="boton borde" type="button" data-seguir style="width:100%">Seguir mirando</button>`);
    $("[data-seguir]", velo).addEventListener("click", cerrar);
  };

  const dialogoPedido = () => {
    abrir(`<h3>Tu pedido</h3>
      ${pedido.map((l, i) => { const it = item(l.key); return `<div class="linea">${it.foto ? `<img src="fotos/${it.foto}.webp" alt="">` : ""}<div class="que">${esc(it.n)}${l.op ? `<small>${esc(l.op)}</small>` : ""}<small>${precioLinea(l) == null ? "Precio por confirmar" : precio(precioLinea(l)) + " c/u"}</small></div>
        <div class="cantidad"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar uno">−</button><b>${l.c}</b><button type="button" data-i="${i}" data-d="1" aria-label="Agregar uno">+</button></div></div>`; }).join("")}
      <div class="total"><span>Total</span><span>${totalTexto()}</span></div>
      <p class="total-otras">${MONEDAS.filter((m) => m !== moneda && total()).map((m) => EN[m](total())).join(" · ")}</p>
      <form class="campos" id="datos">
        <label for="p-nombre">Tu nombre</label><input id="p-nombre" name="nombre" required autocomplete="name">
        <label for="p-entrega">¿Cómo lo quieres?</label>
        <select id="p-entrega" name="entrega"><option ${mesa ? "selected" : ""}>En la mesa</option><option ${mesa ? "" : "selected"}>Para llevar</option><option>Delivery</option></select>
        <div class="campo-mesa campos"><label for="p-mesa">Número de mesa</label><input id="p-mesa" name="mesa" inputmode="numeric" value="${esc(mesa)}"></div>
        <div class="dir campos" hidden><label for="p-dir">Dirección</label><input id="p-dir" name="direccion" autocomplete="street-address" placeholder="Sector, calle y una referencia"></div>
        <label for="p-pago">¿Cómo pagas?</label>
        <select id="p-pago" name="pago"><option>Efectivo en pesos</option><option>Efectivo en $</option><option>Pago Móvil</option><option>Transferencia</option><option>Punto de venta</option></select>
        <button class="boton rojo" type="submit">Enviar pedido por WhatsApp</button>
      </form>`);
    const dlg = $(".dialogo", velo);
    const f = $("#datos", dlg);
    const ver = () => { $(".dir", dlg).hidden = f.entrega.value !== "Delivery"; $(".campo-mesa", dlg).hidden = f.entrega.value !== "En la mesa"; };
    ver();
    f.entrega.addEventListener("change", ver);
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-d]");
      if (!b) return;
      const l = pedido[b.dataset.i]; l.c += Number(b.dataset.d);
      if (l.c <= 0) pedido.splice(b.dataset.i, 1);
      guardar("cr-pedido-2", pedido); pintarBoton();
      if (pedido.length) dialogoPedido(); else cerrar();
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const lineas = pedido.map((l) => `• ${l.c} x ${item(l.key).n}${l.op ? ` (${l.op})` : ""} — ${precioLinea(l) == null ? "precio por confirmar" : EN.cop(precioLinea(l) * l.c)}`).join("\n");
      const entrega = f.entrega.value === "En la mesa" ? `Mesa ${f.mesa.value || "?"}` : f.entrega.value;
      const msg = `🦐 ¡Hola Camarón Rosado! Quiero pedir:\n\n${lineas}\n\nTotal: ${totalTexto(enTodas)}\nNombre: ${f.nombre.value}\nEntrega: ${entrega}${f.entrega.value === "Delivery" && f.direccion.value ? `\nDirección: ${f.direccion.value}` : ""}\nPago: ${f.pago.value}`;
      enviarPorWhatsApp("¡Pedido listo!", msg);
    });
  };

  /* ---------- reserva de celebraciones ---------- */
  const reserva = $("#reserva");
  const manana = new Date(Date.now() + 864e5);
  reserva.fecha.min = `${manana.getFullYear()}-${String(manana.getMonth() + 1).padStart(2, "0")}-${String(manana.getDate()).padStart(2, "0")}`;
  reserva.fecha.value = reserva.fecha.min;
  reserva.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = reserva;
    const [a, m, d] = r.fecha.value.split("-");
    const extras = [r.deco.checked && "decoración con globos", r.torta.checked && "torta", r.mascota.checked && "visita del Camarón Rosado 🦐"].filter(Boolean);
    const msg = `🎉 ¡Hola Camarón Rosado! Quiero reservar para una celebración:\n\n• ${r.tipo.value}\n• Fecha: ${d}/${m}/${a} a las ${r.hora.value}\n• Personas: ${r.personas.value}\n• Extras: ${extras.length ? extras.join(", ") : "ninguno"}\n• A nombre de: ${r.nombre.value}\n\n¿Tienen disponibilidad?`;
    enviarPorWhatsApp("¡Reserva lista!", msg);
  });

  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-item]");
    if (f && !e.target.closest(".dialogo")) dialogoPlato(f.dataset.item, f);
  });
  boton.addEventListener("click", dialogoPedido);
  pintarCarta();
  pintarMoneda();
}
