import { createRequire as e } from "node:module";
import { BrowserWindow as t, app as n, dialog as r, ipcMain as i, safeStorage as a, screen as o } from "electron";
import s from "node:path";
import { fileURLToPath as c } from "node:url";
import l, { existsSync as u, mkdirSync as d, readFileSync as f, readdirSync as p, renameSync as m, rmSync as h, statSync as g, writeFileSync as _ } from "node:fs";
import { deflateRawSync as v, gunzipSync as y, gzipSync as b } from "node:zlib";
import x from "better-sqlite3-multiple-ciphers";
import { createCipheriv as ee, createDecipheriv as S, pbkdf2 as C, randomBytes as w, randomUUID as T, scrypt as E, timingSafeEqual as D } from "node:crypto";
import { Worker as O } from "node:worker_threads";
import k from "zlib";
import { Duplex as te, PassThrough as A, Transform as ne, pipeline as re } from "stream";
import { Blob as j } from "node:buffer";
import M, { Readable as ie, Transform as N } from "node:stream";
import { createRequire as P } from "module";
//#region \0rolldown/runtime.js
var F = (e, t) => () => (t || (e((t = { exports: {} }).exports, t), e = null), t.exports), ae = /* @__PURE__ */ e(import.meta.url), I = [
	{
		campo: "libro",
		label: "Libro"
	},
	{
		campo: "folio",
		label: "Folio"
	},
	{
		campo: "numero",
		label: "Número"
	},
	{
		campo: "fecha_emision",
		label: "Fecha de registro"
	},
	{
		campo: "fecha_evento",
		label: "Fecha del sacramento"
	},
	{
		campo: "ministro_id",
		label: "Celebrante"
	},
	{
		campo: "anotaciones",
		label: "Nota marginal"
	}
], oe = [
	{
		campo: "dni",
		label: "DNI"
	},
	{
		campo: "nombres",
		label: "Nombres"
	},
	{
		campo: "apellido_paterno",
		label: "Apellido paterno"
	},
	{
		campo: "apellido_materno",
		label: "Apellido materno"
	},
	{
		campo: "fecha_nacimiento",
		label: "Fecha de nacimiento"
	},
	{
		campo: "fecha_aproximada",
		label: "Fecha de nacimiento aproximada"
	},
	{
		campo: "lugar_nacimiento",
		label: "Lugar de nacimiento"
	},
	{
		campo: "padre",
		label: "Padre"
	},
	{
		campo: "madre",
		label: "Madre"
	}
], se = [{
	campo: "padrino_1",
	label: "Padrino"
}, {
	campo: "padrino_2",
	label: "Madrina"
}], ce = [
	{
		campo: "lugar",
		label: "Lugar del matrimonio"
	},
	{
		campo: "testigo_1",
		label: "Testigo 1"
	},
	{
		campo: "testigo_2",
		label: "Testigo 2"
	},
	{
		campo: "testigo_3",
		label: "Testigo 3"
	},
	{
		campo: "testigo_4",
		label: "Testigo 4"
	},
	{
		campo: "conyuge_1_bautismo_parroquia",
		label: "Parroquia de bautismo del esposo"
	},
	{
		campo: "conyuge_1_bautismo_fecha",
		label: "Fecha de bautismo del esposo"
	},
	{
		campo: "conyuge_2_bautismo_parroquia",
		label: "Parroquia de bautismo de la esposa"
	},
	{
		campo: "conyuge_2_bautismo_fecha",
		label: "Fecha de bautismo de la esposa"
	}
], le = oe.map((e) => e.campo);
function ue(e) {
	return e === "matrimonio" ? ce : se;
}
function de(e) {
	return ue(e).map((e) => e.campo);
}
function fe(e) {
	return e === "matrimonio" ? ["conyuge_1", "conyuge_2"] : ["persona"];
}
function pe(e, t) {
	return e === "sacramento" ? I : e === "detalle" ? ue(t) : oe;
}
function me(e, t) {
	let n = [
		...I,
		...oe,
		...se,
		...ce
	].find((e) => e.campo === t)?.label ?? t;
	return e === "conyuge_1" ? `${n} del esposo` : e === "conyuge_2" ? `${n} de la esposa` : n;
}
function he(e, t) {
	return t === "sacramento" ? e.sacramento : t === "persona" ? e.persona : t === "conyuge_1" || t === "conyuge_2" ? e[t] : e;
}
function ge(e, t) {
	return he(e, t);
}
function _e(e) {
	if (e == null) return null;
	let t = String(e).trim();
	return t === "" ? null : t;
}
function ve(e, t, n) {
	return _e(he(e, t)?.[n]);
}
function ye(e, t, n, r) {
	let i = n === "ministro_id" && r !== null ? Number(r) : r;
	if (t === "detalle") return {
		...e,
		[n]: i
	};
	if (t === "sacramento") return {
		...e,
		sacramento: {
			...e.sacramento,
			[n]: i
		}
	};
	let a = he(e, t);
	return {
		...e,
		[t]: {
			...a,
			[n]: i
		}
	};
}
function be(e, t) {
	let n = [], r = e.sacramento.tipo, i = [
		"sacramento",
		...fe(r),
		"detalle"
	];
	for (let a of i) for (let i of pe(a, r)) {
		let r = ve(e, a, i.campo), o = ve(t, a, i.campo);
		r !== o && n.push({
			parte: a,
			campo: i.campo,
			valor_anterior: r,
			valor_nuevo: o
		});
	}
	return n;
}
function xe(e, t) {
	let n = (e.cambios ?? []).filter((e) => e.id !== void 0 && e.campo_cambio === t && (e.estado === void 0 || e.estado === "aprobado"));
	return n.length === 0 ? e[t] : n.reduce((e, t) => t.id > e.id ? t : e).valor_nuevo ?? e[t];
}
var Se = 1e4, Ce = 3e5, we = 5e3, L = {
	cursor: "cursor",
	last_sync: "ultima_sync",
	notice: "aviso",
	key_registered: "clave_registrada",
	staff_history_cursor: "cursor_historial",
	data_version: "version_datos"
}, Te = {
	database: "prelatura-local.db",
	key: "prelatura-local.key",
	device: "prelatura-dispositivo.id",
	temp_database: "prelatura-reconstruccion.db",
	temp_key: "prelatura-reconstruccion.key",
	set_aside_folder: "bases-apartadas",
	logos_folder: "logos",
	backup_log: "registro-respaldos.json"
}, Ee = 2592e6, R = class extends Error {
	status;
	constructor(e, t) {
		super(e), this.name = "ServiceError", this.status = t;
	}
};
//#endregion
//#region electron/main/utils/helpers.ts
function z(e) {
	if (typeof e != "string") return null;
	let t = e.trim();
	return t === "" ? null : t;
}
function B(e, t = "Partida no encontrada.") {
	if (!Number.isInteger(e) || e <= 0) throw new R(t, 404);
	return e;
}
function De(e, t) {
	let n = 1;
	return Number.isInteger(e.pagina) && e.pagina > 0 && (n = e.pagina), {
		offset: (n - 1) * 20,
		total_pages: Math.max(1, Math.ceil(t / 20))
	};
}
function Oe(e) {
	return e.direccion === "desc" ? "DESC" : "ASC";
}
function V(e, t, n) {
	return [
		e,
		t,
		n
	].filter((e) => e).join(" ");
}
//#endregion
//#region electron/main/models/field_values.ts
var ke = "ministro_id";
function Ae(e, t, n) {
	return t !== ke || n === null ? n : e.prepare("SELECT client_id FROM ministros WHERE id = ?").get(Number(n))?.client_id ?? null;
}
function je(e, t, n) {
	if (t !== ke || n === null) return n;
	let r = e.prepare("SELECT id FROM ministros WHERE client_id = ?").get(n);
	return r ? String(r.id) : null;
}
function Me(e, t, n) {
	if (t !== ke || n === null) return n;
	let r = e.prepare("SELECT titulo, nombre, apellido_paterno, apellido_materno FROM ministros WHERE client_id = ?").get(n);
	return r ? [r.titulo, V(r.nombre, r.apellido_paterno, r.apellido_materno)].filter(Boolean).join(" ") : "Celebrante desconocido";
}
//#endregion
//#region electron/main/models/change_request.ts
function Ne(e, t) {
	return e.prepare("SELECT 1 FROM solicitudes_cambio WHERE sacramento_id = ? AND estado = 'pendiente'").get(t) !== void 0;
}
function Pe(e, t) {
	return e.prepare("SELECT id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo FROM solicitudes_cambio\n			 WHERE sacramento_id = ? AND estado = 'pendiente' ORDER BY id").all(t).map((t) => ({
		...t,
		valor_anterior: je(e, t.campo, t.valor_anterior),
		valor_nuevo: je(e, t.campo, t.valor_nuevo)
	}));
}
function Fe(e, t, n, r) {
	let i = e.prepare("INSERT INTO solicitudes_cambio (client_id, sacramento_id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo, creado_en)\n		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"), a = (/* @__PURE__ */ new Date()).toISOString();
	for (let o of r) i.run(crypto.randomUUID(), t, n, o.parte, o.campo, o.tipo, Ae(e, o.campo, o.valor_anterior), Ae(e, o.campo, o.valor_nuevo), a);
}
function Ie(e, t, n, r, i = null) {
	e.prepare("UPDATE solicitudes_cambio SET estado = ?, motivo = ?, revisado_por_usuario_id = ?, revisado_en = ?\n		 WHERE sacramento_id = ? AND estado = 'pendiente'").run(n, i, r, (/* @__PURE__ */ new Date()).toISOString(), t);
}
function Le(e, t) {
	return e.prepare("SELECT s.id, s.parte, s.campo, s.tipo, s.valor_anterior, s.valor_nuevo, s.estado, s.motivo, s.creado_en, s.revisado_en,\n				p.nombre AS pide_nombre, p.apellido_paterno AS pide_paterno, p.apellido_materno AS pide_materno,\n				r.nombre AS revisa_nombre, r.apellido_paterno AS revisa_paterno, r.apellido_materno AS revisa_materno\n			 FROM solicitudes_cambio s\n			 LEFT JOIN usuarios p ON p.id = s.usuario_id\n			 LEFT JOIN usuarios r ON r.id = s.revisado_por_usuario_id\n			 WHERE s.sacramento_id = ?\n			 ORDER BY s.creado_en DESC, s.id").all(t).map((t) => ({
		id: t.id,
		parte: t.parte,
		campo: t.campo,
		tipo: t.tipo,
		valor_anterior: je(e, t.campo, t.valor_anterior),
		valor_nuevo: je(e, t.campo, t.valor_nuevo),
		texto_anterior: Me(e, t.campo, t.valor_anterior),
		texto_nuevo: Me(e, t.campo, t.valor_nuevo),
		estado: t.estado,
		motivo: t.motivo,
		solicitado_por: V(t.pide_nombre, t.pide_paterno, t.pide_materno) || "Un usuario",
		creado_en: t.creado_en,
		revisado_por: t.revisa_nombre ? V(t.revisa_nombre, t.revisa_paterno, t.revisa_materno) : null,
		revisado_en: t.revisado_en
	}));
}
function Re(e, t) {
	return e.prepare("SELECT client_id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo, estado, motivo,\n				revisado_por_usuario_id, revisado_en, creado_en\n			 FROM solicitudes_cambio WHERE sacramento_id = ? ORDER BY id").all(t);
}
function ze(e, t, n) {
	let r = e.prepare("INSERT INTO solicitudes_cambio\n			(client_id, sacramento_id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo, estado, motivo,\n			 revisado_por_usuario_id, revisado_en, creado_en)\n		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\n		 ON CONFLICT (client_id) DO UPDATE SET\n			estado = excluded.estado,\n			motivo = excluded.motivo,\n			revisado_por_usuario_id = excluded.revisado_por_usuario_id,\n			revisado_en = excluded.revisado_en");
	for (let e of n) r.run(e.client_id, t, e.usuario_id, e.parte, e.campo, e.tipo, e.valor_anterior, e.valor_nuevo, e.estado, e.motivo, e.revisado_por_usuario_id, e.revisado_en, e.creado_en);
}
function Be(e, t, n) {
	let r = JSON.stringify(n.map((e) => e.client_id));
	e.prepare("DELETE FROM solicitudes_cambio WHERE sacramento_id = ? AND client_id NOT IN (SELECT value FROM json_each(?))").run(t, r);
}
//#endregion
//#region electron/main/models/history.ts
function H(e, t, n, r, i = [], a = null) {
	let o = e.prepare("INSERT INTO historial_partidas (client_id, sacramento_id, usuario_id, evento, motivo, fecha) VALUES (?, ?, ?, ?, ?, ?)").run(crypto.randomUUID(), t, n, r, a, (/* @__PURE__ */ new Date()).toISOString()), s = Number(o.lastInsertRowid), c = e.prepare("INSERT INTO historial_campos (historial_id, parte, campo, valor_anterior, valor_nuevo) VALUES (?, ?, ?, ?, ?)");
	for (let t of i) c.run(s, t.parte, t.campo, Ae(e, t.campo, t.valor_anterior), Ae(e, t.campo, t.valor_nuevo));
}
function Ve(e, t) {
	return e.prepare("SELECT parte, campo, valor_anterior, valor_nuevo FROM historial_campos WHERE historial_id = ? ORDER BY id").all(t);
}
function He(e, t) {
	return e.prepare("SELECT h.id, h.evento, h.motivo, h.fecha, u.nombre, u.apellido_paterno, u.apellido_materno, u.username\n			 FROM historial_partidas h\n			 LEFT JOIN usuarios u ON u.id = h.usuario_id\n			 WHERE h.sacramento_id = ?\n			 ORDER BY h.fecha DESC, h.id DESC").all(t).map((t) => ({
		id: t.id,
		evento: t.evento,
		motivo: t.motivo,
		fecha: t.fecha,
		usuario: V(t.nombre, t.apellido_paterno, t.apellido_materno) || t.username || "Usuario desconocido",
		campos: Ve(e, t.id).map((t) => ({
			parte: t.parte,
			campo: t.campo,
			texto_anterior: Me(e, t.campo, t.valor_anterior),
			texto_nuevo: Me(e, t.campo, t.valor_nuevo)
		}))
	}));
}
function Ue(e, t) {
	return e.prepare("SELECT id, client_id, usuario_id, evento, motivo, fecha FROM historial_partidas WHERE sacramento_id = ? ORDER BY id").all(t).map(({ id: t, ...n }) => ({
		...n,
		campos: Ve(e, t)
	}));
}
function We(e, t, n) {
	let r = e.prepare("INSERT INTO historial_partidas (client_id, sacramento_id, usuario_id, evento, motivo, fecha)\n		 VALUES (?, ?, ?, ?, ?, ?)\n		 ON CONFLICT (client_id) DO NOTHING"), i = e.prepare("INSERT INTO historial_campos (historial_id, parte, campo, valor_anterior, valor_nuevo) VALUES (?, ?, ?, ?, ?)");
	for (let e of n) {
		let n = r.run(e.client_id, t, e.usuario_id, e.evento, e.motivo, e.fecha);
		if (n.changes !== 0) for (let t of e.campos) i.run(Number(n.lastInsertRowid), t.parte, t.campo, t.valor_anterior, t.valor_nuevo);
	}
}
function Ge(e, t, n) {
	let r = JSON.stringify(n.map((e) => e.client_id));
	e.prepare("DELETE FROM historial_campos WHERE historial_id IN (SELECT id FROM historial_partidas WHERE sacramento_id = ? AND client_id NOT IN (SELECT value FROM json_each(?)))").run(t, r), e.prepare("DELETE FROM historial_partidas WHERE sacramento_id = ? AND client_id NOT IN (SELECT value FROM json_each(?))").run(t, r);
}
//#endregion
//#region electron/main/models/parish.ts
var Ke = "El administrador general solo consulta: no puede registrar ni modificar datos de las parroquias.";
function qe(e, t) {
	return e.prepare("SELECT * FROM parroquias WHERE id = ?").get(t);
}
function Je(e) {
	if (e.role === "admin_general") throw new R(Ke, 403);
	if (!e.parish_id) throw new R("El usuario no tiene una parroquia asignada.", 400);
	return e.parish_id;
}
function Ye(e, t, n) {
	if (e.role === "admin_general") throw new R(Ke, 403);
	if (e.parish_id !== t) throw new R(n, 403);
}
function Xe(e, t, n) {
	if (e.role !== "admin_general" && e.parish_id !== t) throw new R(n, 403);
}
function Ze(e, t, n, r) {
	if (Ye(e, t, n), e.role !== "admin_parroquia") throw new R(r, 403);
}
//#endregion
//#region electron/main/models/person.ts
var Qe = [
	{
		column: "nombres",
		label: "Nombres"
	},
	{
		column: "apellido_paterno",
		label: "Apellido paterno"
	},
	{
		column: "apellido_materno",
		label: "Apellido materno"
	}
];
function $e(e) {
	return {
		dni: z(e.dni),
		nombres: z(e.nombres) ?? "",
		apellido_paterno: z(e.apellido_paterno) ?? "",
		apellido_materno: z(e.apellido_materno) ?? "",
		fecha_nacimiento: z(e.fecha_nacimiento),
		fecha_aproximada: z(e.fecha_aproximada),
		lugar_nacimiento: z(e.lugar_nacimiento),
		padre: z(e.padre),
		madre: z(e.madre)
	};
}
function et(e, t) {
	let n = e.prepare("SELECT * FROM personas WHERE id = ?").get(t), r = e.prepare("SELECT * FROM cambios_persona WHERE persona_id = ? ORDER BY id").all(t);
	return {
		...n,
		cambios: r
	};
}
function tt(e, t, n) {
	let r = $e(n), i = e.prepare("INSERT INTO personas\n				(client_id, parroquia_id, dni, nombres, apellido_paterno, apellido_materno, fecha_nacimiento, fecha_aproximada, lugar_nacimiento, padre, madre)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(crypto.randomUUID(), t, r.dni, r.nombres, r.apellido_paterno, r.apellido_materno, r.fecha_nacimiento, r.fecha_aproximada, r.lugar_nacimiento, r.padre, r.madre);
	return Number(i.lastInsertRowid);
}
function nt(e, t, n) {
	let r = $e(n), i = e.prepare(`SELECT ${le.join(", ")} FROM personas WHERE id = ?`).get(t), a = le.filter((e) => i[e] !== r[e]);
	if (a.length === 0) return;
	let o = a.map((e) => `${e} = ?`).join(", "), s = a.map((e) => r[e]);
	e.prepare(`UPDATE personas SET ${o} WHERE id = ?`).run(...s, t);
}
function rt(e) {
	let t = Array.isArray(e.cambios) ? e.cambios.filter((e) => e.id === void 0) : [], n = [];
	for (let r of t) {
		let t = Qe.find((e) => e.column === r.campo_cambio);
		if (!t) throw new R("La nota marginal indica un campo que no se puede corregir.", 400);
		if (n.some((e) => e.campo_cambio === t.column)) throw new R(`La nota marginal repite el campo ${t.label}.`, 400);
		let i = z(xe(e, t.column)), a = z(r.valor_nuevo);
		if (!i) throw new R(`Complete ${t.label} antes de corregirlo en la nota marginal.`, 400);
		if (!a) throw new R(`Indique el valor nuevo de ${t.label} en la nota marginal.`, 400);
		if (a === i) throw new R(`El valor nuevo de ${t.label} es igual al anterior.`, 400);
		n.push({
			campo_cambio: t.column,
			valor_anterior: i,
			valor_nuevo: a
		});
	}
	return {
		person: e,
		corrections: n
	};
}
function it(e, t, n, r, i) {
	let a = e.prepare("INSERT INTO cambios_persona\n			(client_id, persona_id, sacramento_id, usuario_id, campo_cambio, valor_anterior, valor_nuevo, estado, revisado_por_usuario_id, revisado_en)\n		 VALUES (?, ?, ?, ?, ?, ?, ?, 'aprobado', ?, ?)"), o = (/* @__PURE__ */ new Date()).toISOString();
	for (let e of i) a.run(crypto.randomUUID(), n, r, t.user_id, e.campo_cambio, e.valor_anterior, e.valor_nuevo, t.user_id, o);
}
function at(e, t) {
	return `(${e}.${t} LIKE ? OR EXISTS (
		SELECT 1 FROM cambios_persona cp
		WHERE cp.persona_id = ${e}.id AND cp.campo_cambio = '${t}' AND cp.estado = 'aprobado' AND cp.valor_nuevo LIKE ?
	))`;
}
//#endregion
//#region shared/partial_date.ts
var ot = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/, st = "?";
function ct(e, t) {
	let n = t ? Number(t) : 2e3;
	return new Date(n, Number(e), 0).getDate();
}
function lt(e) {
	let [t = "", n = "", r = ""] = (e ?? "").split("-").map((e) => e === st ? "" : e);
	return {
		year: t,
		month: n,
		day: r
	};
}
function ut(e) {
	if (!e) return "";
	let t = ot.exec(e);
	if (!t) return e;
	let [, n, r, i] = t;
	return [
		i,
		r,
		n
	].filter(Boolean).join("/");
}
function dt(e) {
	if (!e) return null;
	let { year: t, month: n, day: r } = lt(e);
	return t ? r && !n ? "falta el mes" : ot.test(e) && r && Number(r) > ct(n, t) ? "ese día no existe en ese mes" : null : "falta el año";
}
//#endregion
//#region electron/main/sync/queue.ts
function ft(e, t, n, r) {
	e.prepare("INSERT INTO sync_cola (entidad, client_id, version_base, cola_id) VALUES (?, ?, ?, ?)\n		 ON CONFLICT (entidad, client_id) DO UPDATE SET revision = revision + 1").run(t, n, r, crypto.randomUUID());
}
function pt(e, t, n) {
	return e.prepare("SELECT 1 FROM sync_cola WHERE entidad = ? AND client_id = ?").get(t, n) !== void 0;
}
function mt(e, t, n) {
	e.prepare("DELETE FROM sync_cola WHERE entidad = ? AND client_id = ?").run(t, n);
}
function ht(e, t) {
	let n = e.prepare("SELECT valor FROM sync_estado WHERE clave = ?").get(t);
	return n ? n.valor : null;
}
function U(e, t, n) {
	e.prepare("INSERT INTO sync_estado (clave, valor) VALUES (?, ?)\n		 ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor").run(t, n);
}
//#endregion
//#region electron/main/models/minister.ts
function gt(e, t) {
	let n = e.prepare("SELECT * FROM ministros WHERE id = ?").get(t);
	return n ? {
		...n,
		parroquia: qe(e, n.parroquia_id)
	} : null;
}
//#endregion
//#region electron/main/models/sacrament.ts
var _t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz ";
function vt(e) {
	return `COALESCE((SELECT MIN(b.fecha_evento) FROM sacramentos b
		WHERE b.parroquia_id = ${e}.parroquia_id AND b.tipo = ${e}.tipo AND b.libro = ${e}.libro), '9999')`;
}
function yt(e) {
	return `CAST(LTRIM(${e}, '${_t}') AS INTEGER)`;
}
function bt(e) {
	return e === "bautismo" || e === "confirmacion" || e === "matrimonio";
}
function xt(e) {
	return e === "bautismo" ? "bautismos" : e === "confirmacion" ? "confirmaciones" : "matrimonios";
}
function St(e) {
	return e === "matrimonio" ? ["conyuge_1_id", "conyuge_2_id"] : ["persona_id"];
}
function Ct(e) {
	return e === "bautismo" ? "SELECT sacramento_id, persona_id FROM bautismos" : e === "confirmacion" ? "SELECT sacramento_id, persona_id FROM confirmaciones" : "SELECT sacramento_id, conyuge_1_id AS persona_id FROM matrimonios\n		UNION ALL SELECT sacramento_id, conyuge_2_id AS persona_id FROM matrimonios";
}
var wt = "SELECT sacramento_id, persona_id FROM bautismos\n	UNION ALL SELECT sacramento_id, persona_id FROM confirmaciones\n	UNION ALL SELECT sacramento_id, conyuge_1_id AS persona_id FROM matrimonios\n	UNION ALL SELECT sacramento_id, conyuge_2_id AS persona_id FROM matrimonios";
function Tt(e, t) {
	let n = e.prepare("SELECT * FROM sacramentos WHERE id = ?").get(t);
	if (!n) return null;
	let r = null;
	return n.ministro_id !== null && (r = gt(e, n.ministro_id)), {
		...n,
		parroquia: qe(e, n.parroquia_id),
		ministro: r
	};
}
function Et(e) {
	let t = z(e.fecha_emision), n = z(e.libro), r = z(e.folio), i = z(e.numero);
	if (!n || !r || !i) throw new R("El libro, el folio y el número de registro son requeridos.", 400);
	return {
		fecha_emision: t,
		libro: n,
		folio: r,
		numero: i,
		ministro_id: e.ministro_id ?? null,
		fecha_evento: z(e.fecha_evento),
		anotaciones: z(e.anotaciones)
	};
}
function Dt(e, t, n) {
	let r = e.prepare("SELECT parroquia_id FROM sacramentos WHERE id = ? AND tipo = ?").get(t, n);
	if (!r) throw new R("Partida no encontrada.", 404);
	return r.parroquia_id;
}
var Ot = "No tiene permiso para modificar partidas de otra parroquia.";
function kt(e, t, n, r) {
	Ze(t, Dt(e, n, r), Ot, "Solo el administrador de la parroquia puede modificar o anular una partida. Pida la corrección con una nota marginal.");
}
function At(e, t, n) {
	if (t === null) return;
	let r = e.prepare("SELECT parroquia_id FROM ministros WHERE id = ?").get(t);
	if (r && r.parroquia_id !== n) throw new R("El celebrante debe ser de la parroquia de la partida.", 400);
}
function jt(e, t, n, r, i) {
	let a = Et(i);
	At(e, a.ministro_id, r);
	let o = e.prepare("INSERT INTO sacramentos (client_id, tipo, parroquia_id, ministro_id, libro, folio, numero, fecha_emision, fecha_evento, anotaciones)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(t, n, r, a.ministro_id, a.libro, a.folio, a.numero, a.fecha_emision, a.fecha_evento, a.anotaciones);
	return Number(o.lastInsertRowid);
}
function Mt(e, t, n) {
	let r = Et(n), i = e.prepare("SELECT ministro_id, parroquia_id FROM sacramentos WHERE id = ?").get(t);
	r.ministro_id !== i.ministro_id && At(e, r.ministro_id, i.parroquia_id), e.prepare("UPDATE sacramentos\n		 SET ministro_id = ?, libro = ?, folio = ?, numero = ?, fecha_emision = ?, fecha_evento = ?, anotaciones = ?\n		 WHERE id = ?").run(r.ministro_id, r.libro, r.folio, r.numero, r.fecha_emision, r.fecha_evento, r.anotaciones, t);
}
//#endregion
//#region electron/main/models/record.ts
var Nt = "Partida no encontrada.";
function Pt(e, t, n) {
	let r = Tt(e, t);
	if (!r || r.tipo !== n) throw new R(Nt, 404);
	return {
		...r,
		solicitudes: Le(e, t)
	};
}
function Ft(e, t, n) {
	let r = Pt(e, n, t), i = e.prepare(`SELECT * FROM ${xt(t)} WHERE sacramento_id = ?`).get(n);
	return {
		sacramento: r,
		persona: et(e, i.persona_id),
		padrino_1: i.padrino_1,
		padrino_2: i.padrino_2
	};
}
function It(e, t) {
	let n = Pt(e, t, "matrimonio"), r = e.prepare("SELECT * FROM matrimonios WHERE sacramento_id = ?").get(t);
	return {
		sacramento: n,
		conyuge_1: et(e, r.conyuge_1_id),
		conyuge_2: et(e, r.conyuge_2_id),
		lugar: r.lugar,
		testigo_1: r.testigo_1,
		testigo_2: r.testigo_2,
		testigo_3: r.testigo_3,
		testigo_4: r.testigo_4,
		conyuge_1_bautismo_parroquia: r.conyuge_1_bautismo_parroquia,
		conyuge_1_bautismo_fecha: r.conyuge_1_bautismo_fecha,
		conyuge_2_bautismo_parroquia: r.conyuge_2_bautismo_parroquia,
		conyuge_2_bautismo_fecha: r.conyuge_2_bautismo_fecha
	};
}
function Lt(e, t) {
	let n = e.prepare("SELECT tipo FROM sacramentos WHERE id = ?").get(t);
	if (!n) throw new R(Nt, 404);
	return n.tipo === "matrimonio" ? It(e, t) : Ft(e, n.tipo, t);
}
var Rt = {
	persona: "",
	conyuge_1: " del esposo",
	conyuge_2: " de la esposa",
	sacramento: "",
	detalle: ""
};
function zt(e, t) {
	let n = dt(e);
	if (n) throw new R(`La ${t} está incompleta: ${n}.`, 400);
}
function Bt(e) {
	zt(e.sacramento?.fecha_evento, "fecha del sacramento");
	for (let t of fe(e.sacramento.tipo)) zt(ge(e, t)?.fecha_nacimiento, `fecha de nacimiento${Rt[t]}`);
	if (e.sacramento.tipo === "matrimonio") {
		let t = e;
		zt(t.conyuge_1_bautismo_fecha, "fecha de bautismo del esposo"), zt(t.conyuge_2_bautismo_fecha, "fecha de bautismo de la esposa");
	}
}
function Vt(e, t) {
	let n = e.prepare("SELECT tipo, client_id, version FROM sacramentos WHERE id = ?").get(t);
	ft(e, n.tipo, n.client_id, n.version);
}
function Ht(e) {
	return [
		z(e.lugar),
		z(e.testigo_1),
		z(e.testigo_2),
		z(e.testigo_3),
		z(e.testigo_4),
		z(e.conyuge_1_bautismo_parroquia),
		z(e.conyuge_1_bautismo_fecha),
		z(e.conyuge_2_bautismo_parroquia),
		z(e.conyuge_2_bautismo_fecha)
	];
}
function Ut(e, t) {
	return t.map((t) => ({
		parte: e,
		campo: t.campo_cambio,
		valor_anterior: t.valor_anterior ?? null,
		valor_nuevo: t.valor_nuevo
	}));
}
function Wt(e, t, n, r) {
	return fe(n.sacramento.tipo).map((i) => {
		let a = ge(n, i), o = rt(a);
		return {
			id: tt(e, t, r ? o.person : a),
			part: i,
			corrections: o.corrections
		};
	});
}
function Gt(e) {
	return e.flatMap((e) => Ut(e.part, e.corrections));
}
function Kt(e, t, n, r) {
	let i = n.sacramento.tipo;
	if (i === "matrimonio") {
		e.prepare("INSERT INTO matrimonios\n				(sacramento_id, conyuge_1_id, conyuge_2_id, lugar, testigo_1, testigo_2, testigo_3, testigo_4,\n				 conyuge_1_bautismo_parroquia, conyuge_1_bautismo_fecha, conyuge_2_bautismo_parroquia, conyuge_2_bautismo_fecha)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(t, r[0], r[1], ...Ht(n));
		return;
	}
	let a = n;
	e.prepare(`INSERT INTO ${xt(i)} (sacramento_id, persona_id, padrino_1, padrino_2) VALUES (?, ?, ?, ?)`).run(t, r[0], z(a.padrino_1), z(a.padrino_2));
}
function qt(e, t, n) {
	let r = n.sacramento.tipo;
	if (r === "matrimonio") {
		e.prepare("UPDATE matrimonios SET\n				lugar = ?, testigo_1 = ?, testigo_2 = ?, testigo_3 = ?, testigo_4 = ?,\n				conyuge_1_bautismo_parroquia = ?, conyuge_1_bautismo_fecha = ?,\n				conyuge_2_bautismo_parroquia = ?, conyuge_2_bautismo_fecha = ?\n			 WHERE sacramento_id = ?").run(...Ht(n), t);
		return;
	}
	let i = n;
	e.prepare(`UPDATE ${xt(r)} SET padrino_1 = ?, padrino_2 = ? WHERE sacramento_id = ?`).run(z(i.padrino_1), z(i.padrino_2), t);
}
function Jt(e, t, n, r) {
	Bt(r);
	let i = n.sacramento.id, a = [];
	for (let o of fe(n.sacramento.tipo)) {
		let s = ge(n, o), c = s.id, l = ge(r, o), u = (l.cambios ?? []).filter((e) => e.id === void 0), d = rt({
			...l,
			cambios: [...s.cambios, ...u]
		});
		nt(e, c, d.person), it(e, t, c, i, d.corrections), a.push(...Ut(o, d.corrections));
	}
	return Mt(e, i, r.sacramento), qt(e, i, r), {
		fields: be(n, r),
		corrections: a
	};
}
function Yt(e, t, n, r) {
	let i = ge(e, t), a = {
		campo_cambio: n,
		valor_nuevo: r
	};
	return {
		...e,
		[t]: {
			...i,
			cambios: [...i.cambios ?? [], a]
		}
	};
}
//#endregion
//#region electron/main/controllers/requests.ts
var Xt = "Solo un administrador de la parroquia puede aprobar o rechazar cambios.", Zt = "La partida tiene un cambio pendiente de aprobación. Un administrador de la parroquia debe aprobarlo o rechazarlo primero.", Qt = "Descartada al editar la partida";
function $t(e, t) {
	return e.map((e) => ({
		...e,
		tipo: t
	}));
}
function en(e, t) {
	let n = [];
	for (let r of fe(e.sacramento.tipo)) {
		let i = ge(t, r), a = Array.isArray(i?.cambios) ? i.cambios.filter((e) => e.id === void 0) : [], o = ge(e, r), s = rt({
			...o,
			cambios: [...o.cambios, ...a]
		}).corrections;
		for (let e of s) n.push({
			parte: r,
			campo: e.campo_cambio,
			valor_anterior: e.valor_anterior ?? null,
			valor_nuevo: e.valor_nuevo
		});
	}
	return n;
}
function tn(e, t, n) {
	let r = B(n.sacramento?.id), i = Lt(e, r);
	if (Ye(t, i.sacramento.parroquia_id, Ot), i.sacramento.estado === "anulado") throw new R("Una partida anulada no admite cambios.", 409);
	if (Ne(e, r)) throw new R(Zt, 409);
	let a = z(n.sacramento?.anotaciones), o = z(i.sacramento.anotaciones) === null && a !== null, s = be(i, n).filter((e) => !(o && e.campo === "anotaciones")), c = en(i, n);
	if (c.some((e) => s.some((t) => t.parte === e.parte && t.campo === e.campo))) throw new R("No cambie el mismo dato en el formulario y en la nota marginal a la vez.", 400);
	if (s.length === 0 && c.length === 0 && !o) throw new R("No hay cambios para pedir.", 400);
	Bt(n);
	let l = [...$t(s, "digitacion"), ...$t(c, "nota_marginal")];
	e.transaction(() => {
		Vt(e, r), o && (e.prepare("UPDATE sacramentos SET anotaciones = ? WHERE id = ?").run(a, r), H(e, r, t.user_id, "editada", [{
			parte: "sacramento",
			campo: "anotaciones",
			valor_anterior: null,
			valor_nuevo: a
		}])), l.length > 0 && (Fe(e, r, t.user_id, l), H(e, r, t.user_id, "cambio_pedido", l));
	})();
}
function nn(e, t) {
	let n = e;
	for (let e of t) n = e.tipo === "nota_marginal" ? Yt(n, e.parte, e.campo, e.valor_nuevo) : ye(n, e.parte, e.campo, e.valor_nuevo);
	return n;
}
function rn(e, t) {
	return t.every((t) => t.tipo === "digitacion" ? ve(e, t.parte, t.campo) === t.valor_nuevo : (ge(e, t.parte).cambios ?? []).some((e) => e.id === void 0 && e.campo_cambio === t.campo && z(e.valor_nuevo) === t.valor_nuevo));
}
function an(e, t) {
	Ze(e, t.sacramento.parroquia_id, Ot, Xt);
}
function on(e, t, n, r) {
	if (r !== "aprobado" && r !== "rechazado") throw new R("Indique si aprueba o rechaza el cambio.", 400);
	let i = Lt(e, n);
	an(t, i);
	let a = Pe(e, n);
	if (a.length === 0) throw new R("La partida no tiene cambios pendientes.", 409);
	e.transaction(() => {
		Vt(e, n), r === "aprobado" ? (Jt(e, t, i, nn(i, a)), H(e, n, t.user_id, "cambio_aprobado", a)) : H(e, n, t.user_id, "cambio_rechazado", a), Ie(e, n, r, t.user_id), e.prepare("UPDATE sacramentos SET updated_at = ? WHERE id = ?").run((/* @__PURE__ */ new Date()).toISOString(), n);
	})();
}
function sn(e, t, n, r) {
	let i = Pe(e, n);
	if (i.length !== 0) {
		if (rn(r, i)) {
			Ie(e, n, "aprobado", t.user_id), H(e, n, t.user_id, "cambio_aprobado", i);
			return;
		}
		Ie(e, n, "descartado", t.user_id, Qt), H(e, n, t.user_id, "cambio_descartado", i, Qt);
	}
}
function cn(e, t) {
	if (t.role !== "admin_parroquia" || !t.parish_id) throw new R(Xt, 403);
	return e.prepare("SELECT r.sacramento_id, MIN(r.id) AS primera, u.nombre, u.apellido_paterno, u.apellido_materno\n			 FROM solicitudes_cambio r\n			 JOIN sacramentos s ON s.id = r.sacramento_id\n			 LEFT JOIN usuarios u ON u.id = r.usuario_id\n			 WHERE r.estado = 'pendiente' AND s.parroquia_id = ?\n			 GROUP BY r.sacramento_id\n			 ORDER BY primera").all(t.parish_id).map((t) => ({
		partida: Lt(e, t.sacramento_id),
		solicitado_por: V(t.nombre, t.apellido_paterno, t.apellido_materno)
	}));
}
var ln = {
	"requests.pending": (e, { db: t, session: n }) => ({ pendientes: cn(t, n) }),
	"requests.review": (e, { db: t, session: n }) => (on(t, n, B(e.sacramento_id), e.decision), { success: !0 })
};
//#endregion
//#region electron/main/utils/logger.ts
function un(...e) {
	console.log(...e);
}
function dn(...e) {
	console.error(...e);
}
//#endregion
//#region electron/main/utils/crypto.ts
var fn = 32, pn = 32, mn = 16, hn = {
	N: 2 ** 15,
	r: 8,
	p: 1,
	maxmem: 67108864
};
function gn() {
	return w(fn).toString("hex");
}
function _n(e, t, n, r) {
	return new Promise((i, a) => {
		E(e.normalize("NFKC"), t, r, n, (e, t) => {
			e ? a(e) : i(t);
		});
	});
}
async function vn(e) {
	let t = w(mn), n = await _n(e, t, hn, pn);
	return `scrypt:${hn.N}:${hn.r}:${hn.p}:${t.toString("base64")}:${n.toString("base64")}`;
}
var yn = 1e5, bn = 256;
function xn(e, t, n) {
	return new Promise((r, i) => {
		C(e, t, n, bn / 8, "sha256", (e, t) => {
			e ? i(e) : r(t);
		});
	});
}
async function Sn(e) {
	let t = w(mn), n = await xn(e, t, yn);
	return `${yn}:${t.toString("base64")}:${n.toString("base64")}`;
}
async function Cn(e, t) {
	let [n, r, i] = t.split(":");
	if (!/^\d+$/.test(n ?? "") || !r || !i) return !1;
	let a = Buffer.from(i, "base64"), o = await xn(e, Buffer.from(r, "base64"), Number(n));
	return o.length === a.length && D(o, a);
}
async function wn(e, t) {
	if (!t.startsWith("scrypt:")) return Cn(e, t);
	let [, n, r, i, a, o] = t.split(":");
	if (!a || !o) return !1;
	let s = Buffer.from(o, "base64"), c = {
		N: Number(n),
		r: Number(r),
		p: Number(i),
		maxmem: hn.maxmem
	}, l = await _n(e, Buffer.from(a, "base64"), c, s.length);
	return D(l, s);
}
var Tn = 12;
async function En(e, t) {
	let n = w(mn), r = w(Tn), i = await _n(e, n, hn, fn), a = ee("aes-256-gcm", i, r), o = Buffer.concat([a.update(t), a.final()]);
	return {
		sal: n.toString("base64"),
		iv: r.toString("base64"),
		etiqueta: a.getAuthTag().toString("base64"),
		datos: o.toString("base64")
	};
}
async function Dn(e, t) {
	let n = await _n(e, Buffer.from(t.sal, "base64"), hn, fn);
	try {
		let e = S("aes-256-gcm", n, Buffer.from(t.iv, "base64"));
		return e.setAuthTag(Buffer.from(t.etiqueta, "base64")), Buffer.concat([e.update(Buffer.from(t.datos, "base64")), e.final()]);
	} catch {
		return null;
	}
}
//#endregion
//#region electron/main/db/migrations.ts
var On = [
	"\n  CREATE TABLE parroquias (\n    id        INTEGER PRIMARY KEY,\n    nombre    TEXT    NOT NULL,\n    ubicacion TEXT,\n    activa    INTEGER NOT NULL DEFAULT 1\n  );\n\n  CREATE TABLE usuarios (\n    id               INTEGER PRIMARY KEY,\n    parroquia_id     INTEGER REFERENCES parroquias(id),\n    username         TEXT    NOT NULL UNIQUE,\n    rol              TEXT    NOT NULL CHECK (rol IN ('admin', 'usuario_parroquia')),\n    nombre           TEXT    NOT NULL,\n    apellido_paterno TEXT    NOT NULL,\n    apellido_materno TEXT    NOT NULL,\n    activo           INTEGER NOT NULL DEFAULT 1\n  );\n\n  CREATE TABLE ministros (\n    id               INTEGER PRIMARY KEY,\n    parroquia_id     INTEGER NOT NULL REFERENCES parroquias(id),\n    titulo           TEXT,\n    nombre           TEXT    NOT NULL,\n    apellido_paterno TEXT    NOT NULL,\n    apellido_materno TEXT    NOT NULL,\n    activo           INTEGER NOT NULL DEFAULT 1\n  );\n\n  CREATE TABLE personas (\n    id               INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id        TEXT    NOT NULL UNIQUE,\n    parroquia_id     INTEGER NOT NULL REFERENCES parroquias(id),\n    dni              TEXT    CHECK (dni IS NULL OR dni <> ''),\n    nombres          TEXT    NOT NULL,\n    apellido_paterno TEXT    NOT NULL,\n    apellido_materno TEXT    NOT NULL DEFAULT '',\n    fecha_nacimiento TEXT,\n    edad             INTEGER CHECK (edad IS NULL OR edad >= 0),\n    lugar_nacimiento TEXT,\n    padre            TEXT,\n    madre            TEXT,\n    version          INTEGER NOT NULL DEFAULT 1,\n    created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    updated_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n  CREATE INDEX idx_personas_dni ON personas (dni) WHERE dni IS NOT NULL;\n  CREATE INDEX idx_personas_busqueda ON personas (nombres, apellido_paterno, apellido_materno);\n\n  CREATE TABLE sacramentos (\n    id                     INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id              TEXT    NOT NULL UNIQUE,\n    tipo                   TEXT    NOT NULL CHECK (tipo IN ('matrimonio', 'bautismo', 'confirmacion')),\n    parroquia_id           INTEGER NOT NULL REFERENCES parroquias(id),\n    ministro_id            INTEGER REFERENCES ministros(id),\n    libro                  TEXT    NOT NULL,\n    folio                  TEXT    NOT NULL,\n    numero                 TEXT    NOT NULL,\n    fecha_emision          TEXT    NOT NULL,\n    fecha_evento           TEXT,\n    anotaciones            TEXT,\n    estado                 TEXT    NOT NULL DEFAULT 'vigente' CHECK (estado IN ('vigente', 'anulado')),\n    anulado_por_usuario_id INTEGER REFERENCES usuarios(id),\n    anulado_en             TEXT,\n    motivo_anulacion       TEXT,\n    version                INTEGER NOT NULL DEFAULT 1,\n    created_at             TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    updated_at             TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    -- Permite que cada subtipo enlace (id, tipo): un bautismo no puede colgar de un matrimonio.\n    UNIQUE (id, tipo),\n    CHECK (\n      estado = 'vigente'\n      OR (anulado_por_usuario_id IS NOT NULL AND anulado_en IS NOT NULL\n          AND motivo_anulacion IS NOT NULL AND motivo_anulacion <> '')\n    )\n  );\n  CREATE INDEX idx_sacramentos_registro ON sacramentos (parroquia_id, tipo, libro, folio, numero);\n\n  CREATE TABLE matrimonios (\n    sacramento_id                INTEGER PRIMARY KEY,\n    tipo                         TEXT    NOT NULL DEFAULT 'matrimonio' CHECK (tipo = 'matrimonio'),\n    conyuge_1_id                 INTEGER NOT NULL REFERENCES personas(id),\n    conyuge_2_id                 INTEGER NOT NULL REFERENCES personas(id),\n    lugar                        TEXT,\n    testigo_1                    TEXT,\n    testigo_2                    TEXT,\n    testigo_3                    TEXT,\n    testigo_4                    TEXT,\n    conyuge_1_bautismo_parroquia TEXT,\n    conyuge_1_bautismo_fecha     TEXT,\n    conyuge_2_bautismo_parroquia TEXT,\n    conyuge_2_bautismo_fecha     TEXT,\n    FOREIGN KEY (sacramento_id, tipo) REFERENCES sacramentos (id, tipo),\n    CHECK (conyuge_1_id <> conyuge_2_id)\n  );\n  CREATE INDEX idx_matrimonios_conyuge_1 ON matrimonios (conyuge_1_id);\n  CREATE INDEX idx_matrimonios_conyuge_2 ON matrimonios (conyuge_2_id);\n\n  CREATE TABLE bautismos (\n    sacramento_id INTEGER PRIMARY KEY,\n    tipo          TEXT    NOT NULL DEFAULT 'bautismo' CHECK (tipo = 'bautismo'),\n    persona_id    INTEGER NOT NULL REFERENCES personas(id),\n    padrino_1     TEXT,\n    padrino_2     TEXT,\n    FOREIGN KEY (sacramento_id, tipo) REFERENCES sacramentos (id, tipo)\n  );\n  CREATE INDEX idx_bautismos_persona ON bautismos (persona_id);\n\n  CREATE TABLE confirmaciones (\n    sacramento_id INTEGER PRIMARY KEY,\n    tipo          TEXT    NOT NULL DEFAULT 'confirmacion' CHECK (tipo = 'confirmacion'),\n    persona_id    INTEGER NOT NULL REFERENCES personas(id),\n    padrino_1     TEXT,\n    padrino_2     TEXT,\n    FOREIGN KEY (sacramento_id, tipo) REFERENCES sacramentos (id, tipo)\n  );\n  CREATE INDEX idx_confirmaciones_persona ON confirmaciones (persona_id);\n\n  CREATE TABLE cambios_persona (\n    id             INTEGER PRIMARY KEY AUTOINCREMENT,\n    -- Evita duplicar la corrección si se reenvía tras un corte de internet.\n    client_id      TEXT    NOT NULL UNIQUE,\n    persona_id     INTEGER NOT NULL REFERENCES personas(id),\n    sacramento_id  INTEGER REFERENCES sacramentos(id),\n    usuario_id     INTEGER NOT NULL REFERENCES usuarios(id),\n    campo_cambio   TEXT    NOT NULL,\n    valor_anterior TEXT,\n    valor_nuevo    TEXT,\n    fecha_cambio   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n  CREATE INDEX idx_cambios_persona ON cambios_persona (persona_id, fecha_cambio);\n\n  -- Cada UPDATE sube version, salvo que la sincronización ya la haya fijado.\n  CREATE TRIGGER trg_personas_touch\n  AFTER UPDATE ON personas\n  FOR EACH ROW\n  WHEN NEW.version = OLD.version\n  BEGIN\n    UPDATE personas\n       SET version = OLD.version + 1,\n           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')\n     WHERE id = NEW.id;\n  END;\n\n  CREATE TRIGGER trg_sacramentos_touch\n  AFTER UPDATE ON sacramentos\n  FOR EACH ROW\n  WHEN NEW.version = OLD.version\n  BEGIN\n    UPDATE sacramentos\n       SET version = OLD.version + 1,\n           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')\n     WHERE id = NEW.id;\n  END;\n  ",
	"\n  CREATE TABLE ministros_nueva (\n    id               INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id        TEXT    NOT NULL UNIQUE,\n    parroquia_id     INTEGER NOT NULL REFERENCES parroquias(id),\n    titulo           TEXT,\n    nombre           TEXT    NOT NULL,\n    apellido_paterno TEXT    NOT NULL,\n    apellido_materno TEXT    NOT NULL,\n    activo           INTEGER NOT NULL DEFAULT 1,\n    version          INTEGER NOT NULL DEFAULT 1,\n    created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    updated_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n\n  INSERT INTO ministros_nueva (id, client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno, activo)\n  SELECT id, 'servidor-' || id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno, activo\n  FROM ministros;\n\n  DROP TABLE ministros;\n  ALTER TABLE ministros_nueva RENAME TO ministros;\n\n  CREATE INDEX idx_ministros_busqueda ON ministros (nombre, apellido_paterno, apellido_materno);\n\n  CREATE TRIGGER trg_ministros_touch\n  AFTER UPDATE ON ministros\n  FOR EACH ROW\n  WHEN NEW.version = OLD.version\n  BEGIN\n    UPDATE ministros\n       SET version = OLD.version + 1,\n           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')\n     WHERE id = NEW.id;\n  END;\n  ",
	"\n  -- Registros con cambios sin subir. Se envía su estado final, así que basta una fila por registro.\n  -- version_base: última versión que conoce el servidor; NULL si el registro aún no existe allí.\n  CREATE TABLE sync_cola (\n    id           INTEGER PRIMARY KEY AUTOINCREMENT,\n    entidad      TEXT    NOT NULL CHECK (entidad IN ('bautismo', 'confirmacion', 'matrimonio', 'ministro')),\n    client_id    TEXT    NOT NULL,\n    version_base INTEGER,\n    creado_en    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    UNIQUE (entidad, client_id)\n  );\n\n  INSERT INTO sync_cola (entidad, client_id)\n  SELECT tipo, client_id FROM sacramentos ORDER BY id;\n\n  INSERT INTO sync_cola (entidad, client_id)\n  SELECT 'ministro', client_id FROM ministros ORDER BY id;\n  ",
	"\n  -- cola_id: identifica la fila mientras siga pendiente, para reconocer un reenvío tras un corte.\n  -- revision: sube con cada edición; si cambió durante el envío, la fila no se quita al confirmarse.\n  ALTER TABLE sync_cola ADD COLUMN cola_id TEXT NOT NULL DEFAULT '';\n  ALTER TABLE sync_cola ADD COLUMN revision INTEGER NOT NULL DEFAULT 1;\n  ALTER TABLE sync_cola ADD COLUMN estado TEXT NOT NULL DEFAULT 'pendiente'\n    CHECK (estado IN ('pendiente', 'conflicto', 'rechazado'));\n  ALTER TABLE sync_cola ADD COLUMN motivo TEXT;\n  UPDATE sync_cola SET cola_id = lower(hex(randomblob(16)));\n\n  CREATE TABLE sync_estado (\n    clave TEXT PRIMARY KEY,\n    valor TEXT\n  );\n\n  -- Verificación para entrar sin internet. Solo existe para quien ya entró con conexión en esta PC.\n  CREATE TABLE credenciales_locales (\n    usuario_id     INTEGER PRIMARY KEY REFERENCES usuarios(id),\n    verificador    TEXT NOT NULL,\n    actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n  ",
	"\n  -- La edad pasa a ser una fecha aproximada en texto libre: los libros traen cosas como\n  -- \"22 AG 1978\" o \"(27 AÑOS AL DIA DE BODA)\". Las edades que ya había se conservan como \"N años\".\n  ALTER TABLE personas ADD COLUMN fecha_aproximada TEXT;\n  UPDATE personas SET fecha_aproximada = edad || ' años' WHERE edad IS NOT NULL;\n  ALTER TABLE personas DROP COLUMN edad;\n  ",
	"\n  -- Tres roles (ver worker/src/db/migrations/0015_roles_y_correcciones.sql):\n  --   admin_general, admin_parroquia (el párroco) y usuario (un ayudante).\n  -- Un admin sin parroquia pasa a admin_general; las demás cuentas, a admin_parroquia.\n  --\n  -- Los usuarios ahora se pueden crear y editar en esta PC sin internet y subirse después:\n  --   client_id      los identifica ante el servidor (el mismo 'servidor-<id>' que puso su migración).\n  --   id negativo    una cuenta creada aquí que el servidor todavía no conoce; al subirla se cambia por el suyo.\n  --   password_hash_pendiente   la contraseña cambiada aquí que falta subir (PBKDF2, el formato del\n  --                             servidor). Se borra en cuanto el servidor la recibe.\n  CREATE TABLE usuarios_nueva (\n    id               INTEGER PRIMARY KEY,\n    client_id        TEXT    NOT NULL UNIQUE DEFAULT (lower(hex(randomblob(16)))),\n    parroquia_id     INTEGER REFERENCES parroquias(id),\n    username         TEXT    NOT NULL UNIQUE,\n    rol              TEXT    NOT NULL CHECK (rol IN ('admin_general', 'admin_parroquia', 'usuario')),\n    nombre           TEXT    NOT NULL,\n    apellido_paterno TEXT    NOT NULL,\n    apellido_materno TEXT    NOT NULL,\n    activo           INTEGER NOT NULL DEFAULT 1,\n    principal        INTEGER NOT NULL DEFAULT 0,\n    password_hash_pendiente TEXT,\n    version          INTEGER NOT NULL DEFAULT 1,\n    updated_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n\n  INSERT INTO usuarios_nueva (id, client_id, parroquia_id, username, rol, nombre, apellido_paterno, apellido_materno, activo)\n  SELECT id, 'servidor-' || id, parroquia_id, username,\n         CASE WHEN rol = 'admin' AND parroquia_id IS NULL THEN 'admin_general' ELSE 'admin_parroquia' END,\n         nombre, apellido_paterno, apellido_materno, activo\n  FROM usuarios;\n\n  DROP TABLE usuarios;\n  ALTER TABLE usuarios_nueva RENAME TO usuarios;\n\n  CREATE TRIGGER trg_usuarios_touch\n  AFTER UPDATE ON usuarios\n  FOR EACH ROW\n  WHEN NEW.version = OLD.version\n  BEGIN\n    UPDATE usuarios\n       SET version = OLD.version + 1,\n           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')\n     WHERE id = NEW.id;\n  END;\n\n  -- Una corrección pedida por un usuario queda 'pendiente' hasta que el admin_parroquia la revise.\n  ALTER TABLE cambios_persona ADD COLUMN estado TEXT NOT NULL DEFAULT 'aprobado'\n    CHECK (estado IN ('pendiente', 'aprobado', 'rechazado'));\n  ALTER TABLE cambios_persona ADD COLUMN revisado_por_usuario_id INTEGER REFERENCES usuarios(id);\n  ALTER TABLE cambios_persona ADD COLUMN revisado_en TEXT;\n\n  -- La cola también lleva usuarios.\n  CREATE TABLE sync_cola_nueva (\n    id           INTEGER PRIMARY KEY AUTOINCREMENT,\n    entidad      TEXT    NOT NULL CHECK (entidad IN ('bautismo', 'confirmacion', 'matrimonio', 'ministro', 'usuario')),\n    client_id    TEXT    NOT NULL,\n    version_base INTEGER,\n    creado_en    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    cola_id      TEXT    NOT NULL DEFAULT '',\n    revision     INTEGER NOT NULL DEFAULT 1,\n    estado       TEXT    NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'conflicto', 'rechazado')),\n    motivo       TEXT,\n    UNIQUE (entidad, client_id)\n  );\n\n  INSERT INTO sync_cola_nueva (id, entidad, client_id, version_base, creado_en, cola_id, revision, estado, motivo)\n  SELECT id, entidad, client_id, version_base, creado_en, cola_id, revision, estado, motivo FROM sync_cola;\n\n  DROP TABLE sync_cola;\n  ALTER TABLE sync_cola_nueva RENAME TO sync_cola;\n  ",
	"\n  ALTER TABLE sacramentos ADD COLUMN anotaciones_propuestas TEXT;\n  ",
	"\n  CREATE TABLE solicitudes_cambio (\n    id                      INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id               TEXT    NOT NULL UNIQUE,\n    sacramento_id           INTEGER NOT NULL REFERENCES sacramentos(id),\n    usuario_id              INTEGER NOT NULL REFERENCES usuarios(id),\n    parte                   TEXT    NOT NULL CHECK (parte IN ('sacramento', 'persona', 'conyuge_1', 'conyuge_2', 'detalle')),\n    campo                   TEXT    NOT NULL,\n    tipo                    TEXT    NOT NULL CHECK (tipo IN ('digitacion', 'nota_marginal')),\n    valor_anterior          TEXT,\n    valor_nuevo             TEXT,\n    estado                  TEXT    NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado', 'descartado')),\n    motivo                  TEXT,\n    revisado_por_usuario_id INTEGER REFERENCES usuarios(id),\n    revisado_en             TEXT,\n    creado_en               TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n\n  CREATE INDEX idx_solicitudes_sacramento ON solicitudes_cambio (sacramento_id);\n\n  CREATE TABLE historial_partidas (\n    id            INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id     TEXT    NOT NULL UNIQUE,\n    sacramento_id INTEGER NOT NULL REFERENCES sacramentos(id),\n    usuario_id    INTEGER NOT NULL REFERENCES usuarios(id),\n    evento        TEXT    NOT NULL CHECK (evento IN ('registrada', 'importada', 'editada', 'correccion', 'cambio_pedido',\n                                                     'cambio_aprobado', 'cambio_rechazado', 'cambio_descartado', 'anulada')),\n    motivo        TEXT,\n    fecha         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n\n  CREATE INDEX idx_historial_sacramento ON historial_partidas (sacramento_id);\n\n  CREATE TABLE historial_campos (\n    id             INTEGER PRIMARY KEY AUTOINCREMENT,\n    historial_id   INTEGER NOT NULL REFERENCES historial_partidas(id),\n    parte          TEXT    NOT NULL,\n    campo          TEXT    NOT NULL,\n    valor_anterior TEXT,\n    valor_nuevo    TEXT\n  );\n\n  CREATE INDEX idx_historial_campos ON historial_campos (historial_id);\n\n  -- Las correcciones de nombres pendientes: la misma client_id que tenían.\n  INSERT INTO solicitudes_cambio (client_id, sacramento_id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo, creado_en)\n  SELECT\n    c.client_id,\n    c.sacramento_id,\n    c.usuario_id,\n    CASE\n      WHEN EXISTS (SELECT 1 FROM matrimonios m WHERE m.sacramento_id = c.sacramento_id AND m.conyuge_1_id = c.persona_id) THEN 'conyuge_1'\n      WHEN EXISTS (SELECT 1 FROM matrimonios m WHERE m.sacramento_id = c.sacramento_id AND m.conyuge_2_id = c.persona_id) THEN 'conyuge_2'\n      ELSE 'persona'\n    END,\n    c.campo_cambio,\n    'nota_marginal',\n    c.valor_anterior,\n    c.valor_nuevo,\n    c.fecha_cambio\n  FROM cambios_persona c\n  WHERE c.estado = 'pendiente' AND c.sacramento_id IS NOT NULL;\n\n  -- La nota propuesta: la pidió quien pidió la corrección que iba con ella.\n  INSERT INTO solicitudes_cambio (client_id, sacramento_id, usuario_id, parte, campo, tipo, valor_anterior, valor_nuevo, creado_en)\n  SELECT\n    s.client_id || '-nota',\n    s.id,\n    c.usuario_id,\n    'sacramento',\n    'anotaciones',\n    'digitacion',\n    s.anotaciones,\n    s.anotaciones_propuestas,\n    c.fecha_cambio\n  FROM sacramentos s\n  JOIN cambios_persona c ON c.id = (SELECT MIN(id) FROM cambios_persona WHERE sacramento_id = s.id AND estado = 'pendiente')\n  WHERE s.anotaciones_propuestas IS NOT NULL;\n\n  DELETE FROM cambios_persona WHERE estado = 'pendiente';\n\n  ALTER TABLE sacramentos DROP COLUMN anotaciones_propuestas;\n  ",
	"\n  UPDATE usuarios SET principal = 1\n  WHERE id IN (\n    SELECT MIN(a.id) FROM usuarios a\n    WHERE a.rol = 'admin_parroquia' AND a.activo = 1 AND a.id > 0\n      AND NOT EXISTS (SELECT 1 FROM usuarios p WHERE p.principal = 1 AND p.parroquia_id = a.parroquia_id)\n    GROUP BY a.parroquia_id\n  );\n  ",
	"\n  CREATE TABLE usuario_parroquias (\n    usuario_id   INTEGER NOT NULL REFERENCES usuarios(id),\n    parroquia_id INTEGER NOT NULL REFERENCES parroquias(id),\n    rol          TEXT    NOT NULL CHECK (rol IN ('admin_parroquia', 'usuario')),\n    principal    INTEGER NOT NULL DEFAULT 0,\n    PRIMARY KEY (usuario_id, parroquia_id)\n  );\n\n  CREATE VIEW membresias AS\n    SELECT id AS usuario_id, parroquia_id, rol, principal, 1 AS origen\n    FROM usuarios\n    WHERE parroquia_id IS NOT NULL\n    UNION ALL\n    SELECT usuario_id, parroquia_id, rol, principal, 0 AS origen\n    FROM usuario_parroquias;\n  ",
	"\n  CREATE TABLE historial_partidas_respaldo AS SELECT * FROM historial_partidas;\n\n  DROP TABLE historial_partidas;\n\n  CREATE TABLE historial_partidas (\n    id            INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id     TEXT    NOT NULL UNIQUE,\n    sacramento_id INTEGER NOT NULL REFERENCES sacramentos(id),\n    usuario_id    INTEGER NOT NULL REFERENCES usuarios(id),\n    evento        TEXT    NOT NULL CHECK (evento IN ('registrada', 'importada', 'editada', 'correccion', 'cambio_pedido',\n                                                     'cambio_aprobado', 'cambio_rechazado', 'cambio_descartado', 'anulada',\n                                                     'rehabilitada')),\n    motivo        TEXT,\n    fecha         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))\n  );\n\n  INSERT INTO historial_partidas (id, client_id, sacramento_id, usuario_id, evento, motivo, fecha)\n  SELECT id, client_id, sacramento_id, usuario_id, evento, motivo, fecha FROM historial_partidas_respaldo;\n\n  DROP TABLE historial_partidas_respaldo;\n\n  CREATE INDEX idx_historial_sacramento ON historial_partidas (sacramento_id);\n  ",
	"\n  UPDATE personas\n  SET nombres = (\n    SELECT c.valor_anterior FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'nombres' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n    ORDER BY c.fecha_cambio, c.id LIMIT 1\n  )\n  WHERE EXISTS (\n    SELECT 1 FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'nombres' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n  );\n\n  UPDATE personas\n  SET apellido_paterno = (\n    SELECT c.valor_anterior FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'apellido_paterno' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n    ORDER BY c.fecha_cambio, c.id LIMIT 1\n  )\n  WHERE EXISTS (\n    SELECT 1 FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'apellido_paterno' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n  );\n\n  UPDATE personas\n  SET apellido_materno = (\n    SELECT c.valor_anterior FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'apellido_materno' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n    ORDER BY c.fecha_cambio, c.id LIMIT 1\n  )\n  WHERE EXISTS (\n    SELECT 1 FROM cambios_persona c\n    WHERE c.persona_id = personas.id AND c.campo_cambio = 'apellido_materno' AND c.estado = 'aprobado' AND c.valor_anterior IS NOT NULL\n  );\n  ",
	"\n  UPDATE sync_cola SET version_base = version_base + 1\n  WHERE version_base IS NOT NULL AND client_id IN (\n    SELECT client_id FROM sacramentos\n    WHERE fecha_evento IS NOT NULL AND fecha_emision <> fecha_evento\n    AND EXISTS (SELECT 1 FROM historial_partidas h WHERE h.sacramento_id = sacramentos.id AND h.evento = 'importada')\n  );\n\n  UPDATE sacramentos\n  SET fecha_emision = fecha_evento, version = version + 1\n  WHERE fecha_evento IS NOT NULL AND fecha_emision <> fecha_evento\n    AND EXISTS (SELECT 1 FROM historial_partidas h WHERE h.sacramento_id = sacramentos.id AND h.evento = 'importada');\n  ",
	"\n  CREATE TABLE sacramentos_respaldo AS SELECT * FROM sacramentos;\n\n  DROP TABLE sacramentos;\n\n  CREATE TABLE sacramentos (\n    id                     INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id              TEXT    NOT NULL UNIQUE,\n    tipo                   TEXT    NOT NULL CHECK (tipo IN ('matrimonio', 'bautismo', 'confirmacion')),\n    parroquia_id           INTEGER NOT NULL REFERENCES parroquias(id),\n    ministro_id            INTEGER REFERENCES ministros(id),\n    libro                  TEXT    NOT NULL,\n    folio                  TEXT    NOT NULL,\n    numero                 TEXT    NOT NULL,\n    fecha_emision          TEXT,\n    fecha_evento           TEXT,\n    anotaciones            TEXT,\n    estado                 TEXT    NOT NULL DEFAULT 'vigente' CHECK (estado IN ('vigente', 'anulado')),\n    anulado_por_usuario_id INTEGER REFERENCES usuarios(id),\n    anulado_en             TEXT,\n    motivo_anulacion       TEXT,\n    version                INTEGER NOT NULL DEFAULT 1,\n    created_at             TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    updated_at             TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),\n    UNIQUE (id, tipo),\n    CHECK (\n      estado = 'vigente'\n      OR (anulado_por_usuario_id IS NOT NULL AND anulado_en IS NOT NULL\n          AND motivo_anulacion IS NOT NULL AND motivo_anulacion <> '')\n    )\n  );\n\n  INSERT INTO sacramentos\n    (id, client_id, tipo, parroquia_id, ministro_id, libro, folio, numero, fecha_emision, fecha_evento, anotaciones,\n     estado, anulado_por_usuario_id, anulado_en, motivo_anulacion, version, created_at, updated_at)\n  SELECT\n    id, client_id, tipo, parroquia_id, ministro_id, libro, folio, numero, fecha_emision, fecha_evento, anotaciones,\n    estado, anulado_por_usuario_id, anulado_en, motivo_anulacion, version, created_at, updated_at\n  FROM sacramentos_respaldo;\n\n  DROP TABLE sacramentos_respaldo;\n\n  CREATE INDEX idx_sacramentos_registro ON sacramentos (parroquia_id, tipo, libro, folio, numero);\n\n  CREATE TRIGGER trg_sacramentos_touch\n  AFTER UPDATE ON sacramentos\n  FOR EACH ROW\n  WHEN NEW.version = OLD.version\n  BEGIN\n    UPDATE sacramentos\n       SET version = OLD.version + 1,\n           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')\n     WHERE id = NEW.id;\n  END;\n\n  UPDATE sync_cola SET version_base = version_base + 1\n  WHERE version_base IS NOT NULL AND client_id IN (\n    SELECT client_id FROM sacramentos\n    WHERE fecha_evento IS NULL AND fecha_emision IS NOT NULL\n      AND EXISTS (SELECT 1 FROM historial_partidas h WHERE h.sacramento_id = sacramentos.id AND h.evento = 'importada')\n  );\n\n  UPDATE sacramentos\n  SET fecha_emision = NULL, version = version + 1\n  WHERE fecha_evento IS NULL AND fecha_emision IS NOT NULL\n    AND EXISTS (SELECT 1 FROM historial_partidas h WHERE h.sacramento_id = sacramentos.id AND h.evento = 'importada');\n  ",
	"\n  -- Historial de ministros y cuentas: igual que en el servidor (worker/src/db/migrations/0024).\n  CREATE TABLE historial_ministros_cuentas (\n    id                 INTEGER PRIMARY KEY AUTOINCREMENT,\n    client_id          TEXT    NOT NULL UNIQUE,\n    parroquia_id       INTEGER REFERENCES parroquias(id),\n    entidad            TEXT    NOT NULL CHECK (entidad IN ('ministro', 'usuario')),\n    entidad_client_id  TEXT    NOT NULL,\n    usuario_client_id  TEXT,\n    evento             TEXT    NOT NULL CHECK (evento IN ('creado', 'editado', 'contrasena', 'deshabilitado', 'habilitado',\n                                                           'principal', 'parroquia_agregada', 'parroquia_quitada')),\n    detalle            TEXT,\n    fecha              TEXT    NOT NULL\n  );\n\n  CREATE INDEX idx_historial_ministros_cuentas_parroquia ON historial_ministros_cuentas (parroquia_id, fecha);\n  CREATE INDEX idx_historial_ministros_cuentas_entidad ON historial_ministros_cuentas (entidad, entidad_client_id);\n  "
], kn = /^[0-9a-f]{64}$/i, An = class extends Error {};
function jn(e, t) {
	let n = e.pragma("user_version", { simple: !0 });
	if (n > t.length) throw new An(`La base local está en la versión ${n} y esta app solo conoce hasta la ${t.length}.`);
	e.pragma("foreign_keys = OFF");
	for (let r = n; r < t.length; r++) e.transaction(() => {
		if (e.exec(t[r]), e.pragma("foreign_key_check").length > 0) throw Error("La migración dejó claves foráneas rotas.");
		e.pragma(`user_version = ${r + 1}`);
	})();
	e.pragma("foreign_keys = ON");
}
function Mn(e, t, n = On) {
	if (!kn.test(t)) throw Error("La clave de la base local debe tener 32 bytes en hexadecimal.");
	let r = new x(e);
	try {
		return r.pragma("cipher='chacha20'"), r.pragma(`hexkey='${t}'`), r.prepare("SELECT count(*) FROM sqlite_master").get(), r.pragma("foreign_keys = ON"), r.pragma("journal_mode = WAL"), r.pragma("synchronous = FULL"), jn(r, n), r;
	} catch (e) {
		throw r.close(), e;
	}
}
function Nn(e) {
	let t = e?.code ?? "";
	return t.startsWith("SQLITE_NOTADB") || t.startsWith("SQLITE_CORRUPT");
}
function Pn(e) {
	return {
		directory: e,
		database: s.join(e, Te.database),
		key: s.join(e, Te.key),
		device: s.join(e, Te.device),
		temp_database: s.join(e, Te.temp_database),
		temp_key: s.join(e, Te.temp_key),
		set_aside_folder: s.join(e, Te.set_aside_folder)
	};
}
function Fn(e) {
	if (u(e.device)) return f(e.device, "utf8").trim();
	let t = T();
	return _(e.device, t), t;
}
function In(e, t) {
	for (let n of [
		"",
		"-wal",
		"-shm"
	]) u(e + n) && m(e + n, t + n);
}
function Ln(e) {
	for (let t of [
		"",
		"-wal",
		"-shm"
	]) h(e + t, { force: !0 });
}
function Rn(e) {
	u(e.set_aside_folder) && p(e.set_aside_folder).filter((e) => e.endsWith(".db")).sort().reverse().forEach((t, n) => {
		let r = s.join(e.set_aside_folder, t), i = Date.now() - g(r).mtimeMs > Ee;
		(n > 0 || i) && Ln(r);
	});
}
function zn(e) {
	if (!u(e.database)) return;
	d(e.set_aside_folder, { recursive: !0 });
	let t = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
	In(e.database, s.join(e.set_aside_folder, `prelatura-local-${t}.db`)), Rn(e);
}
function Bn(e, t) {
	Rn(e);
	let n = t.read(e.key);
	if (!u(e.database)) {
		let r = n ?? gn(), i = Mn(e.database, r);
		return n || t.write(e.key, r), {
			status: "open",
			db: i,
			key: r
		};
	}
	if (!n) return { status: "needs-recovery" };
	try {
		let t = Mn(e.database, n);
		return Ln(e.temp_database), h(e.temp_key, { force: !0 }), {
			status: "open",
			db: t,
			key: n
		};
	} catch (e) {
		if (e instanceof An) return {
			status: "failed",
			message: "La base local es de una versión más nueva. Actualice la aplicación."
		};
		if (Nn(e)) return { status: "needs-recovery" };
		throw e;
	}
}
function Vn(e, t, n) {
	try {
		let r = Mn(e.database, n);
		return t.write(e.key, n), r;
	} catch (e) {
		if (!Nn(e)) throw e;
		return null;
	}
}
function Hn(e, t) {
	let n = t.read(e.temp_key);
	(!n || !u(e.temp_database)) && (Ln(e.temp_database), n = gn(), t.write(e.temp_key, n));
	try {
		return {
			db: Mn(e.temp_database, n),
			key: n
		};
	} catch (t) {
		if (!Nn(t)) throw t;
		return Ln(e.temp_database), {
			db: Mn(e.temp_database, n),
			key: n
		};
	}
}
function Un(e, t, n) {
	Ln(e.temp_database);
	let r = gn();
	return t.write(e.temp_key, r), {
		db: Mn(e.temp_database, r, n),
		key: r
	};
}
function Wn(e, t, n) {
	return zn(e), In(e.temp_database, e.database), t.write(e.key, n), h(e.temp_key, { force: !0 }), Mn(e.database, n);
}
//#endregion
//#region electron/main/db/app_database.ts
var Gn = null, Kn = null, qn = !1, Jn = "La base local no está disponible.";
function Yn() {
	if (!a.isEncryptionAvailable()) throw Error("El sistema operativo no ofrece almacenamiento seguro para la clave.");
}
function Xn(e) {
	if (Yn(), !u(e)) return null;
	try {
		return a.decryptString(f(e));
	} catch {
		return null;
	}
}
function Zn(e, t) {
	Yn(), _(e, a.encryptString(t), { mode: 384 });
}
var Qn = {
	read: Xn,
	write: Zn
};
function $n() {
	return Pn(n.getPath("userData"));
}
function er(e) {
	return Number(ht(e, L.data_version) ?? 0) >= 2 ? !1 : e.prepare("SELECT COUNT(*) FROM usuarios").pluck().get() > 0;
}
function tr(e) {
	let t = Bn(e, Qn);
	return t.status !== "open" || !er(t.db) ? t : (un("La base local es de una versión anterior de los datos: se borra y se carga el paquete inicial."), t.db.close(), Ln(e.database), Bn(e, Qn));
}
function nr() {
	let e = tr($n());
	e.status === "open" ? (U(e.db, L.data_version, "2"), Gn = e.db, Kn = e.key) : e.status === "needs-recovery" ? (qn = !0, Jn = "La base local no se puede abrir. Conéctese a internet e inicie sesión para recuperarla.") : Jn = e.message;
}
function W() {
	if (!Gn) throw new R(Jn, 503);
	return Gn;
}
function rr() {
	return Kn;
}
function ir() {
	return qn;
}
function ar(e, t) {
	U(e, L.data_version, "2"), Gn = e, Kn = t, qn = !1;
}
function or() {
	Gn?.close(), Gn = null, Kn = null;
}
//#endregion
//#region electron/main/models/staff_history.ts
function sr(e) {
	let t = e.filter((e) => (e.before ?? "") !== (e.after ?? "")).map((e) => `${e.label}: ${e.before || "(vacío)"} → ${e.after || "(vacío)"}`);
	return t.length > 0 ? t.join("; ") : null;
}
function cr(e, t, n, r, i, a, o = null) {
	let s = e.prepare("SELECT client_id FROM usuarios WHERE id = ?").pluck().get(t.user_id);
	e.prepare("INSERT INTO historial_ministros_cuentas\n			(client_id, parroquia_id, entidad, entidad_client_id, usuario_client_id, evento, detalle, fecha)\n		 VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(crypto.randomUUID(), i, n, r, s ?? null, a, o, (/* @__PURE__ */ new Date()).toISOString());
}
function lr(e, t, n) {
	return e.prepare("SELECT client_id, parroquia_id, entidad, entidad_client_id, usuario_client_id, evento, detalle, fecha\n			 FROM historial_ministros_cuentas WHERE entidad = ? AND entidad_client_id = ? ORDER BY id").all(t, n);
}
function ur(e, t) {
	let n = e.prepare("INSERT INTO historial_ministros_cuentas\n			(client_id, parroquia_id, entidad, entidad_client_id, usuario_client_id, evento, detalle, fecha)\n		 VALUES (@client_id, @parroquia_id, @entidad, @entidad_client_id, @usuario_client_id, @evento, @detalle, @fecha)\n		 ON CONFLICT (client_id) DO NOTHING");
	for (let e of t) n.run(e);
}
//#endregion
//#region electron/main/sync/records.ts
var dr = class extends Error {};
function fr(e, t, n) {
	e.prepare(`UPDATE ${t} SET version = -1 WHERE id = ?`).run(n);
}
function pr(e) {
	return e === "ministro" ? "ministros" : e === "usuario" ? "usuarios" : "sacramentos";
}
function mr(e, t, n, r) {
	e.prepare(`UPDATE ${pr(t)} SET version = ? WHERE client_id = ? AND version <> ?`).run(r, n, r);
}
function hr(e, t) {
	return {
		...e.prepare("SELECT client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno, activo FROM ministros WHERE client_id = ?").get(t),
		historial: lr(e, "ministro", t)
	};
}
function gr(e, t) {
	return {
		...e.prepare("SELECT client_id, id, parroquia_id, username, rol, nombre, apellido_paterno, apellido_materno, activo,\n				password_hash_pendiente AS password_hash\n			 FROM usuarios WHERE client_id = ?").get(t),
		historial: lr(e, "usuario", t)
	};
}
function _r(e, t) {
	let n = e.prepare("SELECT s.id, s.tipo, s.client_id, s.parroquia_id, m.client_id AS ministro_client_id, s.libro, s.folio, s.numero,\n				s.fecha_emision, s.fecha_evento, s.anotaciones, s.estado, s.anulado_por_usuario_id, s.anulado_en, s.motivo_anulacion\n			 FROM sacramentos s\n			 LEFT JOIN ministros m ON m.id = s.ministro_id\n			 WHERE s.client_id = ?").get(t), r = n.tipo, i = e.prepare(`SELECT * FROM ${xt(r)} WHERE sacramento_id = ?`).get(n.id), a = e.prepare(`SELECT client_id, ${le.join(", ")} FROM personas WHERE id = ?`), o = [];
	for (let e of St(r)) o.push(a.get(i[e]));
	let s = {};
	for (let e of de(r)) s[e] = i[e];
	let c = e.prepare("SELECT c.client_id, p.client_id AS persona_client_id, c.usuario_id, c.campo_cambio, c.valor_anterior, c.valor_nuevo, c.fecha_cambio,\n				c.estado, c.revisado_por_usuario_id, c.revisado_en\n			 FROM cambios_persona c\n			 JOIN personas p ON p.id = c.persona_id\n			 WHERE c.sacramento_id = ?\n			 ORDER BY c.id").all(n.id);
	return {
		tipo: r,
		client_id: n.client_id,
		parroquia_id: n.parroquia_id,
		ministro_client_id: n.ministro_client_id,
		libro: n.libro,
		folio: n.folio,
		numero: n.numero,
		fecha_emision: n.fecha_emision,
		fecha_evento: n.fecha_evento,
		anotaciones: n.anotaciones,
		estado: n.estado,
		anulado_por_usuario_id: n.anulado_por_usuario_id,
		anulado_en: n.anulado_en,
		motivo_anulacion: n.motivo_anulacion,
		personas: o,
		detalle: s,
		cambios: c,
		solicitudes: Re(e, n.id),
		historial: Ue(e, n.id)
	};
}
function vr(e, t, n) {
	let r = le.map((e) => n[e]), i = e.prepare("SELECT id FROM personas WHERE client_id = ?").get(n.client_id);
	if (i) {
		let t = le.map((e) => `${e} = ?`).join(", ");
		return e.prepare(`UPDATE personas SET ${t} WHERE id = ?`).run(...r, i.id), i.id;
	}
	let a = le.map(() => "?").join(", "), o = e.prepare(`INSERT INTO personas (client_id, parroquia_id, ${le.join(", ")}) VALUES (?, ?, ${a})`).run(n.client_id, t, ...r);
	return Number(o.lastInsertRowid);
}
function yr(e, t) {
	if (!t) return null;
	let n = e.prepare("SELECT id FROM ministros WHERE client_id = ?").get(t);
	if (!n) throw new dr(`Ministro desconocido: ${t}`);
	return n.id;
}
function br(e, t, n = !1) {
	let r = t.version ?? 1, i = e.prepare("SELECT id, version FROM sacramentos WHERE client_id = ?").get(t.client_id);
	if (!n && (pt(e, t.tipo, t.client_id) || i && i.version === r)) return;
	let a = yr(e, t.ministro_client_id), o = t.personas.map((n) => vr(e, t.parroquia_id, n)), s = t.updated_at ?? (/* @__PURE__ */ new Date()).toISOString(), c = [
		a,
		t.libro,
		t.folio,
		t.numero,
		t.fecha_emision,
		t.fecha_evento,
		t.anotaciones,
		t.estado,
		t.anulado_por_usuario_id,
		t.anulado_en,
		t.motivo_anulacion,
		r,
		s
	], l;
	if (i) l = i.id, fr(e, "sacramentos", i.id), e.prepare("UPDATE sacramentos SET\n				ministro_id = ?, libro = ?, folio = ?, numero = ?, fecha_emision = ?, fecha_evento = ?, anotaciones = ?,\n				estado = ?, anulado_por_usuario_id = ?, anulado_en = ?, motivo_anulacion = ?, version = ?, updated_at = ?\n			 WHERE id = ?").run(...c, i.id);
	else {
		let n = e.prepare("INSERT INTO sacramentos\n					(ministro_id, libro, folio, numero, fecha_emision, fecha_evento, anotaciones,\n					 estado, anulado_por_usuario_id, anulado_en, motivo_anulacion, version, updated_at,\n					 client_id, tipo, parroquia_id)\n				 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(...c, t.client_id, t.tipo, t.parroquia_id);
		l = Number(n.lastInsertRowid);
	}
	if (xr(e, t, l, o), Sr(e, t, l, o), ze(e, l, t.solicitudes ?? []), We(e, l, t.historial ?? []), n) {
		let n = JSON.stringify(t.cambios.map((e) => e.client_id));
		e.prepare("DELETE FROM cambios_persona WHERE sacramento_id = ? AND client_id NOT IN (SELECT value FROM json_each(?))").run(l, n), Be(e, l, t.solicitudes ?? []), Ge(e, l, t.historial ?? []), mt(e, t.tipo, t.client_id);
	}
}
function xr(e, t, n, r) {
	let i = t.detalle;
	if (t.tipo === "matrimonio") {
		e.prepare("INSERT INTO matrimonios\n				(sacramento_id, conyuge_1_id, conyuge_2_id, lugar, testigo_1, testigo_2, testigo_3, testigo_4,\n				 conyuge_1_bautismo_parroquia, conyuge_1_bautismo_fecha, conyuge_2_bautismo_parroquia, conyuge_2_bautismo_fecha)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\n			 ON CONFLICT (sacramento_id) DO UPDATE SET\n				conyuge_1_id = excluded.conyuge_1_id,\n				conyuge_2_id = excluded.conyuge_2_id,\n				lugar = excluded.lugar,\n				testigo_1 = excluded.testigo_1,\n				testigo_2 = excluded.testigo_2,\n				testigo_3 = excluded.testigo_3,\n				testigo_4 = excluded.testigo_4,\n				conyuge_1_bautismo_parroquia = excluded.conyuge_1_bautismo_parroquia,\n				conyuge_1_bautismo_fecha = excluded.conyuge_1_bautismo_fecha,\n				conyuge_2_bautismo_parroquia = excluded.conyuge_2_bautismo_parroquia,\n				conyuge_2_bautismo_fecha = excluded.conyuge_2_bautismo_fecha").run(n, r[0], r[1], i.lugar ?? null, i.testigo_1 ?? null, i.testigo_2 ?? null, i.testigo_3 ?? null, i.testigo_4 ?? null, i.conyuge_1_bautismo_parroquia ?? null, i.conyuge_1_bautismo_fecha ?? null, i.conyuge_2_bautismo_parroquia ?? null, i.conyuge_2_bautismo_fecha ?? null);
		return;
	}
	e.prepare(`INSERT INTO ${xt(t.tipo)} (sacramento_id, persona_id, padrino_1, padrino_2)
		 VALUES (?, ?, ?, ?)
		 ON CONFLICT (sacramento_id) DO UPDATE SET
			persona_id = excluded.persona_id,
			padrino_1 = excluded.padrino_1,
			padrino_2 = excluded.padrino_2`).run(n, r[0], i.padrino_1 ?? null, i.padrino_2 ?? null);
}
function Sr(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	t.personas.forEach((e, t) => i.set(e.client_id, r[t]));
	let a = e.prepare("INSERT INTO cambios_persona\n			(client_id, persona_id, sacramento_id, usuario_id, campo_cambio, valor_anterior, valor_nuevo, fecha_cambio,\n			 estado, revisado_por_usuario_id, revisado_en)\n		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\n		 ON CONFLICT (client_id) DO UPDATE SET\n			estado = excluded.estado,\n			revisado_por_usuario_id = excluded.revisado_por_usuario_id,\n			revisado_en = excluded.revisado_en");
	for (let e of t.cambios) a.run(e.client_id, i.get(e.persona_client_id), n, e.usuario_id, e.campo_cambio, e.valor_anterior, e.valor_nuevo, e.fecha_cambio, e.estado ?? "aprobado", e.revisado_por_usuario_id ?? null, e.revisado_en ?? null);
}
function Cr(e) {
	return `El nombre de usuario "${e}" ya lo tiene otra cuenta (creada en otra PC). Póngale otro nombre de usuario a esta cuenta en Configuración > Agregar usuario > Editar: después se sube sola.`;
}
function wr(e) {
	return e.startsWith("~");
}
function Tr(e, t, n = !1) {
	if (t = {
		...t,
		client_id: t.client_id ?? `servidor-${t.id}`
	}, !n && pt(e, "usuario", t.client_id)) return;
	let r = e.prepare("SELECT id, client_id FROM usuarios WHERE username = ? AND id <> ? AND id < 0").get(t.username, t.id);
	r && pt(e, "usuario", r.client_id) && e.prepare("UPDATE sync_cola SET estado = 'rechazado', motivo = ? WHERE entidad = 'usuario' AND client_id = ?").run(Cr(t.username), r.client_id), e.prepare("UPDATE usuarios SET username = '~' || id WHERE username = ? AND id <> ?").run(t.username, t.id), e.prepare("UPDATE usuarios SET client_id = '~' || id WHERE client_id = ? AND id <> ?").run(t.client_id, t.id), e.prepare("INSERT INTO usuarios (id, client_id, parroquia_id, username, rol, nombre, apellido_paterno, apellido_materno, activo, principal, updated_at)\n		 VALUES (@id, @client_id, @parroquia_id, @username, @rol, @nombre, @apellido_paterno, @apellido_materno, @activo, @principal, @updated_at)\n		 ON CONFLICT (id) DO UPDATE SET\n			client_id = @client_id, parroquia_id = @parroquia_id, username = @username, rol = @rol, nombre = @nombre,\n			apellido_paterno = @apellido_paterno, apellido_materno = @apellido_materno, activo = @activo,\n			principal = @principal, updated_at = @updated_at, password_hash_pendiente = NULL").run({
		id: t.id,
		client_id: t.client_id,
		parroquia_id: t.parroquia_id,
		username: t.username,
		rol: t.rol,
		nombre: t.nombre,
		apellido_paterno: t.apellido_paterno,
		apellido_materno: t.apellido_materno ?? "",
		activo: t.activo,
		principal: t.principal ?? 0,
		updated_at: t.updated_at ?? (/* @__PURE__ */ new Date()).toISOString()
	}), fr(e, "usuarios", t.id), e.prepare("UPDATE usuarios SET version = ? WHERE id = ?").run(t.version ?? 1, t.id), t.password_hash && e.prepare("INSERT INTO credenciales_locales (usuario_id, verificador) VALUES (?, ?)\n			 ON CONFLICT (usuario_id) DO UPDATE SET\n				verificador = excluded.verificador,\n				actualizado_en = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')").run(t.id, t.password_hash), n && mt(e, "usuario", t.client_id);
}
function Er(e, t, n) {
	let r = e.prepare("SELECT id FROM usuarios WHERE client_id = ?").get(t);
	if (!r || r.id === n) return null;
	let i = r.id;
	return e.pragma("defer_foreign_keys = ON"), e.prepare("UPDATE usuarios SET id = ? WHERE id = ?").run(n, i), e.prepare("UPDATE cambios_persona SET usuario_id = ? WHERE usuario_id = ?").run(n, i), e.prepare("UPDATE cambios_persona SET revisado_por_usuario_id = ? WHERE revisado_por_usuario_id = ?").run(n, i), e.prepare("UPDATE sacramentos SET anulado_por_usuario_id = ? WHERE anulado_por_usuario_id = ?").run(n, i), e.prepare("UPDATE solicitudes_cambio SET usuario_id = ? WHERE usuario_id = ?").run(n, i), e.prepare("UPDATE solicitudes_cambio SET revisado_por_usuario_id = ? WHERE revisado_por_usuario_id = ?").run(n, i), e.prepare("UPDATE historial_partidas SET usuario_id = ? WHERE usuario_id = ?").run(n, i), e.prepare("UPDATE credenciales_locales SET usuario_id = ? WHERE usuario_id = ?").run(n, i), i;
}
var Dr = [
	"titulo",
	"nombre",
	"apellido_paterno",
	"apellido_materno",
	"activo"
];
function Or(e, t, n = !1) {
	let r = t.version ?? 1, i = t.updated_at ?? (/* @__PURE__ */ new Date()).toISOString(), a = e.prepare("SELECT id, version, titulo, nombre, apellido_paterno, apellido_materno, activo FROM ministros WHERE client_id = ?").get(t.client_id);
	if (!n && pt(e, "ministro", t.client_id)) {
		let n = a !== void 0 && Dr.every((e) => (a[e] ?? null) === (t[e] ?? null)), i = e.prepare("SELECT version_base FROM sync_cola WHERE entidad = ? AND client_id = ?").get("ministro", t.client_id);
		if (!n || i.version_base !== null) return;
		mt(e, "ministro", t.client_id), mr(e, "ministro", t.client_id, r);
		return;
	}
	if (!a) {
		e.prepare("INSERT INTO ministros (client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno, activo, version, updated_at)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(t.client_id, t.parroquia_id, t.titulo ?? null, t.nombre, t.apellido_paterno, t.apellido_materno, t.activo, r, i);
		return;
	}
	(n || a.version !== r) && (fr(e, "ministros", a.id), e.prepare("UPDATE ministros SET titulo = ?, nombre = ?, apellido_paterno = ?, apellido_materno = ?, activo = ?, version = ?, updated_at = ?\n			 WHERE id = ?").run(t.titulo ?? null, t.nombre, t.apellido_paterno, t.apellido_materno, t.activo, r, i, a.id)), n && mt(e, "ministro", t.client_id);
}
//#endregion
//#region electron/main/sync/conflicts.ts
var kr = "(vacío)", Ar = [
	"fecha_emision",
	"fecha_evento",
	"fecha_nacimiento",
	"conyuge_1_bautismo_fecha",
	"conyuge_2_bautismo_fecha"
];
function G(e, t) {
	return t == null || t === "" ? kr : Ar.includes(e) && ut(String(t)) || String(t);
}
function jr(e, t, n, r) {
	n !== r && e.push({
		dato: t,
		servidor: n,
		local: r
	});
}
function Mr(e, t) {
	if (!t) return kr;
	let n = e.prepare("SELECT titulo, nombre, apellido_paterno, apellido_materno FROM ministros WHERE client_id = ?").get(t);
	return n ? [n.titulo, V(n.nombre, n.apellido_paterno, n.apellido_materno)].filter(Boolean).join(" ") : "(un celebrante que no está en esta PC)";
}
function Nr(e, t) {
	let n = e.prepare("SELECT nombre, apellido_paterno, apellido_materno, username FROM usuarios WHERE id = ?").get(t);
	return n ? `${V(n.nombre, n.apellido_paterno, n.apellido_materno)} (${n.username})` : null;
}
function Pr(e, t, n) {
	let r = [];
	for (let e of [
		"libro",
		"folio",
		"numero",
		"fecha_emision",
		"fecha_evento"
	]) jr(r, me("sacramento", e), G(e, t[e]), G(e, n[e]));
	jr(r, "Celebrante", Mr(e, t.ministro_client_id), Mr(e, n.ministro_client_id)), fe(t.tipo).forEach((e, i) => {
		let a = t.personas[i] ?? {}, o = n.personas[i] ?? {};
		for (let t of oe) jr(r, me(e, t.campo), G(t.campo, a[t.campo]), G(t.campo, o[t.campo]));
	});
	for (let e of ue(t.tipo)) jr(r, e.label, G(e.campo, t.detalle[e.campo]), G(e.campo, n.detalle[e.campo]));
	return jr(r, "Nota marginal", G("anotaciones", t.anotaciones), G("anotaciones", n.anotaciones)), jr(r, "Estado", t.estado === "anulado" ? "Anulada" : "Vigente", n.estado === "anulado" ? "Anulada" : "Vigente"), jr(r, "Motivo de anulación", G("motivo", t.motivo_anulacion), G("motivo", n.motivo_anulacion)), r;
}
var Fr = [
	{
		campo: "nombre",
		label: "Nombre"
	},
	{
		campo: "apellido_paterno",
		label: "Apellido paterno"
	},
	{
		campo: "apellido_materno",
		label: "Apellido materno"
	}
];
function Ir(e, t, n) {
	let r = [];
	n === "ministro" && jr(r, "Título", G("titulo", e.titulo), G("titulo", t.titulo));
	for (let n of Fr) jr(r, n.label, G(n.campo, e[n.campo]), G(n.campo, t[n.campo]));
	return jr(r, "Estado", e.activo === 1 ? "Habilitado" : "Deshabilitado", t.activo === 1 ? "Habilitado" : "Deshabilitado"), n === "usuario" && t.password_hash && r.push({
		dato: "Contraseña",
		servidor: "La de antes",
		local: "Cambiada en esta PC"
	}), r;
}
function Lr(e, t, n) {
	let r = new Set(n.historial.map((e) => e.client_id)), i = t.historial.filter((e) => !r.has(e.client_id)).sort((e, t) => e.fecha.localeCompare(t.fecha)), a = i[i.length - 1];
	return a ? {
		por: Nr(e, a.usuario_id),
		en: a.fecha
	} : {
		por: null,
		en: t.updated_at ?? null
	};
}
function Rr(e, t, n, r) {
	if (t === "ministro" || t === "usuario") return {
		diferencias: Ir(r, t === "ministro" ? hr(e, n) : gr(e, n), t),
		cambiado_por: null,
		cambiado_en: r.updated_at ?? null,
		sacramento_id: null
	};
	let i = _r(e, n), a = Lr(e, r, i), o = e.prepare("SELECT id FROM sacramentos WHERE client_id = ?").pluck().get(n);
	return {
		diferencias: Pr(e, r, i),
		cambiado_por: a.por,
		cambiado_en: a.en,
		sacramento_id: o ?? null
	};
}
//#endregion
//#region electron/shared/index.ts
var zr = "local:request", Br = "sin-conexion";
//#endregion
//#region shared/parish_label.ts
function Vr(e) {
	return `CASE WHEN TRIM(IFNULL(${e}.ubicacion, '')) = '' THEN ${e}.nombre ELSE ${e}.nombre || ' (' || TRIM(${e}.ubicacion) || ')' END`;
}
//#endregion
//#region electron/main/models/user.ts
function Hr(e, t) {
	return e.prepare("SELECT parroquia_id, rol, principal, origen FROM membresias WHERE usuario_id = ? ORDER BY origen DESC, parroquia_id").all(t);
}
function Ur(e, t) {
	return e.prepare(`SELECT m.parroquia_id AS id, ${Vr("p")} AS nombre, m.rol
			 FROM membresias m
			 JOIN parroquias p ON p.id = m.parroquia_id
			 WHERE m.usuario_id = ?
			 ORDER BY m.origen DESC, p.nombre`).all(t);
}
function Wr(e, t, n, r) {
	return n === "admin_general" ? {
		id: t,
		rol: n,
		parroquia_id: null,
		principal: e.prepare("SELECT principal FROM usuarios WHERE id = ?").get(t)?.principal === 1
	} : {
		id: t,
		rol: n,
		parroquia_id: r,
		principal: Hr(e, t).find((e) => e.parroquia_id === r)?.principal === 1
	};
}
function Gr(e, t, n) {
	let r = e.prepare("SELECT id, client_id, rol, parroquia_id, principal, version, activo FROM usuarios WHERE id = ?").get(t);
	if (!r) return null;
	let i = {
		id: r.id,
		client_id: r.client_id,
		version: r.version,
		activo: r.activo
	};
	if (r.rol === "admin_general") return {
		...i,
		rol: r.rol,
		parroquia_id: null,
		principal: r.principal === 1
	};
	let a = Hr(e, t), o = a.find((e) => e.parroquia_id === n) ?? a.find((e) => e.origen === 1), s = a.filter((e) => e !== o);
	return {
		...i,
		rol: o?.rol ?? r.rol,
		parroquia_id: o?.parroquia_id ?? r.parroquia_id,
		principal: o?.principal === 1,
		otras_parroquias: s.length > 0,
		principal_en_otra: s.some((e) => e.principal === 1)
	};
}
//#endregion
//#region electron/main/models/session.ts
var K = null, Kr = null;
function qr() {
	if (!K) throw new R("Sesión no válida.", 401);
	return K;
}
function Jr() {
	return K;
}
function Yr() {
	return Kr;
}
function Xr(e, t, n) {
	K = e, Kr = {
		username: t,
		password: n
	};
}
function Zr(e) {
	Kr && (Kr.password = e);
}
function Qr(e, t) {
	let n = qr();
	if (n.role === "admin_general") throw new R("El administrador general no trabaja en ninguna parroquia: solo consulta.", 400);
	let r = Hr(e, n.user_id).find((e) => e.parroquia_id === t);
	if (!r) throw new R("Esta cuenta no trabaja en esa parroquia: solo puede consultarla.", 403);
	return n.role = r.rol, n.parish_id = t, n;
}
function $r(e) {
	if (!K || K.role === "admin_general") return;
	let t = Hr(e, K.user_id), n = t.find((e) => e.parroquia_id === K?.parish_id) ?? t.find((e) => e.origen === 1);
	n && (K.role = n.rol, K.parish_id = n.parroquia_id);
}
function ei() {
	K = null, Kr = null;
}
var ti = "http://localhost:8787", ni = null;
function ri(e) {
	if (!u(e)) return null;
	try {
		let t = JSON.parse(f(e, "utf8"));
		if (typeof t.servidor == "string" && /^https?:\/\/\S+$/.test(t.servidor.trim())) return t.servidor.trim().replace(/\/+$/, "");
		dn(`${e}: "servidor" debe ser una dirección que empiece con http:// o https://.`);
	} catch (t) {
		dn(`No se pudo leer ${e}:`, t);
	}
	return null;
}
function ii() {
	return n.isPackaged ? s.join(process.resourcesPath, "instalador") : s.join(n.getAppPath(), "resources", "instalador");
}
function ai() {
	if (ni) return ni;
	let e = process.env.PRELATURA_API_URL ?? ri(s.join(n.getPath("userData"), "configuracion.json")) ?? ri(s.join(ii(), "configuracion.json")) ?? "https://registro-sacramental.registro-sacramental-prelatura.workers.dev" ?? ti;
	return un(`Servidor: ${e}`), ni = e, e;
}
//#endregion
//#region electron/main/sync/online.ts
var oi = "No se pudo conectar con el servidor. Verifique su conexión.", q = async (e, t = {}) => {
	let n = t.method ?? "GET", r = t.timeoutMs ?? 3e4, i = {};
	t.body !== void 0 && (i["Content-Type"] = "application/json"), t.token && (i.Authorization = `Bearer ${t.token}`);
	let a, o;
	try {
		a = await fetch(`${ai()}${e}`, {
			method: n,
			headers: i,
			body: t.body === void 0 ? void 0 : JSON.stringify(t.body),
			signal: AbortSignal.timeout(r)
		}), o = await a.json().catch(() => null);
	} catch {
		throw new R(oi, 0);
	}
	if (!a.ok) throw new R(o?.message ? String(o.message) : "Ocurrió un error inesperado.", a.status);
	if (o === null) throw new R(oi, 0);
	return o;
};
function si(e) {
	return e instanceof R && (e.status === 0 || e.status >= 500);
}
function ci(e, t, n) {
	return e("/api/auth/login", {
		method: "POST",
		body: {
			username: t,
			password: n
		},
		timeoutMs: Se
	});
}
function li(e, t, n = 0) {
	return e(n > 0 ? `/api/reference?historial_desde=${n}` : "/api/reference", { token: t });
}
function ui(e, t, n) {
	return e("/api/sync/push", {
		method: "POST",
		body: { cambios: n },
		token: t
	});
}
function di(e, t, n) {
	return e(`/api/sync/pull?cursor=${encodeURIComponent(n)}`, { token: t });
}
function fi(e, t, n, r) {
	return e(`/api/sync/record?${`entidad=${encodeURIComponent(n)}&client_id=${encodeURIComponent(r)}`}`, { token: t });
}
function pi(e, t, n) {
	return e(`/api/devices/${n}/key`, { token: t });
}
function mi(e, t, n, r) {
	return e(`/api/devices/${n}/key`, {
		method: "PUT",
		body: { clave: r },
		token: t
	});
}
//#endregion
//#region electron/main/sync/sync.ts
function hi(e, t) {
	let n = e.prepare("INSERT INTO parroquias (id, nombre, ubicacion, activa) VALUES (@id, @nombre, @ubicacion, @activa)\n		 ON CONFLICT (id) DO UPDATE SET nombre = @nombre, ubicacion = @ubicacion, activa = @activa"), r = e.prepare("UPDATE ministros SET client_id = ? WHERE client_id = ?"), i = e.prepare("INSERT INTO usuario_parroquias (usuario_id, parroquia_id, rol, principal)\n		 SELECT @usuario_id, @parroquia_id, @rol, @principal\n		 WHERE EXISTS (SELECT 1 FROM usuarios WHERE id = @usuario_id)\n			AND EXISTS (SELECT 1 FROM parroquias WHERE id = @parroquia_id)");
	e.transaction(() => {
		for (let e of t.parroquias) n.run(e);
		for (let n of t.ministros) r.run(n.client_id, `servidor-${n.id}`), Or(e, n);
		for (let n of t.usuarios) Tr(e, n);
		e.prepare("DELETE FROM usuario_parroquias").run();
		for (let e of t.usuario_parroquias ?? []) i.run(e);
		e.exec("DELETE FROM credenciales_locales WHERE usuario_id IN (SELECT id FROM usuarios WHERE activo <> 1)"), ur(e, t.historial_ministros_cuentas ?? []), t.historial_cursor !== void 0 && U(e, L.staff_history_cursor, String(t.historial_cursor));
	})();
}
async function gi(e, t, n) {
	hi(e, await li(t, n, Number(ht(e, L.staff_history_cursor) ?? 0))), $r(e);
}
function _i(e, t) {
	return t.entidad === "ministro" ? hr(e, t.client_id) : t.entidad === "usuario" ? gr(e, t.client_id) : _r(e, t.client_id);
}
function vi(e, t, n) {
	if (!n) return;
	let r = Er(e, t, n), i = Jr();
	r !== null && i && i.user_id === r && (i.user_id = n);
}
function yi(e, t, n) {
	e.transaction(() => {
		if (n.estado === "conflicto" || n.estado === "rechazado") {
			e.prepare("UPDATE sync_cola SET estado = ?, motivo = ? WHERE id = ?").run(n.estado, n.motivo, t.id);
			return;
		}
		t.entidad === "usuario" && vi(e, t.client_id, n.id), e.prepare("SELECT revision FROM sync_cola WHERE id = ?").get(t.id).revision === t.revision ? (mt(e, t.entidad, t.client_id), mr(e, t.entidad, t.client_id, n.version), t.entidad === "usuario" && e.prepare("UPDATE usuarios SET password_hash_pendiente = NULL WHERE client_id = ?").run(t.client_id)) : e.prepare("UPDATE sync_cola SET version_base = ?, estado = 'pendiente', motivo = NULL WHERE id = ?").run(n.version, t.id);
	})();
}
var bi = ["El administrador general solo consulta", "No tiene permiso para modificar"];
function xi(e, t) {
	if (t.entidad === "usuario") {
		let n = e.prepare("SELECT username FROM usuarios WHERE client_id = ?").pluck().get(t.client_id);
		return n === void 0 || !wr(n);
	}
	let n = Jr();
	if (!n) return !0;
	if (n.role === "admin_general") return !1;
	let r = t.entidad === "ministro" ? "ministros" : "sacramentos", i = e.prepare(`SELECT parroquia_id FROM ${r} WHERE client_id = ?`).pluck().get(t.client_id);
	return i === void 0 || e.prepare("SELECT 1 FROM membresias WHERE usuario_id = ? AND parroquia_id = ?").get(n.user_id, i) !== void 0;
}
function Si(e, t) {
	return t.entidad === "usuario" || t.entidad === "ministro" ? !1 : e.prepare("SELECT 1 FROM sacramentos s\n			 WHERE s.client_id = ?\n			   AND (s.anulado_por_usuario_id < 0\n				OR EXISTS (SELECT 1 FROM historial_partidas h WHERE h.sacramento_id = s.id AND h.usuario_id < 0)\n				OR EXISTS (SELECT 1 FROM cambios_persona c WHERE c.sacramento_id = s.id AND (c.usuario_id < 0 OR c.revisado_por_usuario_id < 0))\n				OR EXISTS (SELECT 1 FROM solicitudes_cambio r WHERE r.sacramento_id = s.id AND (r.usuario_id < 0 OR r.revisado_por_usuario_id < 0)))").get(t.client_id) !== void 0;
}
function Ci(e, t) {
	let n = e.prepare("SELECT estado, motivo FROM sync_cola WHERE id = ?").get(t);
	n.estado === "rechazado" && bi.some((e) => n.motivo?.startsWith(e)) && e.prepare("UPDATE sync_cola SET estado = 'pendiente', motivo = NULL WHERE id = ?").run(t);
}
async function wi(e, t, n) {
	let r = e.prepare("SELECT id, entidad, client_id FROM sync_cola WHERE estado <> 'conflicto' AND (entidad = 'usuario') = ? ORDER BY entidad = 'ministro' DESC, id");
	for (let i of [1, 0]) {
		let a = [];
		for (let t of r.all(i)) Si(e, t) ? e.prepare("UPDATE sync_cola SET estado = 'pendiente', motivo = NULL WHERE id = ? AND estado = 'rechazado'").run(t.id) : xi(e, t) ? a.push(t.id) : Ci(e, t.id);
		await Ti(e, t, n, a);
	}
}
async function Ti(e, t, n, r) {
	let i = e.prepare("SELECT * FROM sync_cola WHERE id = ?");
	for (let a = 0; a < r.length; a += 15) {
		let o = [];
		for (let e of r.slice(a, a + 15)) {
			let t = i.get(e);
			t && t.estado !== "conflicto" && o.push(t);
		}
		if (o.length === 0) continue;
		let s = await ui(t, n, o.map((t) => ({
			entidad: t.entidad,
			client_id: t.client_id,
			version_base: t.version_base,
			cola_id: t.cola_id,
			datos: _i(e, t)
		})));
		for (let t = 0; t < o.length; t++) s.resultados[t] && yi(e, o[t], s.resultados[t]);
	}
}
function Ei(e, t) {
	e.transaction(() => {
		for (let n of t.partidas) br(e, n);
		U(e, L.cursor, String(t.cursor));
	})();
}
function Di(e) {
	return e instanceof dr || e?.code === "SQLITE_CONSTRAINT_FOREIGNKEY";
}
async function Oi(e, t, n) {
	for (;;) {
		let r = await di(t, n, ht(e, L.cursor) ?? "0");
		try {
			Ei(e, r);
		} catch (i) {
			if (!Di(i)) throw i;
			await gi(e, t, n), Ei(e, r);
		}
		if (!r.hayMas) return;
	}
}
async function ki(e, t, n) {
	await gi(e, t, n), await wi(e, t, n), await Oi(e, t, n), U(e, L.last_sync, (/* @__PURE__ */ new Date()).toISOString());
}
async function Ai(e, t, n, r, i, a) {
	let o = (await fi(t, n, r, i)).registro;
	e.transaction(() => {
		a === "local" ? e.prepare("UPDATE sync_cola SET version_base = ?, estado = 'pendiente', motivo = NULL WHERE entidad = ? AND client_id = ?").run(o.version, r, i) : r === "ministro" ? Or(e, o, !0) : r === "usuario" ? Tr(e, o, !0) : br(e, o, !0);
	})();
}
var ji = {
	bautismo: "Bautismo",
	confirmacion: "Confirmación",
	matrimonio: "Matrimonio"
};
function Mi(e, t) {
	if (t.entidad === "ministro") {
		let n = e.prepare("SELECT nombre, apellido_paterno FROM ministros WHERE client_id = ?").get(t.client_id);
		return `Ministro ${n?.nombre ?? ""} ${n?.apellido_paterno ?? ""}`.trim();
	}
	if (t.entidad === "usuario") {
		let n = e.prepare("SELECT username, nombre, apellido_paterno, apellido_materno FROM usuarios WHERE client_id = ?").get(t.client_id);
		if (!n) return "Usuario";
		let r = [
			n.nombre,
			n.apellido_paterno,
			n.apellido_materno
		].filter(Boolean).join(" ");
		return wr(n.username) ? `Cuenta de ${r} (necesita otro nombre de usuario)` : `Usuario ${n.username} (${r})`;
	}
	let n = ji[t.entidad], r = e.prepare("SELECT libro, folio, numero FROM sacramentos WHERE client_id = ?").get(t.client_id);
	return r ? `${n}: libro ${r.libro}, folio ${r.folio}, registro ${r.numero}` : n;
}
function Ni(e) {
	let t = e.prepare("SELECT * FROM sync_cola ORDER BY id").all(), n = t.filter((t) => t.entidad === "usuario" || Si(e, t) || xi(e, t)), r = (e) => n.filter((t) => t.estado === e).length, i = n.filter((e) => e.estado !== "pendiente").map((t) => ({
		entidad: t.entidad,
		client_id: t.client_id,
		estado: t.estado,
		motivo: t.motivo,
		descripcion: Mi(e, t)
	}));
	return {
		pendientes: r("pendiente"),
		conflictos: r("conflicto"),
		rechazados: r("rechazado"),
		de_otras_cuentas: t.length - n.length,
		ultima_sync: ht(e, L.last_sync),
		aviso: ht(e, L.notice),
		items: i
	};
}
//#endregion
//#region electron/main/sync/recovery.ts
var Pi = "La base local se reconstruyó desde el servidor. Revise lo registrado recientemente: lo que no se había subido debe volver a digitarse desde el libro.";
async function Fi(e, t, n) {
	try {
		return (await pi(t, n, Fn(e))).clave;
	} catch (e) {
		if (e instanceof R && e.status === 404) return null;
		throw e;
	}
}
async function Ii(e, t, n, r) {
	let i = Hn(e, t);
	try {
		await gi(i.db, n, r), await Oi(i.db, n, r), U(i.db, L.last_sync, (/* @__PURE__ */ new Date()).toISOString()), U(i.db, L.notice, Pi), U(i.db, L.key_registered, null);
	} finally {
		i.db.close();
	}
	return {
		db: Wn(e, t, i.key),
		key: i.key
	};
}
async function Li(e, t, n, r) {
	if (u(e.database)) {
		let i = await Fi(e, n, r);
		if (i) {
			let n = Vn(e, t, i);
			if (n) return {
				db: n,
				key: i
			};
		}
	}
	return Ii(e, t, n, r);
}
async function Ri(e, t, n, r, i, a) {
	let o = ht(e, L.key_registered);
	if (o && (o !== "admin" || a === null)) return;
	let s = await mi(r, i, Fn(t), n);
	U(e, L.key_registered, s.parroquiaId === null ? "admin" : "parroquia");
}
//#endregion
//#region electron/main/sync/auto_sync.ts
var zi = "sin-conexion", Bi = null, Vi = null, Hi = null;
function Ui(e) {
	Hi ||= setInterval(() => void J(), Ce), zi = e;
}
function Wi() {
	Hi && clearInterval(Hi), Hi = null;
}
function Gi() {
	zi = "sin-conexion", Bi = null;
}
var Ki = "Esta cuenta todavía no está en el servidor. Se subirá la próxima vez que el administrador de la parroquia sincronice con internet; hasta entonces puede trabajar sin conexión.";
function qi(e) {
	if (e < 0) return !0;
	try {
		return !!W().prepare("SELECT password_hash_pendiente FROM usuarios WHERE id = ?").get(e)?.password_hash_pendiente;
	} catch {
		return !1;
	}
}
async function Ji() {
	let e = Jr(), t = Yr();
	if (!e || !t) return null;
	try {
		let n = await ci(q, t.username, t.password);
		return e.token = n.token, n.token;
	} catch (t) {
		return e.token = "", si(t) ? (zi = "sin-conexion", null) : qi(e.user_id) ? (zi = "error", Bi = Ki, null) : (zi = "requiere-login", Bi = "La contraseña cambió o la cuenta se desactivó. Inicie sesión de nuevo para sincronizar.", null);
	}
}
async function Yi(e) {
	let t = Jr()?.token || await Ji();
	if (t) try {
		await e(t);
	} catch (t) {
		if (!(t instanceof R && t.status === 401)) throw t;
		let n = await Ji();
		n && await e(n);
	}
}
async function Xi() {
	Bi = null;
	try {
		let e = !1;
		await Yi(async (t) => {
			let n = W();
			await ki(n, q, t), e = !0;
			let r = rr();
			r && await Ri(n, $n(), r, q, t, Jr()?.parish_id ?? null).catch((e) => {
				dn("No se pudo subir la copia de la clave:", e);
			});
		}), e && (zi = "en-linea");
	} catch (e) {
		if (si(e)) {
			zi = "sin-conexion";
			return;
		}
		dn("Falló la sincronización:", e), zi = "error", Bi = e instanceof R ? e.message : "Ocurrió un error al sincronizar.";
	}
}
function J() {
	return Jr() ? (Vi ||= Xi().finally(() => {
		Vi = null;
	}), Vi) : Promise.resolve();
}
function Zi() {
	return Vi ?? Promise.resolve();
}
function Qi() {
	return qr(), {
		...Ni(W()),
		modo: zi,
		en_curso: Vi !== null,
		mensaje: Bi,
		token: Jr()?.token || "sin-conexion"
	};
}
var $i = "Solo un administrador de la parroquia resuelve los conflictos. Pídale que entre en esta PC.";
function ea() {
	let e = qr();
	if (e.role !== "admin_parroquia" && e.role !== "admin_general") throw new R($i, 403);
}
async function ta(e, t) {
	ea();
	let n = null;
	if (await Yi(async (r) => {
		let i = await fi(q, r, e, t);
		n = Rr(W(), e, t, i.registro);
	}), !n) throw new R("Se necesita conexión para ver las diferencias.", 0);
	return n;
}
async function na(e, t, n) {
	ea();
	let r = !1;
	if (await Yi(async (i) => {
		await Ai(W(), q, i, e, t, n), r = !0;
	}), !r) throw new R("Se necesita conexión para resolver el conflicto.", 0);
	await J();
}
function ra() {
	qr(), U(W(), L.notice, null);
}
async function ia(e) {
	if (!Jr() || Ni(W()).pendientes === 0) return;
	let t = new Promise((t) => setTimeout(t, e));
	await Promise.race([J(), t]);
}
//#endregion
//#region electron/main/utils/xlsx.ts
var aa = 22;
function oa(e) {
	return e.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function sa(e) {
	let t = "", n = e + 1;
	for (; n > 0;) {
		let e = (n - 1) % 26;
		t = String.fromCharCode(65 + e) + t, n = Math.floor((n - 1) / 26);
	}
	return t;
}
function ca(e, t, n) {
	if (e == null || e === "") return "";
	let r = n ? " s=\"1\"" : "";
	return typeof e == "number" ? `<c r="${t}"${r}><v>${e}</v></c>` : `<c r="${t}" t="inlineStr"${r}><is><t xml:space="preserve">${oa(e)}</t></is></c>`;
}
function la(e) {
	return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${`<cols><col min="1" max="${Math.max(1, ...e.rows.map((e) => e.length))}" width="${aa}" customWidth="1"/></cols>`}<sheetData>${e.rows.map((e, t) => {
		let n = e.map((e, n) => ca(e, `${sa(n)}${t + 1}`, t === 0)).join("");
		return `<row r="${t + 1}">${n}</row>`;
	}).join("")}</sheetData></worksheet>`;
}
function ua(e) {
	let t = {}, n = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>";
	return t["[Content_Types].xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${e.map((e, t) => `<Override PartName="/xl/worksheets/sheet${t + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`, t["_rels/.rels"] = n + "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">" + "<Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/>" + "</Relationships>", t["xl/workbook.xml"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${e.map((e, t) => `<sheet name="${oa(e.name.slice(0, 31))}" sheetId="${t + 1}" r:id="rId${t + 1}"/>`).join("")}</sheets></workbook>`, t["xl/_rels/workbook.xml.rels"] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${e.map((e, t) => `<Relationship Id="rId${t + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${t + 1}.xml"/>`).join("")}${`<Relationship Id="rId${e.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`}</Relationships>`, t["xl/styles.xml"] = n + "<styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">" + "<fonts count=\"2\"><font><sz val=\"11\"/><name val=\"Calibri\"/></font><font><b/><sz val=\"11\"/><name val=\"Calibri\"/></font></fonts>" + "<fills count=\"2\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill></fills>" + "<borders count=\"1\"><border><left/><right/><top/><bottom/><diagonal/></border></borders>" + "<cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs>" + "<cellXfs count=\"2\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\"/><xf numFmtId=\"0\" fontId=\"1\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyFont=\"1\"/></cellXfs>" + "</styleSheet>", e.forEach((e, n) => {
		t[`xl/worksheets/sheet${n + 1}.xml`] = la(e);
	}), t;
}
var da = Array.from({ length: 256 }, (e, t) => {
	let n = t;
	for (let e = 0; e < 8; e++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
	return n >>> 0;
});
function fa(e) {
	let t = 4294967295;
	for (let n of e) t = da[(t ^ n) & 255] ^ t >>> 8;
	return (t ^ 4294967295) >>> 0;
}
function pa(e) {
	let t = [], n = [], r = 0;
	for (let [i, a] of Object.entries(e)) {
		let e = Buffer.from(i, "utf8"), o = Buffer.from(a, "utf8"), s = v(o), c = fa(o), l = Buffer.alloc(30);
		l.writeUInt32LE(67324752, 0), l.writeUInt16LE(20, 4), l.writeUInt16LE(2048, 6), l.writeUInt16LE(8, 8), l.writeUInt32LE(0, 10), l.writeUInt32LE(c, 14), l.writeUInt32LE(s.length, 18), l.writeUInt32LE(o.length, 22), l.writeUInt16LE(e.length, 26), l.writeUInt16LE(0, 28);
		let u = Buffer.alloc(46);
		u.writeUInt32LE(33639248, 0), u.writeUInt16LE(20, 4), u.writeUInt16LE(20, 6), u.writeUInt16LE(2048, 8), u.writeUInt16LE(8, 10), u.writeUInt32LE(0, 12), u.writeUInt32LE(c, 16), u.writeUInt32LE(s.length, 20), u.writeUInt32LE(o.length, 24), u.writeUInt16LE(e.length, 28), u.writeUInt32LE(r, 42), t.push(l, e, s), n.push(u, e), r += l.length + e.length + s.length;
	}
	let i = n.reduce((e, t) => e + t.length, 0), a = Object.keys(e).length, o = Buffer.alloc(22);
	return o.writeUInt32LE(101010256, 0), o.writeUInt16LE(a, 8), o.writeUInt16LE(a, 10), o.writeUInt32LE(i, 12), o.writeUInt32LE(r, 16), Buffer.concat([
		...t,
		...n,
		o
	]);
}
function ma(e) {
	return pa(ua(e));
}
//#endregion
//#region shared/sync.ts
var ha = [
	"admin_general",
	"admin_parroquia",
	"usuario"
], ga = {
	ministro: {
		creado: "Registró al ministro",
		editado: "Editó al ministro",
		deshabilitado: "Deshabilitó al ministro",
		habilitado: "Habilitó al ministro"
	},
	usuario: {
		creado: "Creó la cuenta",
		editado: "Editó la cuenta",
		contrasena: "Cambió la contraseña",
		deshabilitado: "Deshabilitó la cuenta",
		habilitado: "Habilitó la cuenta",
		principal: "Pasó la marca de principal",
		parroquia_agregada: "Agregó la cuenta a la parroquia",
		parroquia_quitada: "Quitó la cuenta de la parroquia"
	}
}, _a = {
	registrada: "Registró la partida",
	importada: "Importó la partida",
	editada: "Editó la partida",
	correccion: "Corrigió por nota marginal",
	cambio_pedido: "Pidió un cambio",
	cambio_aprobado: "Aprobó el cambio",
	cambio_rechazado: "Rechazó el cambio",
	cambio_descartado: "Descartó el cambio",
	anulada: "Anuló la partida",
	rehabilitada: "Rehabilitó la partida"
}, va = {
	bautismo: "Bautismo",
	confirmacion: "Confirmación",
	matrimonio: "Matrimonio"
};
function ya(e) {
	return e ? new Date(e).toLocaleDateString("es-PE", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric"
	}) : "";
}
function ba(e) {
	return new Date(e).toLocaleString("es-PE", {
		dateStyle: "short",
		timeStyle: "short"
	});
}
function xa(e) {
	return e ? [
		e.titulo,
		e.nombre,
		e.apellido_paterno,
		e.apellido_materno
	].filter(Boolean).join(" ") : "";
}
function Sa(e) {
	return V(e.nombres, e.apellido_paterno, e.apellido_materno);
}
function Ca(e) {
	return ut(e.fecha_nacimiento) || (e.fecha_aproximada ?? "");
}
function wa(e) {
	return [
		e.dni,
		e.nombres,
		e.apellido_paterno,
		e.apellido_materno,
		Ca(e),
		e.lugar_nacimiento,
		e.padre,
		e.madre
	];
}
function Ta(e) {
	return [
		"DNI",
		"Nombres",
		"Apellido paterno",
		"Apellido materno",
		"Fecha de nacimiento",
		"Lugar de nacimiento",
		"Padre",
		"Madre"
	].map((t) => `${t}${e}`);
}
var Ea = [
	"Libro",
	"Folio",
	"Número"
], Da = [
	"Celebrante",
	"Anotación marginal",
	"Estado",
	"Fecha de registro"
];
function Oa(e) {
	let t = e.sacramento;
	return [
		t.libro,
		t.folio,
		t.numero
	];
}
function ka(e) {
	let t = e.sacramento;
	return [
		xa(t.ministro),
		t.anotaciones,
		t.estado === "anulado" ? "Anulada" : "Vigente",
		ya(t.created_at)
	];
}
function Aa(e, t) {
	let n = `Fecha de ${va[e].toLowerCase()}`, r = [
		...Ea,
		...Ta(""),
		n,
		"Padrino",
		"Madrina",
		...Da
	], i = t.map((e) => [
		...Oa(e),
		...wa(e.persona),
		ut(e.sacramento.fecha_evento),
		e.padrino_1,
		e.padrino_2,
		...ka(e)
	]);
	return {
		name: e === "bautismo" ? "Bautismos" : "Confirmaciones",
		rows: [r, ...i]
	};
}
function ja(e) {
	return {
		name: "Matrimonios",
		rows: [[
			...Ea,
			...Ta(" del esposo"),
			"Parroquia de bautismo del esposo",
			"Fecha de bautismo del esposo",
			...Ta(" de la esposa"),
			"Parroquia de bautismo de la esposa",
			"Fecha de bautismo de la esposa",
			"Fecha de matrimonio",
			"Lugar del matrimonio",
			"Testigo 1",
			"Testigo 2",
			"Testigo 3",
			"Testigo 4",
			...Da
		], ...e.map((e) => [
			...Oa(e),
			...wa(e.conyuge_1),
			e.conyuge_1_bautismo_parroquia,
			ut(e.conyuge_1_bautismo_fecha),
			...wa(e.conyuge_2),
			e.conyuge_2_bautismo_parroquia,
			ut(e.conyuge_2_bautismo_fecha),
			ut(e.sacramento.fecha_evento),
			e.lugar,
			e.testigo_1,
			e.testigo_2,
			e.testigo_3,
			e.testigo_4,
			...ka(e)
		])]
	};
}
function Ma(e) {
	if (e.sacramento.tipo === "matrimonio") {
		let t = e;
		return `${Sa(t.conyuge_1)} y ${Sa(t.conyuge_2)}`;
	}
	return Sa(e.persona);
}
function Na(e, t) {
	let n = [
		"Fecha",
		"Sacramento",
		"Libro",
		"Folio",
		"Número",
		"Partida de",
		"Qué se hizo",
		"Usuario",
		"Motivo",
		"Datos cambiados"
	], r = [];
	for (let n of t) for (let t of He(e, n.sacramento.id)) {
		let e = t.campos.map((e) => `${me(e.parte, e.campo)}: ${e.texto_anterior ?? "(vacío)"} → ${e.texto_nuevo ?? "(vacío)"}`);
		r.push({
			fecha: t.fecha,
			cells: [
				ba(t.fecha),
				va[n.sacramento.tipo],
				...Oa(n),
				Ma(n),
				_a[t.evento],
				t.usuario,
				t.motivo,
				e.join("\n")
			]
		});
	}
	return r.sort((e, t) => t.fecha.localeCompare(e.fecha)), {
		name: "Historial",
		rows: [n, ...r.map((e) => e.cells)]
	};
}
function Pa(e, t, n) {
	return e.prepare("SELECT id FROM sacramentos\n			 WHERE parroquia_id = ? AND tipo = ?\n			 ORDER BY CAST(libro AS INTEGER), libro, CAST(folio AS INTEGER), folio, CAST(numero AS INTEGER), numero").pluck().all(t, n).map((t) => Lt(e, t));
}
function Fa(e, t) {
	let n = Pa(e, t, "bautismo"), r = Pa(e, t, "confirmacion"), i = Pa(e, t, "matrimonio");
	return [
		Aa("bautismo", n),
		Aa("confirmacion", r),
		ja(i),
		Na(e, [
			...n,
			...r,
			...i
		])
	];
}
//#endregion
//#region electron/main/controllers/login.ts
async function Ia(e, t, n) {
	let r = await vn(n);
	e.prepare("INSERT INTO credenciales_locales (usuario_id, verificador) VALUES (?, ?)\n		 ON CONFLICT (usuario_id) DO UPDATE SET\n			verificador = excluded.verificador,\n			actualizado_en = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')").run(t, r);
}
async function La(e, t, n) {
	let r = e.prepare(`SELECT u.id, u.rol, u.parroquia_id, u.nombre, u.apellido_paterno, u.apellido_materno, u.activo,
				c.verificador, ${Vr("p")} AS parroquia_nombre
			 FROM usuarios u
			 LEFT JOIN credenciales_locales c ON c.usuario_id = u.id
			 LEFT JOIN parroquias p ON p.id = u.parroquia_id
			 WHERE u.username = ?`).get(t);
	return !r || !r.verificador ? {
		ok: !1,
		reason: "sin-credencial"
	} : r.activo !== 1 || !await wn(n, r.verificador) ? {
		ok: !1,
		reason: "incorrecta"
	} : {
		ok: !0,
		usuario: {
			id: r.id,
			rol: r.rol,
			parroquia_id: r.parroquia_id,
			parroquia_nombre: r.parroquia_nombre,
			nombre_completo: V(r.nombre, r.apellido_paterno, r.apellido_materno),
			parroquias: Ur(e, r.id)
		}
	};
}
async function Ra(e, t, n) {
	let r = e.token, i = e.usuario;
	if (ir()) {
		let e = await Li($n(), Qn, q, r);
		ar(e.db, e.key);
	}
	let a = W();
	try {
		await gi(a, q, r);
	} catch (e) {
		if (!a.prepare("SELECT 1 FROM usuarios WHERE id = ?").get(i.id)) throw e;
	}
	return await Ia(a, i.id, n), Xr({
		user_id: i.id,
		role: i.rol,
		parish_id: i.parroquia_id,
		token: r
	}, t, n), Ui("en-linea"), await J(), {
		...e,
		usuario: {
			...i,
			parroquias: Ur(a, i.id)
		}
	};
}
function za(e, t, n) {
	return Xr({
		user_id: e.id,
		role: e.rol,
		parish_id: e.parroquia_id,
		token: ""
	}, t, n), Ui("sin-conexion"), J(), {
		token: Br,
		usuario: e
	};
}
var Ba = "Este usuario todavía no está en esta PC. Conéctese a internet para entrar por primera vez, o restaure un respaldo.";
async function Va(e) {
	let t = typeof e?.username == "string" ? e.username.trim() : "", n = typeof e?.password == "string" ? e.password : "", r = {
		ok: !1,
		reason: "sin-credencial"
	};
	if (!ir() && (r = await La(W(), t, n), r.ok)) return za(r.usuario, t, n);
	let i;
	try {
		i = await ci(q, t, n);
	} catch (e) {
		throw si(e) ? ir() ? new R("La base local no se puede abrir. Conéctese a internet e inicie sesión para recuperarla.", 503) : r.reason === "sin-credencial" ? new R(Ba, 401) : new R("Usuario o contraseña incorrectos.", 401) : e;
	}
	return Ra(i, t, n);
}
function Ha() {
	Wi(), ei(), Gi();
}
function Ua(e, t) {
	if (!Number.isInteger(t)) throw new R("Parroquia no válida.", 400);
	let n = Qr(e, t);
	return {
		rol: n.role,
		parroquia_id: n.parish_id
	};
}
var Wa = { "auth.selectParish": (e, { db: t }) => Ua(t, e?.parroquia_id) }, Ga = {
	"auth.login": Va,
	"auth.logout": () => (Ha(), { success: !0 })
}, Ka = "prelatura-paquete-inicial", qa = "paquete-inicial.json";
function Ja(e) {
	return e.prepare("SELECT COUNT(*) FROM usuarios").pluck().get() === 0;
}
function Ya(e, t) {
	if (t.role !== "admin_general") throw new R("Solo el administrador general puede generar el paquete inicial.", 403);
	if (e.prepare("SELECT COUNT(*) FROM sync_cola").pluck().get() > 0) throw new R("Hay cambios sin subir. Sincronice con internet antes de generar el paquete inicial.", 409);
	let n = e.prepare("SELECT u.id, u.client_id, u.parroquia_id, u.username, u.rol, u.nombre, u.apellido_paterno, u.apellido_materno,\n				u.activo, u.principal, u.version, u.updated_at, c.verificador AS password_hash\n			 FROM usuarios u\n			 LEFT JOIN credenciales_locales c ON c.usuario_id = u.id\n			 WHERE u.id > 0\n			 ORDER BY u.id").all(), r = e.prepare("SELECT id, client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno, activo, version, updated_at FROM ministros ORDER BY id").all(), i = e.prepare("SELECT client_id, version, created_at, updated_at FROM sacramentos ORDER BY id").all();
	return {
		formato: Ka,
		version: 1,
		generado_en: (/* @__PURE__ */ new Date()).toISOString(),
		cursor: ht(e, L.cursor),
		parroquias: e.prepare("SELECT id, nombre, ubicacion, activa FROM parroquias ORDER BY id").all(),
		usuarios: n,
		usuario_parroquias: e.prepare("SELECT usuario_id, parroquia_id, rol, principal FROM usuario_parroquias WHERE usuario_id > 0 ORDER BY usuario_id, parroquia_id").all(),
		ministros: r,
		partidas: i.map((t) => ({
			..._r(e, t.client_id),
			version: t.version,
			created_at: t.created_at,
			updated_at: t.updated_at
		}))
	};
}
function Xa(e) {
	let t = e;
	if (!t || t.formato !== "prelatura-paquete-inicial") throw new R("El archivo no es un paquete inicial de esta aplicación.", 400);
	if (t.version !== 1) throw new R("El paquete inicial es de otra versión de la aplicación.", 400);
	if (!Array.isArray(t.parroquias) || !Array.isArray(t.usuarios) || !Array.isArray(t.ministros) || !Array.isArray(t.partidas)) throw new R("El paquete inicial está incompleto.", 400);
	return t;
}
function Za(e, t) {
	let n = Xa(t);
	if (!Ja(e)) throw new R("Esta PC ya tiene usuarios: el paquete inicial solo se carga en una PC nueva.", 409);
	return e.transaction(() => {
		hi(e, {
			parroquias: n.parroquias,
			ministros: n.ministros,
			usuarios: n.usuarios,
			usuario_parroquias: n.usuario_parroquias
		});
		for (let t of n.partidas) br(e, t);
		n.cursor && U(e, L.cursor, n.cursor);
	})(), {
		parroquias: n.parroquias.length,
		usuarios: n.usuarios.length,
		partidas: n.partidas.length
	};
}
function Qa(e) {
	try {
		return JSON.parse(f(e, "utf8"));
	} catch {
		throw new R("No se pudo leer el paquete inicial.", 400);
	}
}
function $a() {
	return n.isPackaged ? s.join(process.resourcesPath, "instalador", qa) : s.join(n.getAppPath(), "resources", "instalador", qa);
}
function eo() {
	if (process.env.PRELATURA_SIN_PAQUETE === "1") return;
	let e = process.env.PRELATURA_PAQUETE || $a(), t;
	try {
		t = W();
	} catch {
		return;
	}
	if (u(e) && Ja(t)) try {
		let n = Za(t, Qa(e));
		un(`Paquete inicial cargado: ${n.parroquias} parroquias, ${n.usuarios} usuarios y ${n.partidas} partidas.`);
	} catch (e) {
		dn("No se pudo cargar el paquete inicial del instalador:", e);
	}
}
function to() {
	return t.getFocusedWindow() ?? void 0;
}
var no = { "package.status": () => {
	try {
		return { necesita_paquete: Ja(W()) };
	} catch {
		return { necesita_paquete: !1 };
	}
} }, ro = { "package.export": async (e, { db: t, session: n }) => {
	let i = Ya(t, n), a = {
		title: "Guardar el paquete inicial",
		defaultPath: qa,
		filters: [{
			name: "Paquete inicial",
			extensions: ["json"]
		}]
	}, o = to(), s = o ? await r.showSaveDialog(o, a) : await r.showSaveDialog(a);
	return s.canceled || !s.filePath ? { cancelado: !0 } : (_(s.filePath, JSON.stringify(i), "utf8"), {
		cancelado: !1,
		parroquias: i.parroquias.length,
		usuarios: i.usuarios.length,
		partidas: i.partidas.length
	});
} }, io = "prelatura-respaldo", ao = "respaldo", oo = /^parroquia-\d+\.txt$/, so = "La contraseña no es la del respaldo, o el archivo está dañado.", co = "El archivo no es un respaldo de esta aplicación.", lo = 200;
function uo(e) {
	return e.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").pluck().all();
}
function fo(e) {
	return s.join(e, Te.logos_folder);
}
function po(e, t) {
	let n = {};
	for (let t of uo(e)) {
		let r = e.prepare(`SELECT * FROM "${t}"`).raw();
		n[t] = {
			columnas: r.columns().map((e) => e.name),
			filas: r.all()
		};
	}
	let r = {}, i = fo(t);
	if (u(i)) for (let e of p(i).filter((e) => oo.test(e))) r[e] = f(s.join(i, e), "utf8");
	return {
		version_base: e.pragma("user_version", { simple: !0 }),
		tablas: n,
		logos: r
	};
}
async function mo(e, t) {
	let n = await En(t, b(JSON.stringify(e)));
	return JSON.stringify({
		formato: io,
		version: 1,
		creado_en: (/* @__PURE__ */ new Date()).toISOString(),
		...n
	});
}
async function ho(e, t) {
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		throw new R(co, 400);
	}
	if (n?.formato !== "prelatura-respaldo" || !n.sal || !n.iv || !n.etiqueta || !n.datos) throw new R(co, 400);
	if (n.version !== 1) throw new R("El respaldo es de otra versión de la aplicación.", 400);
	let r = await Dn(t, n);
	if (!r) throw new R(so, 400);
	let i = JSON.parse(y(r).toString("utf8"));
	if (!Number.isInteger(i?.version_base) || i.version_base < 1 || typeof i.tablas != "object" || typeof i.logos != "object") throw new R(co, 400);
	return i;
}
function go(e, t) {
	let n = uo(e);
	for (let e of Object.keys(t.tablas)) if (!n.includes(e)) throw new R(co, 400);
	let r = e.transaction(() => {
		for (let t of n) e.prepare(`DELETE FROM "${t}"`).run();
		for (let [n, r] of Object.entries(t.tablas)) {
			let t = e.pragma(`table_info("${n}")`).map((e) => e.name);
			if (!r.columnas.every((e) => t.includes(e))) throw new R(co, 400);
			let i = r.columnas.map((e) => `"${e}"`).join(", "), a = r.columnas.map(() => "?").join(", "), o = e.prepare(`INSERT INTO "${n}" (${i}) VALUES (${a})`);
			for (let e of r.filas) o.run(e);
		}
		if (e.prepare("DELETE FROM sync_estado WHERE clave = ?").run(L.key_registered), e.pragma("foreign_key_check").length > 0) throw new R("El respaldo está incompleto: hay datos que apuntan a registros que no están.", 400);
	});
	e.pragma("foreign_keys = OFF");
	try {
		r();
	} finally {
		e.pragma("foreign_keys = ON");
	}
}
function _o(e, t, n) {
	if (n.version_base > On.length) throw new R("El respaldo es de una versión más nueva de la aplicación. Actualícela antes de restaurarlo.", 400);
	let r = Un(e, t, On.slice(0, n.version_base));
	try {
		go(r.db, n);
	} finally {
		r.db.close();
	}
	return Mn(e.temp_database, r.key).close(), r.key;
}
function vo(e, t) {
	let n = fo(e);
	d(n, { recursive: !0 });
	for (let e of p(n).filter((e) => oo.test(e))) h(s.join(n, e), { force: !0 });
	for (let [e, r] of Object.entries(t)) oo.test(e) && typeof r == "string" && _(s.join(n, e), r, "utf8");
}
async function yo(e) {
	let t = $n(), n = _o(t, Qn, e);
	Ha(), await Zi(), or(), ar(Wn(t, Qn, n), n), vo(t.directory, e.logos);
}
function bo(e) {
	return s.join(e, Te.backup_log);
}
function xo(e) {
	try {
		let t = JSON.parse(f(bo(e), "utf8"));
		return Array.isArray(t) ? t : [];
	} catch {
		return [];
	}
}
function So(e, t) {
	let n = [t, ...xo(e)].slice(0, lo);
	_(bo(e), JSON.stringify(n, null, 2), "utf8");
}
function Co(e, t) {
	let n = e.prepare("SELECT username, nombre, apellido_paterno, apellido_materno FROM usuarios WHERE id = ?").get(t.user_id);
	if (!n) return "Usuario desconocido";
	let r = V(n.nombre, n.apellido_paterno, n.apellido_materno);
	return r ? `${r} (${n.username})` : n.username;
}
function wo(e) {
	if (e.role !== "admin_parroquia") throw new R("Solo el administrador de una parroquia puede hacer o restaurar respaldos.", 403);
}
async function To(e, t) {
	let n = t.parish_id, i = {
		title: "Guardar el Excel",
		defaultPath: `partidas-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.xlsx`,
		filters: [{
			name: "Excel",
			extensions: ["xlsx"]
		}]
	}, a = to(), o = a ? await r.showSaveDialog(a, i) : await r.showSaveDialog(i);
	if (o.canceled || !o.filePath) return { cancelado: !0 };
	try {
		_(o.filePath, ma(Fa(e, n)));
	} catch {
		throw new R(`No se pudo guardar el Excel: puede que "${s.basename(o.filePath)}" esté abierto. Ciérrelo y vuelva a exportar.`, 409);
	}
	return So($n().directory, {
		fecha: (/* @__PURE__ */ new Date()).toISOString(),
		usuario: Co(e, t),
		accion: "exporto_excel",
		archivo: s.basename(o.filePath)
	}), {
		cancelado: !1,
		partidas: e.prepare("SELECT COUNT(*) FROM sacramentos WHERE parroquia_id = ?").pluck().get(n),
		archivo: s.basename(o.filePath)
	};
}
function Eo(e, t) {
	let n = typeof e == "string" ? e : "";
	if (t && n.length < 8) throw new R("La contraseña del respaldo debe tener al menos 8 caracteres.", 400);
	if (!n) throw new R("Escriba la contraseña del respaldo.", 400);
	return n;
}
function Do(e, t) {
	return e.tablas[t]?.filas.length ?? 0;
}
function Oo(e) {
	return {
		cancelado: !1,
		partidas: Do(e, "sacramentos"),
		pendientes: Do(e, "sync_cola")
	};
}
async function ko(e, t) {
	let n = Eo(e, !1), i = {
		title: "Elegir el respaldo",
		properties: ["openFile"],
		filters: [{
			name: "Respaldo",
			extensions: [ao]
		}]
	}, a = to(), o = a ? await r.showOpenDialog(a, i) : await r.showOpenDialog(i);
	if (o.canceled || o.filePaths.length === 0) return { cancelado: !0 };
	let c;
	try {
		c = f(o.filePaths[0], "utf8");
	} catch {
		throw new R("No se pudo leer el respaldo.", 400);
	}
	let l = await ho(c, n);
	return await yo(l), So($n().directory, {
		fecha: (/* @__PURE__ */ new Date()).toISOString(),
		usuario: t,
		accion: "restauro",
		archivo: s.basename(o.filePaths[0])
	}), Oo(l);
}
function Ao() {
	try {
		return Ja(W());
	} catch {
		return !1;
	}
}
var jo = {
	"backup.export": async (e, { db: t, session: n }) => {
		wo(n);
		let i = Eo(e?.password, !0), a = {
			title: "Guardar el respaldo",
			defaultPath: `respaldo-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.${ao}`,
			filters: [{
				name: "Respaldo",
				extensions: [ao]
			}]
		}, o = to(), c = o ? await r.showSaveDialog(o, a) : await r.showSaveDialog(a);
		if (c.canceled || !c.filePath) return { cancelado: !0 };
		let l = $n().directory, u = po(t, l);
		return _(c.filePath, await mo(u, i), "utf8"), So(l, {
			fecha: (/* @__PURE__ */ new Date()).toISOString(),
			usuario: Co(t, n),
			accion: "exporto",
			archivo: s.basename(c.filePath)
		}), {
			...Oo(u),
			archivo: s.basename(c.filePath)
		};
	},
	"backup.exportExcel": (e, { db: t, session: n }) => (wo(n), To(t, n)),
	"backup.restore": (e, { db: t, session: n }) => (wo(n), ko(e?.password, Co(t, n))),
	"backup.log": (e, { session: t }) => (wo(t), { registros: xo($n().directory) })
}, Mo = { "backup.restoreEmpty": (e) => {
	if (!Ao()) throw new R("Esta PC ya tiene usuarios: entre como administrador y restaure el respaldo desde Configuración.", 409);
	return ko(e?.password, "Sin sesión (PC nueva)");
} }, No = {
	bautismo: "Bautismo",
	confirmacion: "Confirmación",
	matrimonio: "Matrimonio"
}, Po = {
	exporto: "Exportó un respaldo",
	restauro: "Restauró un respaldo",
	exporto_excel: "Exportó el Excel"
}, Fo = "Usuario desconocido", Io = /^\d{4}-\d{2}-\d{2}$/, Lo = 12e4;
function Ro(e, t, n) {
	if (t.role === "admin_general") {
		if (!Number.isInteger(n)) throw new R("Elija una parroquia.", 400);
		return n;
	}
	let r = t.parish_id;
	if (r === null || t.role !== "admin_parroquia" || e.prepare("SELECT 1 FROM membresias WHERE usuario_id = ? AND parroquia_id = ? AND principal = 1").get(t.user_id, r) === void 0) throw new R("Solo el administrador principal de la parroquia ve las modificaciones.", 403);
	return r;
}
function zo(e) {
	let t = "0000", n = "9999";
	if (e.desde && Io.test(e.desde) && (t = (/* @__PURE__ */ new Date(`${e.desde}T00:00:00`)).toISOString()), e.hasta && Io.test(e.hasta)) {
		let t = /* @__PURE__ */ new Date(`${e.hasta}T00:00:00`);
		t.setDate(t.getDate() + 1), n = t.toISOString();
	}
	return {
		from: t,
		to: n
	};
}
function Bo(e) {
	return V(e.nombre, e.apellido_paterno, e.apellido_materno) || e.username || Fo;
}
function Vo(e) {
	let t = e?.match(/^Fila (\d+)/);
	return t ? Number(t[1]) : null;
}
function Ho(e, t, n, r) {
	let i = e.prepare("SELECT h.evento, h.motivo, h.fecha, h.usuario_id, s.id AS sacramento_id, s.tipo, s.libro, s.folio, s.numero,\n				u.nombre, u.apellido_paterno, u.apellido_materno, u.username\n			 FROM historial_partidas h\n			 JOIN sacramentos s ON s.id = h.sacramento_id\n			 LEFT JOIN usuarios u ON u.id = h.usuario_id\n			 WHERE s.parroquia_id = ? AND h.fecha >= ? AND h.fecha < ?\n			 ORDER BY h.fecha, h.id").all(t, n, r), a = [], o = null;
	function s() {
		if (!o) return;
		let e = o.rows.length > 0 ? `Filas ${Math.min(...o.rows)} a ${Math.max(...o.rows)} del Excel` : null;
		a.push({
			fecha: o.last.fecha,
			usuario: Bo(o.first),
			tipo: "partidas",
			accion: "Importó del sistema anterior",
			sobre: `${o.count} ${o.count === 1 ? "partida" : "partidas"}`,
			detalle: e,
			sacramento_id: null
		}), o = null;
	}
	for (let e of i) {
		if (e.evento === "importada") {
			o !== null && o.first.usuario_id === e.usuario_id && Date.parse(e.fecha) - Date.parse(o.last.fecha) <= Lo || (s(), o = {
				first: e,
				last: e,
				count: 0,
				rows: []
			});
			let t = o;
			t.last = e, t.count += 1;
			let n = Vo(e.motivo);
			n !== null && t.rows.push(n);
			continue;
		}
		s(), a.push({
			fecha: e.fecha,
			usuario: Bo(e),
			tipo: "partidas",
			accion: _a[e.evento] ?? e.evento,
			sobre: `${No[e.tipo]}: libro ${e.libro}, folio ${e.folio}, registro ${e.numero}`,
			detalle: e.motivo,
			sacramento_id: e.sacramento_id
		});
	}
	return s(), a;
}
function Uo(e) {
	if (e.entidad === "ministro") {
		let t = V(e.ministro_nombre, e.ministro_paterno, e.ministro_materno);
		return t ? [e.ministro_titulo, t].filter(Boolean).join(" ") : "(ministro que no está en esta PC)";
	}
	let t = V(e.cuenta_nombre, e.cuenta_paterno, e.cuenta_materno);
	return e.cuenta_username ? t ? `${t} (${e.cuenta_username})` : e.cuenta_username : "(cuenta que no está en esta PC)";
}
function Wo(e, t, n, r) {
	return e.prepare("SELECT h.entidad, h.evento, h.detalle, h.fecha,\n				u.nombre, u.apellido_paterno, u.apellido_materno, u.username,\n				m.titulo AS ministro_titulo, m.nombre AS ministro_nombre, m.apellido_paterno AS ministro_paterno, m.apellido_materno AS ministro_materno,\n				c.nombre AS cuenta_nombre, c.apellido_paterno AS cuenta_paterno, c.apellido_materno AS cuenta_materno, c.username AS cuenta_username\n			 FROM historial_ministros_cuentas h\n			 LEFT JOIN usuarios u ON u.client_id = h.usuario_client_id\n			 LEFT JOIN ministros m ON h.entidad = 'ministro' AND m.client_id = h.entidad_client_id\n			 LEFT JOIN usuarios c ON h.entidad = 'usuario' AND c.client_id = h.entidad_client_id\n			 WHERE h.parroquia_id = ? AND h.fecha >= ? AND h.fecha < ?").all(t, n, r).map((e) => ({
		fecha: e.fecha,
		usuario: Bo(e),
		tipo: e.entidad === "ministro" ? "ministros" : "cuentas",
		accion: ga[e.entidad][e.evento] ?? e.evento,
		sobre: Uo(e),
		detalle: e.detalle,
		sacramento_id: null
	}));
}
function Go(e, t) {
	return xo($n().directory).filter((n) => n.fecha >= e && n.fecha < t).map((e) => ({
		fecha: e.fecha,
		usuario: e.usuario,
		tipo: "pc",
		accion: Po[e.accion] ?? e.accion,
		sobre: e.archivo,
		detalle: "En esta PC",
		sacramento_id: null
	}));
}
function Ko(e, t, n) {
	let r = Ro(e, t, n?.parroquia_id), { from: i, to: a } = zo(n ?? {}), o = [
		...Ho(e, r, i, a),
		...Wo(e, r, i, a),
		...Go(i, a)
	], s = [...new Set(o.map((e) => e.usuario))].sort((e, t) => e.localeCompare(t, "es")), c = o.filter((e) => !n?.tipo || e.tipo === n.tipo).filter((e) => !n?.usuario || e.usuario === n.usuario).sort((e, t) => t.fecha.localeCompare(e.fecha)), l = ((Number.isInteger(n?.pagina) && n.pagina > 0 ? n.pagina : 1) - 1) * 20;
	return {
		resultados: c.slice(l, l + 20),
		total_paginas: Math.max(1, Math.ceil(c.length / 20)),
		usuarios: s
	};
}
var qo = { "modifications.list": (e, { db: t, session: n }) => Ko(t, n, e ?? {}) }, Jo = 50, Yo = 75, Xo = .75, Zo = [
	"dni",
	"nombres",
	"apellido_paterno",
	"apellido_materno",
	"fecha_nacimiento",
	"padre",
	"madre"
], Qo = {
	dni: 40,
	nombres: 25,
	apellido_paterno: 20,
	apellido_materno: 15,
	fecha_nacimiento: 20,
	padre: 10,
	madre: 10
}, $o = {
	dni: "DNI",
	nombres: "Nombres",
	apellido_paterno: "Apellido paterno",
	apellido_materno: "Apellido materno",
	fecha_nacimiento: "Fecha de nacimiento",
	padre: "Padre",
	madre: "Madre"
};
function Y(e) {
	return (e ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}
function es(e, t) {
	let n = [];
	for (let e = 0; e <= t.length; e++) n.push(e);
	for (let r = 1; r <= e.length; r++) {
		let i = [r];
		for (let a = 1; a <= t.length; a++) {
			let o = e[r - 1] === t[a - 1] ? 0 : 1;
			i[a] = Math.min(n[a] + 1, i[a - 1] + 1, n[a - 1] + o);
		}
		n = i;
	}
	return n[t.length];
}
function ts(e, t) {
	if (!e || !t) return 0;
	if (e === t) return 1;
	let n = e.split(" "), r = t.split(" "), i = n.length <= r.length ? n : r, a = n.length <= r.length ? r : n;
	if (i.every((e) => a.includes(e))) return .85;
	let o = Math.max(e.length, t.length);
	if (Math.abs(e.length - t.length) / o > .25) return 0;
	let s = 1 - es(e, t) / o;
	return s >= Xo ? s : 0;
}
function ns(e, t) {
	return !e || !t ? {
		comparable: !1,
		value: 0
	} : e === t ? {
		comparable: !0,
		value: 1
	} : {
		comparable: !(e.startsWith(t + "-") || t.startsWith(e + "-")),
		value: 0
	};
}
function rs(e, t, n) {
	let r = !!(e.dni && t.dni), i = r && e.dni === Y(t.dni), a = (r, i) => {
		let a = [Y(i), ...n.get(`${t.persona_id}:${r}`) ?? []];
		return Math.max(...a.map((t) => ts(e[r], t)));
	}, o = a("nombres", t.nombres), s = a("apellido_paterno", t.apellido_paterno);
	if (!i && (o === 0 || s === 0)) return null;
	let c = {
		dni: {
			comparable: r,
			value: +!!i
		},
		nombres: {
			comparable: !!e.nombres,
			value: o
		},
		apellido_paterno: {
			comparable: !!e.apellido_paterno,
			value: s
		},
		apellido_materno: {
			comparable: !!(e.apellido_materno && t.apellido_materno),
			value: a("apellido_materno", t.apellido_materno)
		},
		fecha_nacimiento: ns(e.fecha_nacimiento, Y(t.fecha_nacimiento)),
		padre: {
			comparable: !!(e.padre && t.padre),
			value: ts(e.padre, Y(t.padre))
		},
		madre: {
			comparable: !!(e.madre && t.madre),
			value: ts(e.madre, Y(t.madre))
		}
	}, l = 0, u = 0, d = [];
	for (let e of Zo) {
		let t = c[e];
		t.comparable && (u += Qo[e], l += Qo[e] * t.value, t.value >= Xo && d.push($o[e]));
	}
	let f = Math.round(l / u * 100), p = o >= Xo && s >= Xo, m = r && !i, h = !1;
	for (let e of [
		"fecha_nacimiento",
		"padre",
		"madre"
	]) c[e].comparable && c[e].value >= Xo && (h = !0);
	return i && (o > 0 || s > 0) || p && h && !m ? {
		nivel: "alta",
		porcentaje: f,
		coincide: d
	} : i || f >= Yo ? {
		nivel: "posible",
		porcentaje: f,
		coincide: d
	} : null;
}
function is(e) {
	return {
		dni: Y(e.dni),
		nombres: Y(e.nombres),
		apellido_paterno: Y(e.apellido_paterno),
		apellido_materno: Y(e.apellido_materno),
		fecha_nacimiento: Y(e.fecha_nacimiento),
		padre: Y(e.padre),
		madre: Y(e.madre)
	};
}
function as(e, t) {
	let n = Number(t.nivel === "alta") - Number(e.nivel === "alta");
	return n === 0 ? t.porcentaje - e.porcentaje : n;
}
function os(e, t, n, r) {
	if (!bt(t)) throw new R("Tipo de sacramento inválido.", 400);
	let i = r.map((e) => ({
		para: e.para ?? "",
		values: is(e)
	})).filter((e) => e.values.dni || e.values.nombres && e.values.apellido_paterno);
	if (i.length === 0) return {
		matches: [],
		total: 0
	};
	let a = Number.isInteger(n) ? n : 0, o = e.prepare(`SELECT s.id, sub.persona_id, s.libro, s.folio, s.numero, ${Vr("par")} AS parroquia_nombre,
				pe.dni, pe.nombres, pe.apellido_paterno, pe.apellido_materno, pe.fecha_nacimiento, pe.padre, pe.madre
			 FROM (${Ct(t)}) sub
			 JOIN sacramentos s ON s.id = sub.sacramento_id
			 JOIN personas pe ON pe.id = sub.persona_id
			 JOIN parroquias par ON par.id = s.parroquia_id
			 WHERE s.estado = 'vigente' AND s.id <> ?`).all(a), s = /* @__PURE__ */ new Map(), c = e.prepare("SELECT persona_id, campo_cambio, valor_nuevo FROM cambios_persona\n			 WHERE campo_cambio IN ('nombres', 'apellido_paterno', 'apellido_materno') AND valor_nuevo IS NOT NULL\n			   AND estado = 'aprobado'").all();
	for (let e of c) {
		let t = `${e.persona_id}:${e.campo_cambio}`, n = s.get(t) ?? [];
		n.push(Y(e.valor_nuevo)), s.set(t, n);
	}
	let l = 0, u = [];
	for (let e of i) {
		let t = [];
		for (let n of o) {
			let r = rs(e.values, n, s);
			r && t.push({
				sacramento_id: n.id,
				para: e.para,
				nivel: r.nivel,
				porcentaje: r.porcentaje,
				coincide: r.coincide,
				nombre_completo: V(n.nombres, n.apellido_paterno, n.apellido_materno),
				parroquia_nombre: n.parroquia_nombre,
				libro: n.libro,
				folio: n.folio,
				numero: n.numero
			});
		}
		l += t.length, t.sort(as), u.push(...t.slice(0, Jo));
	}
	return u.sort(as), {
		matches: u,
		total: l
	};
}
var ss = { "sacraments.findDuplicates": (e, { db: t }) => os(t, e.tipo, e.excluir_sacramento_id, e.personas) }, cs = /^[$_\u0080-\uFFFFa-zA-Z][$_\u0080-\uFFFF\w]*$/;
function ls(e) {
	let t = {}, n = {}, r = e(), i = e.toString(), a = i.slice(i.indexOf("[") + 1, i.lastIndexOf("]")).split(",").map((e) => e.trim());
	for (let e of a) if (!cs.test(e)) throw Error(`Invalid dependency name: ${e}`);
	let o = 0;
	for (; o < r.length;) {
		let e = a[o], i = r[o];
		typeof i == "function" ? t[e] = us(i, e) : n[e] = i, o++;
	}
	return {
		functions: t,
		variables: n
	};
}
function us(e, t) {
	let n = e.toString();
	if (e.prototype) {
		if (n.indexOf("[native code]") >= 0) {
			let e = n.indexOf(" ", 8) + 1, t = n.indexOf("(", e);
			return n.slice(e, t);
		}
		{
			let r = n;
			for (let n in e.prototype) r += ";" + t + ".prototype." + n + "=" + e.prototype[n].toString();
			return r;
		}
	}
	return n;
}
//#endregion
//#region node_modules/worker-f/lib/createWorker.js
function ds(e, t, n, r, i, a) {
	let o = !1, s, c = () => {
		s.stop();
	}, l = (e, t) => {
		try {
			s.ingest(e, t);
		} catch (e) {
			throw c(), e;
		}
	};
	return {
		start: (c, u) => {
			if (o) throw Error("Was started");
			o = !0;
			let d = i(), f = d && d._, p = f || ps(t, c);
			f || a({ _: p });
			let [m, h] = p;
			s = e(m, () => {
				let e = i();
				if (e) return e.other;
			}, (e) => {
				a(Object.assign(Object.assign({}, i()), { other: e }));
			}, n, r), h && l(h, u);
		},
		stop: c,
		ingest: l
	};
}
var fs = ")(postMessage)}";
function ps(e, t) {
	let [n, r] = ms(t);
	return [n + ";var onMessage = function(data) {for (var key in data) {self[key] = data[key]}onMessage = (" + e.toString() + fs, r];
}
function ms(e) {
	let t = {}, n = {};
	for (let r of e) {
		let { functions: e, variables: i } = ls(r);
		t = Object.assign(Object.assign({}, t), e), n = Object.assign(Object.assign({}, n), i);
	}
	return [Object.keys(t).map((e) => e + "=" + t[e]).join(";"), n];
}
//#endregion
//#region node_modules/worker-f/lib/createWorkerFunctionOrStream.js
function hs(e, t, n, r, i, a) {
	let o = !1, s = !1, c = [], l = () => [], u = () => [], d, f, p = (e) => gs[e], m = (e, t) => {
		gs[e] = t;
	}, h = () => {
		if (!o) throw Error("Not started");
	}, g = () => {
		if (o) throw Error("Was started");
	}, _ = () => {
		if (s) throw Error("Was stopped");
	}, v = () => {
		if (d) throw Error("Has alias");
	}, y = (e) => {
		if (typeof e != "function") throw TypeError("Argument must be a function");
	}, b;
	if (typeof t == "string") {
		if (d = t, f = p(d), !f || !f.$) throw Error("Not found");
		b = f.$[0], c = f.$[1], l = f.$[2], u = f.$[3], f.$[4];
	} else b = t;
	y(b);
	let x, ee = (e) => {
		_(), g(), y(e), c.push(e);
	}, S = () => {
		_(), g(), ee(() => [
			b,
			u,
			r
		]), o = !0, x.start(c, void 0);
	}, C = () => {
		s = !0, x.stop();
	}, w = (e) => {
		x.ingest([Date.now(), e], l(...e));
	}, T, E = Object.assign({
		inputLatency: T,
		outputLatency: T,
		addDependencies(e) {
			v(), ee(e);
		},
		inputTransferList: (e) => {
			_(), g(), v(), y(e), l = e;
		},
		outputTransferList: (e) => {
			_(), g(), v(), y(e), u = e;
		},
		alias(e) {
			_(), g(), v(), d = e, m(d, { $: [
				b,
				c,
				l,
				u
			] });
		},
		start: S,
		stop: C
	}, n(S, C, o, s, w, h, g, _));
	return x = ds(e, (e) => {
		let t = -1, n = -1, i = r(b, (r) => {
			e([
				t,
				n,
				Date.now(),
				r
			], u(r));
		});
		return ([e, r]) => (t = e, n = Date.now(), i(r));
	}, (e) => {
		s || i(e);
	}, ([e, t, n, r]) => {
		s || (e !== -1 && (E.inputLatency = t - e), E.outputLatency = Date.now() - n, a(r));
	}, () => {
		if (d) {
			let e = p(d);
			if (e) return e.other;
		}
	}, (e) => {
		d && m(d, Object.assign(Object.assign({}, p(d)), { other: e }));
	}), E;
}
var gs = {};
//#endregion
//#region node_modules/worker-f/lib/createWorkerFunction.js
function _s(e, t) {
	let n, r;
	return hs(e, t, (e, t, i, a, o, s, c, l) => ({
		call(...e) {
			if (l(), s(), n || r) throw Error("Previous call not finished");
			return new Promise((t, i) => {
				n = t, r = i, o(e);
			});
		},
		callOnce(...n) {
			return e(), this.call(...n).finally(t);
		}
	}), (e, t) => {
		let n = (e) => typeof e == "object" && !!e && typeof e.then == "function";
		return (r) => {
			let i = e(...r);
			n(i) ? i.then(t) : t(i);
		};
	}, (e) => {
		if (r) r(e), n = void 0, r = void 0;
		else throw Error("`reject` callback not found");
	}, (e) => {
		if (n) n(e), n = void 0, r = void 0;
		else throw Error("`resolve` callback not found");
	});
}
//#endregion
//#region node_modules/worker-f/lib/environment/createWorkerInNode.js
function vs(e, t, n, r, i) {
	let a = !1, o = !1, s = t();
	s || (s = ys(e), n(s));
	let c = new O(s, { eval: !0 }).on("error", (e) => {
		o = !0, r(e);
	}).on("message", (e) => {
		i(e);
	}).on("exit", (e) => {
		e && !o && !a && r(/* @__PURE__ */ Error("Exited with code " + e));
	});
	return {
		stop: () => {
			a = !0, O.prototype.terminate.call(c);
		},
		ingest: c.postMessage.bind(c)
	};
}
function ys(e) {
	return e + ";" + bs;
}
var bs = "var workerThreads = require(\"worker_threads\");workerThreads.parentPort.on(\"message\", function(data) {onMessage(data)});var postMessage = function(data, transferList) {workerThreads.parentPort.postMessage(data, transferList)};self = global";
//#endregion
//#region node_modules/worker-f/lib/export/node/createWorkerFunctionInNode.js
function xs(e) {
	return _s(vs, e);
}
//#endregion
//#region node_modules/read-excel-file/modules/saxen/parser.js
function Ss(e) {
	"@babel/helpers - typeof";
	return Ss = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Ss(e);
}
function Cs(e) {
	var t = String.fromCharCode, n = Object.prototype.hasOwnProperty, r = /&#(\d+);|&#x([0-9a-f]+);|&(\w+);/gi, i = {
		amp: "&",
		apos: "'",
		gt: ">",
		lt: "<",
		quot: "\""
	};
	Object.keys(i).forEach(function(e) {
		i[e.toUpperCase()] = i[e];
	});
	function a(e, r, a, o) {
		return o ? n.call(i, o) ? i[o] : "&" + o + ";" : t(r || parseInt(a, 16));
	}
	function o(e) {
		return e.length > 3 && e.indexOf("&") !== -1 ? e.replace(r, a) : e;
	}
	var s = "non-whitespace outside of root node";
	function c(e) {
		return Error(e);
	}
	function l(e) {
		return "missing namespace for prefix <" + e + ">";
	}
	function u(e) {
		return {
			get: e,
			enumerable: !0
		};
	}
	function d(e) {
		var t = {}, n;
		for (n in e) t[n] = e[n];
		return t;
	}
	var f = Symbol("nameCache");
	function p(e) {
		return e + "$uri";
	}
	function m(e) {
		var t = {}, n, r;
		for (n in e) r = e[n], t[r] = r, t[p(r)] = n;
		return t;
	}
	function h() {
		return {
			line: 0,
			column: 0
		};
	}
	function g(e) {
		throw e;
	}
	function _(e) {
		if (!this) return new _(e);
		var t = e && e.proxy, n, r, i, a, v = g, y, b, x, ee, S = h, C = !1, w = !1, T = "", E = !1, D = !1, O = null, k = !1, te, A, ne, re;
		function j(e) {
			e instanceof Error || (e = c(e)), O = e, v(e, S);
		}
		function M(e) {
			y && (e instanceof Error || (e = c(e)), y(e, S));
		}
		this.on = function(e, t) {
			if (typeof t != "function") throw c("required args <name, cb>");
			switch (e) {
				case "openTag":
					r = t;
					break;
				case "text":
					n = t;
					break;
				case "closeTag":
					i = t;
					break;
				case "error":
					v = t;
					break;
				case "warn":
					y = t;
					break;
				case "cdata":
					a = t;
					break;
				case "attention":
					ee = t;
					break;
				case "question":
					x = t;
					break;
				case "comment":
					b = t;
					break;
				default: throw c("unsupported event: " + e);
			}
			return this;
		}, this.ns = function(e) {
			if (e === void 0 && (e = {}), Ss(e) !== "object") throw c("required args <nsMap={}>");
			var t = {}, n;
			for (n in e) t[n] = e[n];
			return D = !0, re = t, this;
		};
		function ie() {
			te = D ? [] : null, A = D ? m(re) : null, ne = [], S = h, k = !1, O = null, w = !1, T = "";
		}
		this.parse = function(e) {
			if (typeof e != "string") throw c("required args <xml=string>");
			if (C) throw c("parse during stream; call end() first");
			return ie(), N(e), S = h, k = !1, O;
		}, this.write = function(e) {
			if (typeof e != "string") throw c("required args <xml=string>");
			return C ||= (ie(), !0), O || (T = N(T + e, !0) || ""), this;
		}, this.end = function() {
			return C || ie(), C = !1, O || N(T), T = "", S = h, k = !1, O;
		}, this.stop = function() {
			k = !0;
		};
		function N(e) {
			var c = arguments.length > 1 && arguments[1] !== void 0 && arguments[1], m = null, h = null, g, _ = 0, v = !1, y = !1, C = 0, T = 0, O, ie, N, P, F, ae, I, oe, se, ce = "", le = 0, ue;
			function de(e, t) {
				var n = e.indexOf(":");
				if (n === -1) return e;
				var r = A[e.substring(0, n)];
				return r ? t === r ? e.substr(n + 1) : r + e.substr(n) : (M(l(e.substring(0, n))), null);
			}
			function fe() {
				if (ue !== null) return ue;
				var e, t, n = D && A.xmlns, r = D && E ? [] : null, i = le, a = ce, s = a.length, c, l, u, f, m, h = {}, g = /* @__PURE__ */ new Set(), v, y, b;
				parseAttr: for (; i < s; i++) if (v = !1, y = a.charCodeAt(i), !(y === 32 || y < 14 && y > 8)) {
					for ((y < 65 || y > 122 || y > 90 && y < 97) && y !== 95 && y !== 58 && (M("illegal first char attribute name"), v = !0), b = i + 1; b < s; b++) if (y = a.charCodeAt(b), !(y > 96 && y < 123 || y > 64 && y < 91 || y > 47 && y < 59 || y === 46 || y === 45 || y === 95)) {
						if (y === 32 || y < 14 && y > 8) {
							M("missing attribute value"), i = b;
							continue parseAttr;
						}
						if (y === 61) break;
						M("illegal attribute name char"), v = !0;
					}
					if (m = a.substring(i, b), m === "xmlns:xmlns" && (M("illegal declaration of xmlns"), v = !0), y = a.charCodeAt(b + 1), y === 34) b = a.indexOf("\"", i = b + 2), b === -1 && (b = a.indexOf("'", i), b !== -1 && (M("attribute value quote missmatch"), v = !0));
					else if (y === 39) b = a.indexOf("'", i = b + 2), b === -1 && (b = a.indexOf("\"", i), b !== -1 && (M("attribute value quote missmatch"), v = !0));
					else for (M("missing attribute value quotes"), v = !0, b += 1; b < s && (y = a.charCodeAt(b + 1), !(y === 32 || y < 14 && y > 8)); b++);
					for (b === -1 && (M("missing closing quotes"), b = s, v = !0), v || (u = a.substring(i, b)), i = b; b + 1 < s && (y = a.charCodeAt(b + 1), !(y === 32 || y < 14 && y > 8)); b++) i === b && (M("illegal character after attribute end"), v = !0);
					if (i = b + 1, v) continue parseAttr;
					if (g.has(m)) {
						M("attribute <" + m + "> already defined");
						continue;
					}
					if (g.add(m), !D) {
						h[m] = u;
						continue;
					}
					if (E) {
						if (l = m === "xmlns" ? "xmlns" : m.charCodeAt(0) === 120 && m.substr(0, 6) === "xmlns:" ? m.substr(6) : null, l !== null) {
							if (e = o(u), t = p(l), f = re[e], !f) {
								if (l === "xmlns" || t in A && A[t] !== e) do
									f = "ns" + _++;
								while (A[f] !== void 0);
								else f = l;
								re[e] = f;
							}
							A[l] !== f && (c ||= (A = d(A), !0), A[l] = f, l === "xmlns" && (A[p(f)] = e, n = f), A[t] = e), h[m] = u;
							continue;
						}
						r.push(m, u);
						continue;
					}
					m = de(m, n), m !== null && (h[m] = u);
				}
				if (E) for (i = 0, s = r.length; i < s; i++) m = de(r[i++], n), u = r[i], m !== null && (h[m] = u);
				return ue = h;
			}
			function pe() {
				for (var t = /(\r\n|\r|\n)/g, n = 0, r = 0, i = 0, a = T, o, s; C >= i && (o = t.exec(e), !(!o || (a = o[0].length + o.index, a > C)));) n += 1, i = a;
				return C == -1 ? (r = a, s = e.substring(T)) : T === 0 ? s = e.substring(T, C) : (r = C - i, s = T == -1 ? e.substring(C) : e.substring(C, T + 1)), {
					data: s,
					line: n,
					column: r
				};
			}
			for (S = pe, t && (se = Object.create({}, {
				name: u(function() {
					return I;
				}),
				originalName: u(function() {
					return oe;
				}),
				attrs: u(fe),
				ns: u(function() {
					return A;
				})
			})); T !== -1;) {
				if (C = e.charCodeAt(T) === 60 ? T : e.indexOf("<", T), C === -1) {
					if (c) return e.substring(T);
					if (ne.length) return j("unexpected end of file");
					if (!w) return j("missing start tag");
					T < e.length && e.substring(T).trim() && M(s);
					return;
				}
				if (w ||= !0, T !== C) {
					if (ne.length) {
						if (n && (n(e.substring(T, C), o, S), k)) return;
					} else if (e.substring(T, C).trim() && (M(s), k)) return;
				}
				if (P = e.charCodeAt(C + 1), P === 33) {
					if (N = e.charCodeAt(C + 2), N === 91 && e.substr(C + 3, 6) === "CDATA[") {
						if (T = e.indexOf("]]>", C), T === -1) return c ? e.substring(C) : j("unclosed cdata");
						if (a && (a(e.substring(C + 9, T), S), k)) return;
						T += 3;
						continue;
					}
					if (N === 45 && e.charCodeAt(C + 3) === 45) {
						if (T = e.indexOf("-->", C), T === -1) return c ? e.substring(C) : j("unclosed comment");
						if (b && (b(e.substring(C + 4, T), o, S), k)) return;
						T += 3;
						continue;
					}
				}
				if (P === 63) {
					if (T = e.indexOf("?>", C), T === -1) return c ? e.substring(C) : j("unclosed question");
					if (x && (x(e.substring(C, T + 2), S), k)) return;
					T += 2;
					continue;
				}
				for (O = C + 1;; O++) {
					if (F = e.charCodeAt(O), isNaN(F)) return c ? e.substring(C) : (T = -1, j("unclosed tag"));
					if (F === 34) N = e.indexOf("\"", O + 1), O = N === -1 ? O : N;
					else if (F === 39) N = e.indexOf("'", O + 1), O = N === -1 ? O : N;
					else if (F === 62) {
						T = O;
						break;
					}
				}
				if (P === 33) {
					if (ee && (ee(e.substring(C, T + 1), o, S), k)) return;
					T += 1;
					continue;
				}
				if (ue = {}, P === 47) {
					if (v = !1, y = !0, !ne.length) return j("missing open tag");
					if (O = I = ne.pop(), N = C + 2 + O.length, e.substring(C + 2, N) !== O) return j("closing tag mismatch");
					for (; N < T; N++) if (P = e.charCodeAt(N), !(P === 32 || P > 8 && P < 14)) return j("close tag");
				} else {
					if (e.charCodeAt(T - 1) === 47 ? (O = I = e.substring(C + 1, T - 1), v = !0, y = !0) : (O = I = e.substring(C + 1, T), v = !0, y = !1), !(P > 96 && P < 123 || P > 64 && P < 91 || P === 95 || P === 58)) return j("illegal first char nodeName");
					for (N = 1, ie = O.length; N < ie; N++) if (P = O.charCodeAt(N), !(P > 96 && P < 123 || P > 64 && P < 91 || P > 47 && P < 59 || P === 45 || P === 95 || P == 46)) {
						if (P === 32 || P < 14 && P > 8) {
							I = O.substring(0, N), ue = null;
							break;
						}
						return j("invalid nodeName");
					}
					y || ne.push(I);
				}
				if (D) {
					g = A, v && (y || te.push(g), ue === null && (E = O.indexOf("xmlns", N) !== -1) && (le = N, ce = O, fe(), E = !1)), oe = I, h !== A && (m = A[f], m === void 0 && (m = A[f] = {}), h = A);
					var me = m[I];
					if (me !== void 0) I = me;
					else {
						if (P = I.indexOf(":"), P !== -1) {
							if (ae = A[I.substring(0, P)], !ae) return j("missing namespace on <" + oe + ">");
							I = I.substr(P + 1);
						} else ae = A.xmlns;
						ae && (I = ae + ":" + I), m[oe] = I;
					}
				}
				if (v && (le = N, ce = O, r && (t ? r(se, o, y, S) : r(I, fe, o, y, S), k))) return;
				if (y) {
					if (i && (i(t ? se : I, o, v, S), k)) return;
					D && (A = v ? g : te.pop());
				}
				T += 1;
			}
		}
	}
	return new _(e);
}
//#endregion
//#region node_modules/read-excel-file/modules/xml/parseXmlStream.saxen.js
function ws(e, t, n, r) {
	var i = !1, a = function() {
		if (i) throw Error("Errored");
	}, o, s = new Cs();
	return {
		promise: new Promise(function(a, c) {
			o = a, s.on("error", function(e) {
				throw i = !0, e;
			}), s.on("text", function(t, n) {
				r && r(n(t), e);
			}), s.on("openTag", function(n, r, i, a, o) {
				if (t) {
					var s = r();
					for (var c in s) s[Ts(c, !0)] = i(s[c]);
					t(Ts(n), s, e);
				}
			}), s.on("closeTag", function(t) {
				n && n(Ts(t), e);
			});
		}),
		write: function(e) {
			a(), s.write(e);
		},
		end: function() {
			a(), s.end(), o();
		}
	};
}
function Ts(e, t) {
	for (var n = 0; n < e.length;) {
		if (e[n] === ":" && !(t && n === 5 && e.slice(0, 5) === "xmlns")) return e.slice(n + 1);
		n++;
	}
	return e;
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/InvalidSpreadsheetError.js
function Es(e) {
	"@babel/helpers - typeof";
	return Es = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Es(e);
}
function Ds(e, t) {
	for (var n = 0; n < t.length; n++) {
		var r = t[n];
		r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, ks(r.key), r);
	}
}
function Os(e, t, n) {
	return t && Ds(e.prototype, t), n && Ds(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function ks(e) {
	var t = As(e, "string");
	return Es(t) === "symbol" ? t : String(t);
}
function As(e, t) {
	if (Es(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (Es(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function js(e, t) {
	if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
}
function Ms(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Super expression must either be null or a function");
	e.prototype = Object.create(t && t.prototype, { constructor: {
		value: e,
		writable: !0,
		configurable: !0
	} }), Object.defineProperty(e, "prototype", { writable: !1 }), t && Bs(e, t);
}
function Ns(e) {
	var t = Rs();
	return function() {
		var n = Vs(e), r;
		if (t) {
			var i = Vs(this).constructor;
			r = Reflect.construct(n, arguments, i);
		} else r = n.apply(this, arguments);
		return Ps(this, r);
	};
}
function Ps(e, t) {
	if (t && (Es(t) === "object" || typeof t == "function")) return t;
	if (t !== void 0) throw TypeError("Derived constructors may only return object or undefined");
	return Fs(e);
}
function Fs(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function Is(e) {
	var t = typeof Map == "function" ? /* @__PURE__ */ new Map() : void 0;
	return Is = function(e) {
		if (e === null || !zs(e)) return e;
		if (typeof e != "function") throw TypeError("Super expression must either be null or a function");
		if (t !== void 0) {
			if (t.has(e)) return t.get(e);
			t.set(e, n);
		}
		function n() {
			return Ls(e, arguments, Vs(this).constructor);
		}
		return n.prototype = Object.create(e.prototype, { constructor: {
			value: n,
			enumerable: !1,
			writable: !0,
			configurable: !0
		} }), Bs(n, e);
	}, Is(e);
}
function Ls(e, t, n) {
	return Ls = Rs() ? Reflect.construct.bind() : function(e, t, n) {
		var r = [null];
		r.push.apply(r, t);
		var i = new (Function.bind.apply(e, r))();
		return n && Bs(i, n.prototype), i;
	}, Ls.apply(null, arguments);
}
function Rs() {
	if (typeof Reflect > "u" || !Reflect.construct || Reflect.construct.sham) return !1;
	if (typeof Proxy == "function") return !0;
	try {
		return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
	} catch {
		return !1;
	}
}
function zs(e) {
	return Function.toString.call(e).indexOf("[native code]") !== -1;
}
function Bs(e, t) {
	return Bs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
		return e.__proto__ = t, e;
	}, Bs(e, t);
}
function Vs(e) {
	return Vs = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
		return e.__proto__ || Object.getPrototypeOf(e);
	}, Vs(e);
}
var Hs = /*#__PURE__*/ function(e) {
	Ms(n, e);
	var t = Ns(n);
	function n(e) {
		var r;
		return js(this, n), r = t.call(this, e), r.name = "InvalidSpreadsheetError", r;
	}
	return Os(n);
}(/*#__PURE__*/ Is(Error));
//#endregion
//#region node_modules/read-excel-file/modules/xml/parseXml.js
function Us(e, t, n, r, i, a) {
	var o = ws(t, n, r, i);
	return a ? s(o, e, a) : (o.write(e), o.end()), o.promise.then(function(e) {
		return e;
	}, function(e) {
		var t = new Hs(e.message);
		throw t.stack = e.stack, t.cause = e, t;
	});
	function s(e, t, n, r) {
		var i = 65536, a = 0, o = i, s = function() {
			a++;
			var r = Date.now();
			if (t.length > o) {
				e.write(t.slice(0, o)), n && n(!1), t = t.slice(o);
				var i = Date.now() - r;
				return i < 3.5 ? o *= 2 : i > 7 && (o /= 2), !0;
			}
			return e.write(t), e.end(), n && n(!0), !1;
		};
		(function e() {
			s() && (r ? typeof setImmediate < "u" ? setImmediate(e) : setTimeout(e, 0) : e());
		})();
	}
}
//#endregion
//#region node_modules/unzipper-esm/lib/ZipFileError.js
var Ws = class extends Error {
	constructor(e, t) {
		super(t || e), this.code = e;
	}
};
function Gs(e) {
	let t = new Ws(e.code, e.message);
	return e.stack && (t.stack = e.stack), Error.captureStackTrace(t, Gs), t.cause = e, t;
}
//#endregion
//#region node_modules/unzipper-esm/lib/PullStream.js
var Ks = "function", qs = function() {
	this.buffer = Buffer.from("");
	let e = this;
	e.on("finish", function() {
		e.finished = !0, e.emit("chunk", !1);
	});
}, Js = function(e, t, n) {
	this.buffer = Buffer.concat([this.buffer, e]), this.cb = n, this.emit("chunk");
}, Ys = function(e, t) {
	let n = new A(), r, i = this;
	function a() {
		if (typeof i.cb === Ks) {
			let e = i.cb;
			return i.cb = void 0, e();
		}
	}
	function o() {
		let s;
		if (i.buffer && i.buffer.length) {
			if (typeof e == "number") s = i.buffer.slice(0, e), i.buffer = i.buffer.slice(e), e -= s.length, r ||= !e;
			else {
				let n = i.buffer.indexOf(e);
				if (n !== -1) i.match = n, t && (n += e.length), s = i.buffer.slice(0, n), i.buffer = i.buffer.slice(n), r = !0;
				else {
					let t = i.buffer.length - e.length;
					t <= 0 ? a() : (s = i.buffer.slice(0, t), i.buffer = i.buffer.slice(t));
				}
			}
			s && n.write(s, function() {
				(i.buffer.length === 0 || e.length && i.buffer.length <= e.length) && a();
			});
		}
		if (r) i.removeListener("chunk", o), n.end();
		else if (i.finished) {
			i.removeListener("chunk", o), i.emit("error", new Ws("FILE_ENDED"));
			return;
		}
	}
	return i.on("chunk", o), o(), n;
}, Xs = function(e, t) {
	if (e === 0) return Promise.resolve("");
	if (!isNaN(e) && this.buffer.length > e) {
		let t = this.buffer.slice(0, e);
		return this.buffer = this.buffer.slice(e), Promise.resolve(t);
	}
	let n = Buffer.from(""), r = this, i = new ne({ transform: a });
	function a(e, t, r) {
		n = Buffer.concat([n, e]), r();
	}
	let o, s;
	return new Promise(function(a, c) {
		if (o = c, s = function(e) {
			r.__emittedError = e, c(e);
		}, r.finished) return c(new Ws("FILE_ENDED"));
		r.once("error", s), r.stream(e, t).on("error", c).pipe(i).on("finish", function() {
			a(n);
		}).on("error", c);
	}).finally(function() {
		r.removeListener("error", o), r.removeListener("error", s);
	});
}, Zs = class extends te {
	constructor() {
		super({
			decodeStrings: !1,
			objectMode: !0
		}), qs.call(this);
	}
	_write(e, t, n) {
		return Js.call(this, e, t, n);
	}
	stream(e, t) {
		return Ys.call(this, e, t);
	}
	pull(e, t) {
		return Xs.call(this, e, t);
	}
	_read() {}
}, Qs = class extends ne {
	_transform(e, t, n) {
		n();
	}
};
//#endregion
//#region node_modules/unzipper-esm/lib/BufferStream.js
function $s(e) {
	return new Promise(function(t, n) {
		let r = [], i = new ne({ transform: a }).on("finish", function() {
			t(Buffer.concat(r));
		}).on("error", n);
		function a(e, t, n) {
			r.push(e), n();
		}
		e.on("error", n).pipe(i);
	});
}
//#endregion
//#region node_modules/unzipper-esm/lib/parseBuffer.js
function ec(e, t, n) {
	let r;
	switch (n) {
		case 1:
			r = e.readUInt8(t);
			break;
		case 2:
			r = e.readUInt16LE(t);
			break;
		case 4:
			r = e.readUInt32LE(t);
			break;
		case 8:
			r = Number(e.readBigUInt64LE(t));
			break;
		default: throw Error("Unsupported UInt LE size!");
	}
	return r;
}
function tc(e, t) {
	let n = {}, r = 0;
	for (let [i, a] of t) n[i] = e.length >= r + a ? ec(e, r, a) : null, r += a;
	return n;
}
//#endregion
//#region node_modules/unzipper-esm/lib/parseExtraField.js
function nc(e, t) {
	let n;
	for (; !n && e && e.length;) {
		let r = tc(e, [["signature", 2], ["partSize", 2]]);
		if (r.signature === 1) {
			let r = [];
			t.uncompressedSize === 4294967295 && r.push(["uncompressedSize", 8]), t.compressedSize === 4294967295 && r.push(["compressedSize", 8]), t.offsetToLocalFileHeader === 4294967295 && r.push(["offsetToLocalFileHeader", 8]), n = tc(e.slice(4), r);
		} else e = e.slice(r.partSize + 4);
	}
	return n ||= {}, t.compressedSize === 4294967295 && (t.compressedSize = n.compressedSize), t.uncompressedSize === 4294967295 && (t.uncompressedSize = n.uncompressedSize), t.offsetToLocalFileHeader === 4294967295 && (t.offsetToLocalFileHeader = n.offsetToLocalFileHeader), n;
}
//#endregion
//#region node_modules/unzipper-esm/lib/parseDateTime.js
function rc(e, t) {
	let n = e & 31, r = e >> 5 & 15, i = (e >> 9 & 127) + 1980, a = t ? (t & 31) * 2 : 0, o = t ? t >> 5 & 63 : 0, s = t ? t >> 11 : 0;
	return new Date(Date.UTC(i, r - 1, n, s, o, a));
}
//#endregion
//#region node_modules/unzipper-esm/lib/parse.js
var ic = Buffer.alloc(4);
ic.writeUInt32LE(101010256, 0);
function ac(e) {
	return new mc(e);
}
var oc = function(e) {
	this._opts = e;
	let t = this;
	t.on("finish", function() {
		t.emit("end"), t.emit("close");
	}), t._readRecord().catch(function(e) {
		(!t.__emittedError || t.__emittedError !== e) && t.emit("error", e);
	});
}, sc = function() {
	let e = this;
	return e.pull(4).then(function(t) {
		if (t.length === 0) return;
		let n = t.readUInt32LE(0);
		if (n === 875721283) return e._readCrxHeader();
		if (n === 67324752) return e._readFile();
		if (n === 33639248) return e.reachedCD = !0, e._readCentralDirectoryFileHeader();
		if (n === 101010256) return e._readEndOfCentralDirectoryRecord();
		if (e.reachedCD) return e.pull(ic, !0).then(function() {
			return e._readEndOfCentralDirectoryRecord();
		});
		e.emit("error", new Ws("INVALID_SIGNATURE", "invalid signature: 0x" + n.toString(16)));
	}).then((function(t) {
		if (t) return e._readRecord();
	}));
}, cc = function() {
	let e = this;
	return e.pull(12).then(function(t) {
		return e.crxHeader = tc(t, [
			["version", 4],
			["pubKeyLength", 4],
			["signatureLength", 4]
		]), e.pull(e.crxHeader.pubKeyLength + e.crxHeader.signatureLength);
	}).then(function(t) {
		return e.crxHeader.publicKey = t.slice(0, e.crxHeader.pubKeyLength), e.crxHeader.signature = t.slice(e.crxHeader.pubKeyLength), e.emit("crx-header", e.crxHeader), !0;
	});
}, lc = function() {
	let e = this;
	return e.pull(26).then(function(t) {
		let n = tc(t, [
			["versionsNeededToExtract", 2],
			["flags", 2],
			["compressionMethod", 2],
			["lastModifiedTime", 2],
			["lastModifiedDate", 2],
			["crc32", 4],
			["compressedSize", 4],
			["uncompressedSize", 4],
			["fileNameLength", 2],
			["extraFieldLength", 2]
		]);
		return n.lastModifiedDateTime = rc(n.lastModifiedDate, n.lastModifiedTime), e.crxHeader && (n.crxHeader = e.crxHeader), e.pull(n.fileNameLength).then(function(t) {
			let r = t.toString("utf8"), i = new A(), a = !1;
			return i.autodrain = function() {
				a = !0;
				let e = i.pipe(new Qs());
				return e.promise = function() {
					return new Promise(function(t, n) {
						e.on("finish", t), e.on("error", n);
					});
				}, e;
			}, i.buffer = function() {
				return $s(i);
			}, i.path = r, i.props = {}, i.props.path = r, i.props.pathBuffer = t, i.props.flags = { isUnicode: !!(n.flags & 2048) }, i.type = n.uncompressedSize === 0 && /[/\\]$/.test(r) ? "Directory" : "File", e._opts.verbose && (i.type === "Directory" ? console.log("   creating:", r) : i.type === "File" && (n.compressionMethod === 0 ? console.log(" extracting:", r) : console.log("  inflating:", r))), e.pull(n.extraFieldLength).then(function(t) {
				let o = nc(t, n);
				i.vars = n, i.extra = o, e._opts.forceStream ? e.push(i) : (e.emit("entry", i), (e._readableState.pipesCount || e._readableState.pipes && e._readableState.pipes.length) && e.push(i)), e._opts.verbose && console.log({
					filename: r,
					vars: n,
					extra: o
				});
				let s = !(n.flags & 8) || n.compressedSize > 0, c;
				i.__autodraining = a;
				let l = n.compressionMethod && !a ? k.createInflateRaw() : A();
				return s ? (i.size = n.uncompressedSize, c = n.compressedSize) : (c = Buffer.alloc(4), c.writeUInt32LE(134695760, 0)), new Promise(function(t, n) {
					re(e.stream(c), l, i, function(r) {
						return r ? (r.code === "Z_DATA_ERROR" && (r = Gs(r)), n(r)) : s ? t(s) : e._processDataDescriptor(i).then(t).catch(n);
					});
				});
			});
		});
	});
}, uc = function(e) {
	return this.pull(16).then(function(t) {
		return e.size = tc(t, [
			["dataDescriptorSignature", 4],
			["crc32", 4],
			["compressedSize", 4],
			["uncompressedSize", 4]
		]).uncompressedSize, !0;
	});
}, dc = function() {
	let e = this;
	return e.pull(42).then(function(t) {
		let n = tc(t, [
			["versionMadeBy", 2],
			["versionsNeededToExtract", 2],
			["flags", 2],
			["compressionMethod", 2],
			["lastModifiedTime", 2],
			["lastModifiedDate", 2],
			["crc32", 4],
			["compressedSize", 4],
			["uncompressedSize", 4],
			["fileNameLength", 2],
			["extraFieldLength", 2],
			["fileCommentLength", 2],
			["diskNumber", 2],
			["internalFileAttributes", 2],
			["externalFileAttributes", 4],
			["offsetToLocalFileHeader", 4]
		]);
		return e.pull(n.fileNameLength).then(function(t) {
			return n.fileName = t.toString("utf8"), e.pull(n.extraFieldLength);
		}).then(function() {
			return e.pull(n.fileCommentLength);
		}).then(function() {
			return !0;
		});
	});
}, fc = function() {
	let e = this;
	return e.pull(18).then(function(t) {
		let n = tc(t, [
			["diskNumber", 2],
			["diskStart", 2],
			["numberOfRecordsOnDisk", 2],
			["numberOfRecords", 2],
			["sizeOfCentralDirectory", 4],
			["offsetToStartOfCentralDirectory", 4],
			["commentLength", 2]
		]);
		return e.pull(n.commentLength).then(function() {
			e.end(), e.push(null);
		});
	});
}, pc = function() {
	let e = this;
	return new Promise(function(t, n) {
		e.on("finish", t), e.on("error", n);
	});
}, mc = class extends Zs {
	constructor(e = { verbose: !1 }) {
		super(e), oc.call(this, e);
	}
	_readRecord() {
		return sc.call(this);
	}
	_readCrxHeader() {
		return cc.call(this);
	}
	_readFile() {
		return lc.call(this);
	}
	_processDataDescriptor(e) {
		return uc.call(this, e);
	}
	_readCentralDirectoryFileHeader() {
		return dc.call(this);
	}
	_readEndOfCentralDirectoryRecord() {
		return fc.call(this);
	}
	promise() {
		return pc.call(this);
	}
}, hc = /* @__PURE__ */ F(((e, t) => {
	var n = ae("constants"), r = process.cwd, i = null, a = process.env.GRACEFUL_FS_PLATFORM || process.platform;
	process.cwd = function() {
		return i ||= r.call(process), i;
	};
	try {
		process.cwd();
	} catch {}
	if (typeof process.chdir == "function") {
		var o = process.chdir;
		process.chdir = function(e) {
			i = null, o.call(process, e);
		}, Object.setPrototypeOf && Object.setPrototypeOf(process.chdir, o);
	}
	t.exports = s;
	function s(e) {
		n.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./) && t(e), e.lutimes || r(e), e.chown = s(e.chown), e.fchown = s(e.fchown), e.lchown = s(e.lchown), e.chmod = i(e.chmod), e.fchmod = i(e.fchmod), e.lchmod = i(e.lchmod), e.chownSync = c(e.chownSync), e.fchownSync = c(e.fchownSync), e.lchownSync = c(e.lchownSync), e.chmodSync = o(e.chmodSync), e.fchmodSync = o(e.fchmodSync), e.lchmodSync = o(e.lchmodSync), e.stat = l(e.stat), e.fstat = l(e.fstat), e.lstat = l(e.lstat), e.statSync = u(e.statSync), e.fstatSync = u(e.fstatSync), e.lstatSync = u(e.lstatSync), e.chmod && !e.lchmod && (e.lchmod = function(e, t, n) {
			n && process.nextTick(n);
		}, e.lchmodSync = function() {}), e.chown && !e.lchown && (e.lchown = function(e, t, n, r) {
			r && process.nextTick(r);
		}, e.lchownSync = function() {}), a === "win32" && (e.rename = typeof e.rename == "function" ? (function(t) {
			function n(n, r, i) {
				var a = Date.now(), o = 0;
				t(n, r, function s(c) {
					if (c && (c.code === "EACCES" || c.code === "EPERM" || c.code === "EBUSY") && Date.now() - a < 6e4) {
						setTimeout(function() {
							e.stat(r, function(e, a) {
								e && e.code === "ENOENT" ? t(n, r, s) : i(c);
							});
						}, o), o < 100 && (o += 10);
						return;
					}
					i && i(c);
				});
			}
			return Object.setPrototypeOf && Object.setPrototypeOf(n, t), n;
		})(e.rename) : e.rename), e.read = typeof e.read == "function" ? (function(t) {
			function n(n, r, i, a, o, s) {
				var c;
				if (s && typeof s == "function") {
					var l = 0;
					c = function(u, d, f) {
						if (u && u.code === "EAGAIN" && l < 10) return l++, t.call(e, n, r, i, a, o, c);
						s.apply(this, arguments);
					};
				}
				return t.call(e, n, r, i, a, o, c);
			}
			return Object.setPrototypeOf && Object.setPrototypeOf(n, t), n;
		})(e.read) : e.read, e.readSync = typeof e.readSync == "function" ? (function(t) {
			return function(n, r, i, a, o) {
				for (var s = 0;;) try {
					return t.call(e, n, r, i, a, o);
				} catch (e) {
					if (e.code === "EAGAIN" && s < 10) {
						s++;
						continue;
					}
					throw e;
				}
			};
		})(e.readSync) : e.readSync;
		function t(e) {
			e.lchmod = function(t, r, i) {
				e.open(t, n.O_WRONLY | n.O_SYMLINK, r, function(t, n) {
					if (t) {
						i && i(t);
						return;
					}
					e.fchmod(n, r, function(t) {
						e.close(n, function(e) {
							i && i(t || e);
						});
					});
				});
			}, e.lchmodSync = function(t, r) {
				var i = e.openSync(t, n.O_WRONLY | n.O_SYMLINK, r), a = !0, o;
				try {
					o = e.fchmodSync(i, r), a = !1;
				} finally {
					if (a) try {
						e.closeSync(i);
					} catch {}
					else e.closeSync(i);
				}
				return o;
			};
		}
		function r(e) {
			n.hasOwnProperty("O_SYMLINK") && e.futimes ? (e.lutimes = function(t, r, i, a) {
				e.open(t, n.O_SYMLINK, function(t, n) {
					if (t) {
						a && a(t);
						return;
					}
					e.futimes(n, r, i, function(t) {
						e.close(n, function(e) {
							a && a(t || e);
						});
					});
				});
			}, e.lutimesSync = function(t, r, i) {
				var a = e.openSync(t, n.O_SYMLINK), o, s = !0;
				try {
					o = e.futimesSync(a, r, i), s = !1;
				} finally {
					if (s) try {
						e.closeSync(a);
					} catch {}
					else e.closeSync(a);
				}
				return o;
			}) : e.futimes && (e.lutimes = function(e, t, n, r) {
				r && process.nextTick(r);
			}, e.lutimesSync = function() {});
		}
		function i(t) {
			return t && function(n, r, i) {
				return t.call(e, n, r, function(e) {
					d(e) && (e = null), i && i.apply(this, arguments);
				});
			};
		}
		function o(t) {
			return t && function(n, r) {
				try {
					return t.call(e, n, r);
				} catch (e) {
					if (!d(e)) throw e;
				}
			};
		}
		function s(t) {
			return t && function(n, r, i, a) {
				return t.call(e, n, r, i, function(e) {
					d(e) && (e = null), a && a.apply(this, arguments);
				});
			};
		}
		function c(t) {
			return t && function(n, r, i) {
				try {
					return t.call(e, n, r, i);
				} catch (e) {
					if (!d(e)) throw e;
				}
			};
		}
		function l(t) {
			return t && function(n, r, i) {
				typeof r == "function" && (i = r, r = null);
				function a(e, t) {
					t && (t.uid < 0 && (t.uid += 4294967296), t.gid < 0 && (t.gid += 4294967296)), i && i.apply(this, arguments);
				}
				return r ? t.call(e, n, r, a) : t.call(e, n, a);
			};
		}
		function u(t) {
			return t && function(n, r) {
				var i = r ? t.call(e, n, r) : t.call(e, n);
				return i && (i.uid < 0 && (i.uid += 4294967296), i.gid < 0 && (i.gid += 4294967296)), i;
			};
		}
		function d(e) {
			return !(e && e.code !== "ENOSYS" && (process.getuid && process.getuid() === 0 || e.code !== "EINVAL" && e.code !== "EPERM"));
		}
	}
})), gc = /* @__PURE__ */ F(((e, t) => {
	var n = ae("stream").Stream;
	t.exports = r;
	function r(e) {
		return {
			ReadStream: t,
			WriteStream: r
		};
		function t(r, i) {
			if (!(this instanceof t)) return new t(r, i);
			n.call(this);
			var a = this;
			this.path = r, this.fd = null, this.readable = !0, this.paused = !1, this.flags = "r", this.mode = 438, this.bufferSize = 65536, i ||= {};
			for (var o = Object.keys(i), s = 0, c = o.length; s < c; s++) {
				var l = o[s];
				this[l] = i[l];
			}
			if (this.encoding && this.setEncoding(this.encoding), this.start !== void 0) {
				if (typeof this.start != "number") throw TypeError("start must be a Number");
				if (this.end === void 0) this.end = Infinity;
				else if (typeof this.end != "number") throw TypeError("end must be a Number");
				if (this.start > this.end) throw Error("start must be <= end");
				this.pos = this.start;
			}
			if (this.fd !== null) {
				process.nextTick(function() {
					a._read();
				});
				return;
			}
			e.open(this.path, this.flags, this.mode, function(e, t) {
				if (e) {
					a.emit("error", e), a.readable = !1;
					return;
				}
				a.fd = t, a.emit("open", t), a._read();
			});
		}
		function r(t, i) {
			if (!(this instanceof r)) return new r(t, i);
			n.call(this), this.path = t, this.fd = null, this.writable = !0, this.flags = "w", this.encoding = "binary", this.mode = 438, this.bytesWritten = 0, i ||= {};
			for (var a = Object.keys(i), o = 0, s = a.length; o < s; o++) {
				var c = a[o];
				this[c] = i[c];
			}
			if (this.start !== void 0) {
				if (typeof this.start != "number") throw TypeError("start must be a Number");
				if (this.start < 0) throw Error("start must be >= zero");
				this.pos = this.start;
			}
			this.busy = !1, this._queue = [], this.fd === null && (this._open = e.open, this._queue.push([
				this._open,
				this.path,
				this.flags,
				this.mode,
				void 0
			]), this.flush());
		}
	}
})), _c = /* @__PURE__ */ F(((e, t) => {
	t.exports = r;
	var n = Object.getPrototypeOf || function(e) {
		return e.__proto__;
	};
	function r(e) {
		if (typeof e != "object" || !e) return e;
		if (e instanceof Object) var t = { __proto__: n(e) };
		else var t = Object.create(null);
		return Object.getOwnPropertyNames(e).forEach(function(n) {
			Object.defineProperty(t, n, Object.getOwnPropertyDescriptor(e, n));
		}), t;
	}
})), vc = /* @__PURE__ */ F(((e, t) => {
	var n = ae("fs"), r = hc(), i = gc(), a = _c(), o = ae("util"), s, c;
	/* istanbul ignore else - node 0.x polyfill */
	typeof Symbol == "function" && typeof Symbol.for == "function" ? (s = Symbol.for("graceful-fs.queue"), c = Symbol.for("graceful-fs.previous")) : (s = "___graceful-fs.queue", c = "___graceful-fs.previous");
	function l() {}
	function u(e, t) {
		Object.defineProperty(e, s, { get: function() {
			return t;
		} });
	}
	var d = l;
	o.debuglog ? d = o.debuglog("gfs4") : /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && (d = function() {
		var e = o.format.apply(o, arguments);
		e = "GFS4: " + e.split(/\n/).join("\nGFS4: "), console.error(e);
	}), n[s] || (u(n, global[s] || []), n.close = (function(e) {
		function t(t, r) {
			return e.call(n, t, function(e) {
				e || h(), typeof r == "function" && r.apply(this, arguments);
			});
		}
		return Object.defineProperty(t, c, { value: e }), t;
	})(n.close), n.closeSync = (function(e) {
		function t(t) {
			e.apply(n, arguments), h();
		}
		return Object.defineProperty(t, c, { value: e }), t;
	})(n.closeSync), /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && process.on("exit", function() {
		d(n[s]), ae("assert").equal(n[s].length, 0);
	})), global[s] || u(global, n[s]), t.exports = f(a(n)), process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !n.__patched && (t.exports = f(n), n.__patched = !0);
	function f(e) {
		r(e), e.gracefulify = f, e.createReadStream = w, e.createWriteStream = T;
		var t = e.readFile;
		e.readFile = n;
		function n(e, n, r) {
			return typeof n == "function" && (r = n, n = null), i(e, n, r);
			function i(e, n, r, a) {
				return t(e, n, function(t) {
					t && (t.code === "EMFILE" || t.code === "ENFILE") ? p([
						i,
						[
							e,
							n,
							r
						],
						t,
						a || Date.now(),
						Date.now()
					]) : typeof r == "function" && r.apply(this, arguments);
				});
			}
		}
		var a = e.writeFile;
		e.writeFile = o;
		function o(e, t, n, r) {
			return typeof n == "function" && (r = n, n = null), i(e, t, n, r);
			function i(e, t, n, r, o) {
				return a(e, t, n, function(a) {
					a && (a.code === "EMFILE" || a.code === "ENFILE") ? p([
						i,
						[
							e,
							t,
							n,
							r
						],
						a,
						o || Date.now(),
						Date.now()
					]) : typeof r == "function" && r.apply(this, arguments);
				});
			}
		}
		var s = e.appendFile;
		s && (e.appendFile = c);
		function c(e, t, n, r) {
			return typeof n == "function" && (r = n, n = null), i(e, t, n, r);
			function i(e, t, n, r, a) {
				return s(e, t, n, function(o) {
					o && (o.code === "EMFILE" || o.code === "ENFILE") ? p([
						i,
						[
							e,
							t,
							n,
							r
						],
						o,
						a || Date.now(),
						Date.now()
					]) : typeof r == "function" && r.apply(this, arguments);
				});
			}
		}
		var l = e.copyFile;
		l && (e.copyFile = u);
		function u(e, t, n, r) {
			return typeof n == "function" && (r = n, n = 0), i(e, t, n, r);
			function i(e, t, n, r, a) {
				return l(e, t, n, function(o) {
					o && (o.code === "EMFILE" || o.code === "ENFILE") ? p([
						i,
						[
							e,
							t,
							n,
							r
						],
						o,
						a || Date.now(),
						Date.now()
					]) : typeof r == "function" && r.apply(this, arguments);
				});
			}
		}
		var d = e.readdir;
		e.readdir = h;
		var m = /^v[0-5]\./;
		function h(e, t, n) {
			typeof t == "function" && (n = t, t = null);
			var r = m.test(process.version) ? function(e, t, n, r) {
				return d(e, i(e, t, n, r));
			} : function(e, t, n, r) {
				return d(e, t, i(e, t, n, r));
			};
			return r(e, t, n);
			function i(e, t, n, i) {
				return function(a, o) {
					a && (a.code === "EMFILE" || a.code === "ENFILE") ? p([
						r,
						[
							e,
							t,
							n
						],
						a,
						i || Date.now(),
						Date.now()
					]) : (o && o.sort && o.sort(), typeof n == "function" && n.call(this, a, o));
				};
			}
		}
		if (process.version.substr(0, 4) === "v0.8") {
			var g = i(e);
			x = g.ReadStream, S = g.WriteStream;
		}
		var _ = e.ReadStream;
		_ && (x.prototype = Object.create(_.prototype), x.prototype.open = ee);
		var v = e.WriteStream;
		v && (S.prototype = Object.create(v.prototype), S.prototype.open = C), Object.defineProperty(e, "ReadStream", {
			get: function() {
				return x;
			},
			set: function(e) {
				x = e;
			},
			enumerable: !0,
			configurable: !0
		}), Object.defineProperty(e, "WriteStream", {
			get: function() {
				return S;
			},
			set: function(e) {
				S = e;
			},
			enumerable: !0,
			configurable: !0
		});
		var y = x;
		Object.defineProperty(e, "FileReadStream", {
			get: function() {
				return y;
			},
			set: function(e) {
				y = e;
			},
			enumerable: !0,
			configurable: !0
		});
		var b = S;
		Object.defineProperty(e, "FileWriteStream", {
			get: function() {
				return b;
			},
			set: function(e) {
				b = e;
			},
			enumerable: !0,
			configurable: !0
		});
		function x(e, t) {
			return this instanceof x ? (_.apply(this, arguments), this) : x.apply(Object.create(x.prototype), arguments);
		}
		function ee() {
			var e = this;
			D(e.path, e.flags, e.mode, function(t, n) {
				t ? (e.autoClose && e.destroy(), e.emit("error", t)) : (e.fd = n, e.emit("open", n), e.read());
			});
		}
		function S(e, t) {
			return this instanceof S ? (v.apply(this, arguments), this) : S.apply(Object.create(S.prototype), arguments);
		}
		function C() {
			var e = this;
			D(e.path, e.flags, e.mode, function(t, n) {
				t ? (e.destroy(), e.emit("error", t)) : (e.fd = n, e.emit("open", n));
			});
		}
		function w(t, n) {
			return new e.ReadStream(t, n);
		}
		function T(t, n) {
			return new e.WriteStream(t, n);
		}
		var E = e.open;
		e.open = D;
		function D(e, t, n, r) {
			return typeof n == "function" && (r = n, n = null), i(e, t, n, r);
			function i(e, t, n, r, a) {
				return E(e, t, n, function(o, s) {
					o && (o.code === "EMFILE" || o.code === "ENFILE") ? p([
						i,
						[
							e,
							t,
							n,
							r
						],
						o,
						a || Date.now(),
						Date.now()
					]) : typeof r == "function" && r.apply(this, arguments);
				});
			}
		}
		return e;
	}
	function p(e) {
		d("ENQUEUE", e[0].name, e[1]), n[s].push(e), g();
	}
	var m;
	function h() {
		for (var e = Date.now(), t = 0; t < n[s].length; ++t) n[s][t].length > 2 && (n[s][t][3] = e, n[s][t][4] = e);
		g();
	}
	function g() {
		if (clearTimeout(m), m = void 0, n[s].length !== 0) {
			var e = n[s].shift(), t = e[0], r = e[1], i = e[2], a = e[3], o = e[4];
			if (a === void 0) d("RETRY", t.name, r), t.apply(null, r);
			else if (Date.now() - a >= 6e4) {
				d("TIMEOUT", t.name, r);
				var c = r.pop();
				typeof c == "function" && c.call(null, i);
			} else {
				var l = Date.now() - o, u = Math.max(o - a, 1);
				l >= Math.min(u * 1.2, 100) ? (d("RETRY", t.name, r), t.apply(null, r.concat([a]))) : n[s].push(e);
			}
			m === void 0 && (m = setTimeout(g, 0));
		}
	}
}));
(/* @__PURE__ */ F(((e, t) => {
	for (var n = 4294967296, r = [], i = 0; i < 256; i++) r[i] = (i > 15 ? "" : "0") + i.toString(16);
	var a = t.exports = function(e, t) {
		e instanceof Buffer ? (this.buffer = e, this.offset = t || 0) : Object.prototype.toString.call(e) == "[object Uint8Array]" ? (this.buffer = new Buffer(e), this.offset = t || 0) : (this.buffer = this.buffer || new Buffer(8), this.offset = 0, this.setValue.apply(this, arguments));
	};
	a.MAX_INT = 2 ** 53, a.MIN_INT = -(2 ** 53), a.prototype = {
		constructor: a,
		_2scomp: function() {
			for (var e = this.buffer, t = this.offset, n = 1, r = t + 7; r >= t; r--) {
				var i = (e[r] ^ 255) + n;
				e[r] = i & 255, n = i >> 8;
			}
		},
		setValue: function(e, t) {
			var r = !1;
			if (arguments.length == 1) {
				if (typeof e == "number") {
					if (r = e < 0, e = Math.abs(e), t = e % n, e /= n, e > n) throw RangeError(e + " is outside Int64 range");
					e |= 0;
				} else if (typeof e == "string") e = (e + "").replace(/^0x/, ""), t = e.substr(-8), e = e.length > 8 ? e.substr(0, e.length - 8) : "", e = parseInt(e, 16), t = parseInt(t, 16);
				else throw Error(e + " must be a Number or String");
			}
			for (var i = this.buffer, a = this.offset, o = 7; o >= 0; o--) i[a + o] = t & 255, t = o == 4 ? e : t >>> 8;
			r && this._2scomp();
		},
		toNumber: function(e) {
			for (var t = this.buffer, n = this.offset, r = t[n] & 128, i = 0, o = 1, s = 7, c = 1; s >= 0; s--, c *= 256) {
				var l = t[n + s];
				r && (l = (l ^ 255) + o, o = l >> 8, l &= 255), i += l * c;
			}
			return !e && i >= a.MAX_INT ? r ? -Infinity : Infinity : r ? -i : i;
		},
		valueOf: function() {
			return this.toNumber(!1);
		},
		toString: function(e) {
			return this.valueOf().toString(e || 10);
		},
		toOctetString: function(e) {
			for (var t = Array(8), n = this.buffer, i = this.offset, a = 0; a < 8; a++) t[a] = r[n[i + a]];
			return t.join(e || "");
		},
		toBuffer: function(e) {
			if (e && this.offset === 0) return this.buffer;
			var t = new Buffer(8);
			return this.buffer.copy(t, 0, this.offset, this.offset + 8), t;
		},
		copy: function(e, t) {
			this.buffer.copy(e, t || 0, this.offset, this.offset + 8);
		},
		compare: function(e) {
			if ((this.buffer[this.offset] & 128) != (e.buffer[e.offset] & 128)) return e.buffer[e.offset] - this.buffer[this.offset];
			for (var t = 0; t < 8; t++) if (this.buffer[this.offset + t] !== e.buffer[e.offset + t]) return this.buffer[this.offset + t] - e.buffer[e.offset + t];
			return 0;
		},
		equals: function(e) {
			return this.compare(e) === 0;
		},
		inspect: function() {
			return "[Int64 value:" + this + " octets:" + this.toOctetString(" ") + "]";
		}
	};
})))(), Buffer.alloc(4).writeUInt32LE(101010256, 0), vc();
//#endregion
//#region node_modules/read-excel-file/modules/zip/UnzipError.js
function yc(e) {
	"@babel/helpers - typeof";
	return yc = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, yc(e);
}
function bc(e, t) {
	for (var n = 0; n < t.length; n++) {
		var r = t[n];
		r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, Sc(r.key), r);
	}
}
function xc(e, t, n) {
	return t && bc(e.prototype, t), n && bc(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function Sc(e) {
	var t = Cc(e, "string");
	return yc(t) === "symbol" ? t : String(t);
}
function Cc(e, t) {
	if (yc(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (yc(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function wc(e, t) {
	if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
}
function Tc(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Super expression must either be null or a function");
	e.prototype = Object.create(t && t.prototype, { constructor: {
		value: e,
		writable: !0,
		configurable: !0
	} }), Object.defineProperty(e, "prototype", { writable: !1 }), t && Nc(e, t);
}
function Ec(e) {
	var t = jc();
	return function() {
		var n = Pc(e), r;
		if (t) {
			var i = Pc(this).constructor;
			r = Reflect.construct(n, arguments, i);
		} else r = n.apply(this, arguments);
		return Dc(this, r);
	};
}
function Dc(e, t) {
	if (t && (yc(t) === "object" || typeof t == "function")) return t;
	if (t !== void 0) throw TypeError("Derived constructors may only return object or undefined");
	return Oc(e);
}
function Oc(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function kc(e) {
	var t = typeof Map == "function" ? /* @__PURE__ */ new Map() : void 0;
	return kc = function(e) {
		if (e === null || !Mc(e)) return e;
		if (typeof e != "function") throw TypeError("Super expression must either be null or a function");
		if (t !== void 0) {
			if (t.has(e)) return t.get(e);
			t.set(e, n);
		}
		function n() {
			return Ac(e, arguments, Pc(this).constructor);
		}
		return n.prototype = Object.create(e.prototype, { constructor: {
			value: n,
			enumerable: !1,
			writable: !0,
			configurable: !0
		} }), Nc(n, e);
	}, kc(e);
}
function Ac(e, t, n) {
	return Ac = jc() ? Reflect.construct.bind() : function(e, t, n) {
		var r = [null];
		r.push.apply(r, t);
		var i = new (Function.bind.apply(e, r))();
		return n && Nc(i, n.prototype), i;
	}, Ac.apply(null, arguments);
}
function jc() {
	if (typeof Reflect > "u" || !Reflect.construct || Reflect.construct.sham) return !1;
	if (typeof Proxy == "function") return !0;
	try {
		return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
	} catch {
		return !1;
	}
}
function Mc(e) {
	return Function.toString.call(e).indexOf("[native code]") !== -1;
}
function Nc(e, t) {
	return Nc = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
		return e.__proto__ = t, e;
	}, Nc(e, t);
}
function Pc(e) {
	return Pc = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
		return e.__proto__ || Object.getPrototypeOf(e);
	}, Pc(e);
}
var Fc = /*#__PURE__*/ function(e) {
	Tc(n, e);
	var t = Ec(n);
	function n() {
		return wc(this, n), t.apply(this, arguments);
	}
	return xc(n);
}(/*#__PURE__*/ kc(Error));
function Ic(e) {
	var t = new Fc(e.message);
	return e.stack && (t.stack = e.stack), Error.captureStackTrace && Error.captureStackTrace(t, Ic), t.cause = e, t;
}
//#endregion
//#region node_modules/read-excel-file/modules/zip/unzipFromStream.unzipper.js
var Lc = void 0;
function Rc(e, t, n, r) {
	return new Promise(function(i, a) {
		var o = [], s = !1, c = function(e) {
			e instanceof Ws && (e = Ic(e)), s || (s = !0, a(e));
		};
		e.on("error", c).pipe(ac()).on("error", c).on("finish", function() {
			s || Promise.all(o).then(function() {
				i(Lc);
			}, c);
		}).on("entry", function(e) {
			var i = !1;
			e.type === "Directory" && (i = !0), s && (i = !0);
			var a = !(e.vars.flags & 8) || e.vars.compressedSize > 0 ? e.vars.uncompressedSize : void 0;
			if (t(e.path, a) === !1 && (i = !0), i) {
				e.autodrain().on("error", c);
				return;
			}
			o.push(new Promise(function(t) {
				e.on("data", function(t) {
					n(e.path, t);
				}).on("error", function(e) {
					c(e);
				}).on("finish", function() {
					r(e.path), t();
				});
			}));
		});
	});
}
//#endregion
//#region node_modules/read-excel-file/modules/zip/unzipFromStream.js
function zc(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n) return (n = n.call(e)).next.bind(n);
	if (Array.isArray(e) || (n = Bc(e)) || t && e && typeof e.length == "number") {
		n && (e = n);
		var r = 0;
		return function() {
			return r >= e.length ? { done: !0 } : {
				done: !1,
				value: e[r++]
			};
		};
	}
	throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Bc(e, t) {
	if (e) {
		if (typeof e == "string") return Vc(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Vc(e, t);
	}
}
function Vc(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function Hc(e) {
	var t = (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}).filter, n = {}, r = {};
	return Rc(e, function(e, n) {
		if (t && !t({ path: e })) return !1;
		r[e] = {
			size: n,
			chunks: [],
			buffer: n === void 0 ? void 0 : Buffer.alloc(n),
			position: 0
		};
	}, function(e, t) {
		r[e].size === void 0 ? r[e].chunks.push(t) : r[e].position += t.copy(r[e].buffer, r[e].position);
	}, function(e) {
		n[e] = r[e].size === void 0 ? Uc(r[e].chunks) : r[e].buffer, delete r[e];
	}).then(function() {
		return n;
	});
}
function Uc(e) {
	for (var t = e.reduce(function(e, t) {
		return e + t.length;
	}, 0), n = Buffer.allocUnsafeSlow(t), r = 0, i = zc(e), a; !(a = i()).done;) {
		var o = a.value;
		o.copy(n, r), r += o.length;
	}
	return n;
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/file/InvalidInputError.js
function Wc(e) {
	"@babel/helpers - typeof";
	return Wc = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Wc(e);
}
function Gc(e, t) {
	for (var n = 0; n < t.length; n++) {
		var r = t[n];
		r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, qc(r.key), r);
	}
}
function Kc(e, t, n) {
	return t && Gc(e.prototype, t), n && Gc(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function qc(e) {
	var t = Jc(e, "string");
	return Wc(t) === "symbol" ? t : String(t);
}
function Jc(e, t) {
	if (Wc(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (Wc(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Yc(e, t) {
	if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
}
function Xc(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Super expression must either be null or a function");
	e.prototype = Object.create(t && t.prototype, { constructor: {
		value: e,
		writable: !0,
		configurable: !0
	} }), Object.defineProperty(e, "prototype", { writable: !1 }), t && il(e, t);
}
function Zc(e) {
	var t = nl();
	return function() {
		var n = al(e), r;
		if (t) {
			var i = al(this).constructor;
			r = Reflect.construct(n, arguments, i);
		} else r = n.apply(this, arguments);
		return Qc(this, r);
	};
}
function Qc(e, t) {
	if (t && (Wc(t) === "object" || typeof t == "function")) return t;
	if (t !== void 0) throw TypeError("Derived constructors may only return object or undefined");
	return $c(e);
}
function $c(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function el(e) {
	var t = typeof Map == "function" ? /* @__PURE__ */ new Map() : void 0;
	return el = function(e) {
		if (e === null || !rl(e)) return e;
		if (typeof e != "function") throw TypeError("Super expression must either be null or a function");
		if (t !== void 0) {
			if (t.has(e)) return t.get(e);
			t.set(e, n);
		}
		function n() {
			return tl(e, arguments, al(this).constructor);
		}
		return n.prototype = Object.create(e.prototype, { constructor: {
			value: n,
			enumerable: !1,
			writable: !0,
			configurable: !0
		} }), il(n, e);
	}, el(e);
}
function tl(e, t, n) {
	return tl = nl() ? Reflect.construct.bind() : function(e, t, n) {
		var r = [null];
		r.push.apply(r, t);
		var i = new (Function.bind.apply(e, r))();
		return n && il(i, n.prototype), i;
	}, tl.apply(null, arguments);
}
function nl() {
	if (typeof Reflect > "u" || !Reflect.construct || Reflect.construct.sham) return !1;
	if (typeof Proxy == "function") return !0;
	try {
		return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
	} catch {
		return !1;
	}
}
function rl(e) {
	return Function.toString.call(e).indexOf("[native code]") !== -1;
}
function il(e, t) {
	return il = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
		return e.__proto__ = t, e;
	}, il(e, t);
}
function al(e) {
	return al = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
		return e.__proto__ || Object.getPrototypeOf(e);
	}, al(e);
}
var ol = {
	XLS_FILE_NOT_SUPPORTED: "You passed a legacy `.xls` file. Only `.xlsx` files are supported",
	FILE_NOT_SUPPORTED: "Doesn't look like an `.xlsx` file",
	INVALID_ZIP: "Couldn't unzip `.xlsx` file contents",
	NO_DATA: "No data"
}, sl = /*#__PURE__*/ function(e) {
	Xc(n, e);
	var t = Zc(n);
	function n(e, r) {
		var i;
		return Yc(this, n), i = t.call(this, ol[e] || e), i.code = e, i.name = "InvalidInputError", i.cause = r, i;
	}
	return Kc(n);
}(/*#__PURE__*/ el(Error));
//#endregion
//#region node_modules/read-excel-file/modules/export/convertInputToNodeStream.js
function cl(e) {
	return e instanceof M ? e : e instanceof Buffer ? ll(e) : e instanceof j ? ul(e) : l.createReadStream(e);
}
function ll(e) {
	return ie.from(e);
}
function ul(e) {
	return ie.fromWeb(e.stream());
}
//#endregion
//#region node_modules/read-excel-file/modules/export/filterZipArchiveEntry.js
function dl(e) {
	var t = e.path;
	return t.endsWith(".xml") || t.endsWith(".xml.rels");
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/file/createFileTypeDetector.js
var fl = [80, 75], pl = [
	208,
	207,
	17,
	224
], ml = [fl, pl];
ml.indexOf(fl);
var hl = ml.indexOf(pl);
function gl() {
	var e, t = _l(ml), n = 0;
	return function(r) {
		if (isNaN(e)) {
			var i;
			t = t.filter(function(e) {
				if (r === ml[e][n]) return ml[e].length === n + 1 && (i = e), !0;
			}), t.length === 1 ? e = i : t.length === 0 && (e = -1);
		}
		return n++, e;
	};
}
function _l(e) {
	for (var t = [], n = 0; n < e.length;) t.push(n), n++;
	return t;
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/file/validateLeadingBytes.js
function vl(e, t) {
	var n = t(e);
	if (n !== void 0) {
		if (n === hl) throw new sl("XLS_FILE_NOT_SUPPORTED");
		if (n < 0) throw new sl("FILE_NOT_SUPPORTED");
		return !0;
	}
}
function yl(e) {
	throw new sl(e === 0 ? "NO_DATA" : "FILE_NOT_SUPPORTED");
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/file/InputValidationStream.js
function bl(e) {
	"@babel/helpers - typeof";
	return bl = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, bl(e);
}
function xl(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n) return (n = n.call(e)).next.bind(n);
	if (Array.isArray(e) || (n = Sl(e)) || t && e && typeof e.length == "number") {
		n && (e = n);
		var r = 0;
		return function() {
			return r >= e.length ? { done: !0 } : {
				done: !1,
				value: e[r++]
			};
		};
	}
	throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Sl(e, t) {
	if (e) {
		if (typeof e == "string") return Cl(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Cl(e, t);
	}
}
function Cl(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function wl(e, t) {
	if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
}
function Tl(e, t) {
	for (var n = 0; n < t.length; n++) {
		var r = t[n];
		r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, Dl(r.key), r);
	}
}
function El(e, t, n) {
	return t && Tl(e.prototype, t), n && Tl(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function Dl(e) {
	var t = Ol(e, "string");
	return bl(t) === "symbol" ? t : String(t);
}
function Ol(e, t) {
	if (bl(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (bl(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function kl(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Super expression must either be null or a function");
	e.prototype = Object.create(t && t.prototype, { constructor: {
		value: e,
		writable: !0,
		configurable: !0
	} }), Object.defineProperty(e, "prototype", { writable: !1 }), t && Al(e, t);
}
function Al(e, t) {
	return Al = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
		return e.__proto__ = t, e;
	}, Al(e, t);
}
function jl(e) {
	var t = Pl();
	return function() {
		var n = Fl(e), r;
		if (t) {
			var i = Fl(this).constructor;
			r = Reflect.construct(n, arguments, i);
		} else r = n.apply(this, arguments);
		return Ml(this, r);
	};
}
function Ml(e, t) {
	if (t && (bl(t) === "object" || typeof t == "function")) return t;
	if (t !== void 0) throw TypeError("Derived constructors may only return object or undefined");
	return Nl(e);
}
function Nl(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function Pl() {
	if (typeof Reflect > "u" || !Reflect.construct || Reflect.construct.sham) return !1;
	if (typeof Proxy == "function") return !0;
	try {
		return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
	} catch {
		return !1;
	}
}
function Fl(e) {
	return Fl = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
		return e.__proto__ || Object.getPrototypeOf(e);
	}, Fl(e);
}
var Il = /*#__PURE__*/ function(e) {
	kl(n, e);
	var t = jl(n);
	function n() {
		var e;
		return wl(this, n), e = t.call(this), e.d = gl(), e.i = 0, e.chunks = [], e;
	}
	return El(n, [{
		key: "_transform",
		value: function(e, t, n) {
			if (this.d) {
				this.chunks.push(e);
				for (var r = xl(e), i; !(i = r()).done;) {
					var a = i.value;
					try {
						if (vl(a, this.d)) {
							this.d = void 0, e = Buffer.concat(this.chunks), this.chunks = void 0;
							break;
						}
					} catch (e) {
						return n(e);
					}
					this.i++;
				}
				if (this.d) return n();
			}
			this.push(e), n();
		}
	}, {
		key: "_flush",
		value: function(e) {
			if (this.d) try {
				yl(this.i);
			} catch (t) {
				return e(t);
			}
			e();
		}
	}]), n;
}(N), Ll;
function Rl(e) {
	var t = Date.now();
	(typeof global < "u" ? global.READ_EXCEL_FILE_CHECKPOINTS : typeof window < "u" && window.READ_EXCEL_FILE_CHECKPOINTS) && (Ll && console.log("  -", t - Ll, "ms"), console.log("*", e)), Ll = t;
}
function zl() {
	Ll = void 0;
}
//#endregion
//#region node_modules/read-excel-file/modules/export/unpackXlsxFileNode.js
function Bl(e) {
	zl(), Rl("unpack files");
	var t = cl(e);
	return new Promise(function(e, n) {
		Hc(t.on("error", n).pipe(new Il()), { filter: dl }).then(e, function(e) {
			e instanceof Fc ? n(new sl("INVALID_ZIP", e.cause)) : n(e);
		});
	});
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseSpreadsheetInfo.js
function Vl(e, t) {
	var n = r();
	return t(e, n, a, null, null).then(function() {
		return i(n);
	});
	function r() {
		return {
			workbookPr: void 0,
			sheets: []
		};
	}
	function i(e) {
		return {
			epoch1904: e.workbookPr ? e.workbookPr.epoch1904 : !1,
			sheets: e.sheets
		};
	}
	function a(e, t, n) {
		e === "workbookPr" ? n.workbookPr ||= { epoch1904: t.date1904 === "1" } : e === "sheet" && t.name && n.sheets.push({
			id: Number(t.sheetId),
			name: t.name,
			relationId: t.id
		});
	}
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseFilePaths.js
function Hl(e, t) {
	var n = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/", r = "http://purl.oclc.org/ooxml/officeDocument/relationships/", i = a();
	return t(e, i, s, null, null).then(function() {
		return o(i);
	});
	function a() {
		return {
			sheets: {},
			sharedStrings: void 0,
			styles: void 0
		};
	}
	function o(e) {
		return e;
	}
	function s(e, t, n) {
		e === "Relationship" && c(n, t.Id, t.Type, t.Target);
	}
	function c(e, t, i, a) {
		switch (i) {
			case n + "styles":
			case r + "styles":
				e.styles = l(a);
				break;
			case n + "sharedStrings":
			case r + "sharedStrings":
				e.sharedStrings = l(a);
				break;
			case n + "worksheet":
			case r + "worksheet": e.sheets[t] = l(a);
		}
	}
	function l(e) {
		return e[0] === "/" ? e.slice(1) : "xl/" + e;
	}
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseStyles.js
function Ul(e) {
	"@babel/helpers - typeof";
	return Ul = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Ul(e);
}
var Wl = ["xfId"];
function Gl(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Kl(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Gl(Object(n), !0).forEach(function(t) {
			ql(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Gl(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function ql(e, t, n) {
	return t = Jl(t), t in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Jl(e) {
	var t = Yl(e, "string");
	return Ul(t) === "symbol" ? t : String(t);
}
function Yl(e, t) {
	if (Ul(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (Ul(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Xl(e, t) {
	if (e == null) return {};
	var n = Zl(e, t), r, i;
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (i = 0; i < a.length; i++) r = a[i], !(t.indexOf(r) >= 0) && Object.prototype.propertyIsEnumerable.call(e, r) && (n[r] = e[r]);
	}
	return n;
}
function Zl(e, t) {
	if (e == null) return {};
	for (var n = {}, r = Object.keys(e), i, a = 0; a < r.length; a++) i = r[a], !(t.indexOf(i) >= 0) && (n[i] = e[i]);
	return n;
}
function Ql(e, t) {
	var n = r();
	return t(e, n, a, o, null).then(function() {
		return i(n);
	});
	function r() {
		return {
			numberFormats: [],
			baseStyles: [],
			styles: [],
			cellStyleXfs: !1,
			cellXfs: !1
		};
	}
	function i(e) {
		return e.styles.map(function(t) {
			if (t.xfId) {
				var n = t.xfId, r = Xl(t, Wl);
				return Kl(Kl({}, e.baseStyles[n]), r);
			}
			return t;
		});
	}
	function a(e, t, n) {
		if (e === "numFmt") {
			var r = Number(t.numFmtId), i = { id: r };
			r >= 100 && (i.template = t.formatCode), n.numberFormats[r] = i;
		} else if (e === "cellStyleXfs") n.cellStyleXfs = !0;
		else if (e === "cellXfs") n.cellXfs = !0;
		else if (e === "xf") {
			if (n.cellStyleXfs) n.baseStyles.push(s(t));
			else if (n.cellXfs) {
				var a = s(t, n.numberFormats);
				t.xfId && (a.xfId = Number(t.xfId)), n.styles.push(a);
			}
		}
	}
	function o(e, t) {
		e === "cellStyleXfs" ? t.cellStyleXfs = !1 : e === "cellXfs" && (t.cellXfs = !1);
	}
	function s(e, t) {
		var n = {};
		if (e.numFmtId) {
			var r = Number(e.numFmtId);
			n.numberFormat = t && t[r] ? t[r] : { id: r };
		}
		return n;
	}
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseSharedStrings.js
function $l(e, t) {
	var n = r();
	return t(e, n, a, o, s).then(function() {
		return i(n);
	});
	function r() {
		return {
			si: void 0,
			strings: []
		};
	}
	function i(e) {
		return e.strings;
	}
	function a(e, t, n) {
		e === "si" ? n.si = c() : n.si && l(e, t, n.si);
	}
	function o(e, t) {
		e === "si" ? (t.strings.push(t.si.string), t.si = void 0) : t.si && u(e, t.si);
	}
	function s(e, t) {
		t.si && d(e, t.si);
	}
	function c() {
		return {
			t: !1,
			r: !1,
			rPh: !1,
			string: ""
		};
	}
	function l(e, t, n) {
		e === "t" ? n.t = !0 : e === "r" ? n.r = !0 : e === "rPh" && (n.rPh = !0);
	}
	function u(e, t) {
		e === "t" ? t.t = !1 : e === "r" ? t.r = !1 : e === "rPh" && (t.rPh = !1);
	}
	function d(e, t) {
		t.rPh || t.t && (t.r ? t.string += e : t.string = e);
	}
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseExcelTimestamp.js
function eu(e, t) {
	var n = 17, r = 1, i = 1, a = 864e5, o = 365;
	t && (e += 4 * o + r + i);
	var s = r + i + 70 * o + n;
	return Math.floor((e - s) * a);
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/isDateFormat.js
var tu = /;@$/, nu = /[^a-z0#\?%]+/;
function ru(e, t, n) {
	var r = n[e];
	return r === void 0 ? n[e] = iu(t) : r;
}
function iu(e) {
	return e = e.toLowerCase(), e = e.replace(tu, ""), e = e.replace(/\\./g, " "), e.split(";").some(t);
	function t(e) {
		e = e.replace(/"[^"]*"/g, " "), e = e.replace(/(\[?[smhd]{1,2}\]?)[\.\,]00?0?/g, "$1"), e = e.replace(/\[([smhd]{1,2})\]/g, "$1"), e = e.replace(/\[[^\]]*\]/g, "");
		var t = e.split(nu).filter(function(e) {
			return e;
		});
		return t.length !== 0 && t.every(function(e) {
			return au.indexOf(e) >= 0;
		});
	}
}
var au = /* @__PURE__ */ "s.ss.m.mm.h.hh.am.pm.a.p.d.dd.ddd.dddd.aaa.aaaa.aaaaa.m.mm.mmm.mmmm.mmmmm.y.yy.yyyy.e.ee.eeee".split(".");
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/isDateFormatStyle.js
function ou(e, t, n, r) {
	return e.numberFormat ? !!(uu.indexOf(e.numberFormat.id) >= 0 || t && e.numberFormat.template === t || n && e.numberFormat.template && ru(e.numberFormat.id, e.numberFormat.template, r)) : !1;
}
var su = [
	14,
	15,
	16,
	17,
	18,
	19,
	20,
	21,
	22,
	45,
	46,
	47
], cu = [
	27,
	28,
	29,
	30,
	31,
	32,
	33,
	34,
	35,
	36,
	50,
	51,
	52,
	53,
	54,
	55,
	56,
	57,
	58
], lu = [
	27,
	28,
	29,
	30,
	31,
	32,
	33,
	34,
	35,
	36,
	50,
	51,
	52,
	53,
	54,
	55,
	56,
	57,
	58
], uu = su.concat(cu).concat(lu.filter(function(e) {
	return cu.indexOf(e) < 0;
})).concat([
	71,
	72,
	73,
	74,
	75,
	76,
	77,
	78,
	79,
	80,
	81
].filter(function(e) {
	return cu.indexOf(e) < 0;
}).filter(function(e) {
	return lu.indexOf(e) < 0;
}));
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseCell.js
function du(e, t) {
	return gu(e) || hu(e, t) || pu(e, t) || fu();
}
function fu() {
	throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function pu(e, t) {
	if (e) {
		if (typeof e == "string") return mu(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return mu(e, t);
	}
}
function mu(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function hu(e, t) {
	var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n != null) {
		var r, i, a, o, s = [], c = !0, l = !1;
		try {
			if (a = (n = n.call(e)).next, t === 0) {
				if (Object(n) !== n) return;
				c = !1;
			} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
		} catch (e) {
			l = !0, i = e;
		} finally {
			try {
				if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
			} finally {
				if (l) throw i;
			}
		}
		return s;
	}
}
function gu(e) {
	if (Array.isArray(e)) return e;
}
var _u = [null, null];
function vu(e, t, n, r, i) {
	var a = du(i, 7), o = a[0], s = a[1], c = a[2], l = a[3], u = a[4], d = a[5], f = a[6];
	switch (e || "n") {
		case "str": return n === void 0 ? "VALUE_MISSING" : n ? ["s", n] : _u;
		case "inlineStr": return r === void 0 ? "VALUE_MISSING" : ["s", r];
		case "s":
			if (!n) return "VALUE_MISSING";
			var p = Number(n);
			return isNaN(p) || o[p] === void 0 ? "VALUE_INVALID" : ["s", o[p]];
		case "b": return n ? n === "1" ? ["b", !0] : n === "0" ? ["b", !1] : "VALUE_INVALID" : "VALUE_MISSING";
		case "e": return n ? ["e", n] : "VALUE_MISSING";
		case "d":
			if (!n) return _u;
			var m = new Date(n);
			return isNaN(m.valueOf()) ? "VALUE_INVALID" : ["d", m.getTime()];
		case "n":
			if (!n) return _u;
			if (t) {
				var h = Number(t);
				if (isNaN(h) || s[h] === void 0) return "FORMAT_INVALID";
				if (ou(s[h], u, d, l)) {
					var g = Number(n);
					return isNaN(g) ? "VALUE_INVALID" : ["d", eu(g, c)];
				}
			}
			if (f) return ["n", n];
			var _ = Number(n);
			return isNaN(_) ? "VALUE_INVALID" : ["n", _];
		default: return "TYPE_INVALID";
	}
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseCellAddress.js
function yu(e) {
	for (var t = 0, n = 0; n < e.length;) {
		var r = e.charCodeAt(n);
		if (r >= 48 && r <= 57) {
			var i = Number(e.slice(n));
			return isNaN(i) && bu(e), [i, t];
		}
		t *= 26, t += e.charCodeAt(n) - 64, n++;
	}
	bu(e);
}
function bu(e) {
	throw Error(`<c r="${e}">`);
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseSheet.js
function xu(e, t) {
	return wu(e) || Cu(e, t) || Eu(e, t) || Su();
}
function Su() {
	throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Cu(e, t) {
	var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n != null) {
		var r, i, a, o, s = [], c = !0, l = !1;
		try {
			if (a = (n = n.call(e)).next, t === 0) {
				if (Object(n) !== n) return;
				c = !1;
			} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
		} catch (e) {
			l = !0, i = e;
		} finally {
			try {
				if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
			} finally {
				if (l) throw i;
			}
		}
		return s;
	}
}
function wu(e) {
	if (Array.isArray(e)) return e;
}
function Tu(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n) return (n = n.call(e)).next.bind(n);
	if (Array.isArray(e) || (n = Eu(e)) || t && e && typeof e.length == "number") {
		n && (e = n);
		var r = 0;
		return function() {
			return r >= e.length ? { done: !0 } : {
				done: !1,
				value: e[r++]
			};
		};
	}
	throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Eu(e, t) {
	if (e) {
		if (typeof e == "string") return Du(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Du(e, t);
	}
}
function Du(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
var Ou = null;
function ku(e, t, n) {
	var r = n.sharedStrings, i = n.styles, a = n.epoch1904, o = n.dateFormatDetectionCache, s = n.options, c = [
		r,
		i,
		a,
		o,
		s.dateFormat,
		s.smartDateParser !== !1,
		s.parseNumber
	], l = [], u = [], d = f();
	return t(e, d, y, b, x, v).then(function() {
		var e = d.sheetData, t = e.rowCount, n = e.columnCount, r = e.dataRowCount, i = e.dataColumnCount;
		if (r < t && (l = l.slice(0, r)), i < n) for (var a = 0; a < l.length;) l[a].length > i && (l[a] = l[a].slice(0, i)), a++;
		for (var o = Tu(l), s; !(s = o()).done;) for (var c = s.value; c.length < i;) c.push(Ou);
		return l;
	});
	function f() {
		return {
			dimension: void 0,
			sheetData: void 0
		};
	}
	function p(e) {
		return e.sheetData.rows;
	}
	function m(e, t) {
		e.sheetData.rowIndexShift += e.sheetData.rows.length - t.length, e.sheetData.rows = t;
	}
	function h(e) {
		return e.sheetData.errors;
	}
	function g(e, t) {
		e.sheetData.errors = t;
	}
	function _(e) {
		var t = e.row, n = e.column, r = e.error;
		throw new Hs(`<c/> at row ${t}, col ${n}: ${r}`);
	}
	function v(e) {
		if (d.sheetData) {
			var t = p(d), n = h(d);
			if (e) l = l.concat(t), u = u.concat(n), u.length > 0 && _(u[0]);
			else if (t.length > 1) {
				var r = t.slice(0, -1);
				l = l.concat(r), u = u.concat(n), m(d, t.slice(-1)), g(d, []);
			}
		}
	}
	function y(e, t, n) {
		e === "dimension" ? n.dimension = ee(t.ref) : e === "sheetData" ? n.sheetData = S() : n.sheetData && C(e, t, n.sheetData);
	}
	function b(e, t) {
		t.sheetData && w(e, t.sheetData);
	}
	function x(e, t) {
		t.sheetData && T(e, t.sheetData);
	}
	function ee(e) {
		var t = e.split(":").map(yu);
		return t.length === 1 && (t = [t[0], t[0]]), t;
	}
	function S() {
		return {
			c: void 0,
			rows: [],
			row: void 0,
			rowNumber: void 0,
			rowIndexShift: 0,
			cursor: [0, 0],
			rowCount: 0,
			columnCount: 0,
			dataRowCount: 0,
			dataColumnCount: 0,
			errors: []
		};
	}
	function C(e, t, n) {
		e === "row" ? (t.r && (n.rowNumber = Number(t.r)), n.row = []) : e === "c" ? (n.c = te(), n.c.attributes = t) : n.c && A(e, t, n.c);
	}
	function w(e, t) {
		if (e === "row") {
			if (t.rowNumber) {
				var n = t.rowIndexShift + t.rows.length;
				if (t.rowNumber <= n) throw new Hs(`Out-of-place <row/> number ${t.rowNumber} follows <row/> number ${n}`);
				for (; t.rowNumber > t.rowIndexShift + t.rows.length + 1;) t.rows.push([]);
			}
			t.rows.push(t.row), t.row.length > 0 && (t.dataRowCount = t.rowNumber), t.rowNumber > t.rowCount && (t.rowCount = t.rowNumber), t.row = void 0, t.rowNumber = void 0;
		} else if (e === "c") {
			var r = E(t.c);
			if (r.row < t.cursor[0] || r.row === t.cursor[0] && r.column <= t.cursor[1]) throw new Hs(`Out-of-place <c/> at row ${r.row} col ${r.column} follows <c/> at row ${t.cursor[0]} col ${t.cursor[1]}`);
			if (t.cursor[0] = r.row, t.cursor[1] = r.column, t.rowNumber ||= r.row, r.error) j && _(r), t.errors.push(r);
			else if (r.value !== Ou) {
				for (; r.column > t.row.length + 1;) t.row.push(Ou);
				t.row.push(r.value), r.column > t.dataColumnCount && (t.dataColumnCount = r.column);
			}
			r.column > t.columnCount && (t.columnCount = r.column), t.c = void 0;
		} else t.c && ne(e, t.c);
	}
	function T(e, t) {
		t.c && re(e, t.c);
	}
	function E(e) {
		var t = e.attributes, n = e.inlineString, r = e.vText, i = xu(yu(t.r), 2), a = i[0], o = i[1], l = D(t.t, t.s, r, n, c, s.trim !== !1);
		return typeof l == "string" ? {
			row: a,
			column: o,
			error: l
		} : {
			row: a,
			column: o,
			value: k(l[1], l[0])
		};
	}
	function D(e, t, n, r, i, a) {
		var o = O(e, t, n, r, i);
		return Array.isArray(o) && o[0] === "s" && (a && (o[1] = o[1].trim()), o[1] === "") ? _u : o;
	}
	function O(e, t, n, r, i) {
		var a = vu(e, t, n, r, i);
		if (a === "VALUE_MISSING") switch (e || "n") {
			case "str":
			case "inlineStr":
			case "s":
			case "b": return _u;
		}
		return e === "e" ? _u : a;
	}
	function k(e, t) {
		return t === "n" ? s.parseNumber ? s.parseNumber(e) : e : t === "d" ? new Date(e) : e;
	}
	function te() {
		return {
			v: !1,
			is: !1,
			t: !1,
			r: !1,
			rPh: !1,
			vText: void 0,
			inlineString: void 0,
			attributes: void 0
		};
	}
	function A(e, t, n) {
		e === "v" ? n.v = !0 : e === "is" ? (n.is = !0, n.inlineString = "") : e === "t" ? n.t = !0 : e === "r" ? n.r = !0 : e === "rPh" && (n.rPh = !0);
	}
	function ne(e, t) {
		e === "v" ? (t.v = !1, t.vText ||= "") : e === "is" ? t.is = !1 : e === "t" ? t.t = !1 : e === "r" ? t.r = !1 : e === "rPh" && (t.rPh = !1);
	}
	function re(e, t) {
		t.v ? t.vText = e : t.is && (t.rPh || t.t && (t.r ? t.inlineString += e : t.inlineString = e));
	}
	var j;
}
//#endregion
//#region node_modules/fflate/esm/index.mjs
var Au = P("/"), ju;
try {
	ju = Au("worker_threads"), ju.Worker, ju.isMarkedAsUntransferable;
} catch {}
var Mu = Uint8Array, Nu = Uint16Array, Pu = Int32Array, Fu = new Mu([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0,
	0,
	0,
	0
]), Iu = new Mu([
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13,
	0,
	0
]);
new Mu([
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
]);
var Lu = function(e, t) {
	for (var n = new Nu(31), r = 0; r < 31; ++r) n[r] = t += 1 << e[r - 1];
	for (var i = new Pu(n[30]), r = 1; r < 30; ++r) for (var a = n[r]; a < n[r + 1]; ++a) i[a] = a - n[r] << 5 | r;
	return {
		b: n,
		r: i
	};
}, ju = Lu(Fu, 2), Ru = ju.b, zu = ju.r;
Ru[28] = 258, zu[258] = 28;
var Bu = Lu(Iu, 0);
Bu.b, Bu.r;
for (var Vu = new Nu(32768), X = 0; X < 32768; ++X) {
	var Hu = (X & 43690) >> 1 | (X & 21845) << 1;
	Hu = (Hu & 52428) >> 2 | (Hu & 13107) << 2, Hu = (Hu & 61680) >> 4 | (Hu & 3855) << 4, Vu[X] = ((Hu & 65280) >> 8 | (Hu & 255) << 8) >> 1;
}
for (var Uu = new Mu(288), X = 0; X < 144; ++X) Uu[X] = 8;
for (var X = 144; X < 256; ++X) Uu[X] = 9;
for (var X = 256; X < 280; ++X) Uu[X] = 7;
for (var X = 280; X < 288; ++X) Uu[X] = 8;
for (var Wu = new Mu(32), X = 0; X < 32; ++X) Wu[X] = 5;
var Gu = function(e, t, n) {
	return (t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length), new Mu(e.subarray(t, n));
}, Ku = [
	"unexpected EOF",
	"invalid block type",
	"invalid length/literal",
	"invalid distance",
	"stream finished",
	"no stream handler",
	,
	"no callback",
	"invalid UTF-8 data",
	"extra field too long",
	"date not in range 1980-2099",
	"filename too long",
	"stream finishing",
	"invalid zip data"
], qu = function(e, t, n) {
	var r = Error(t || Ku[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, qu), !n) throw r;
	return r;
}, Ju = /*#__PURE__*/ new Mu(0), Yu = typeof TextDecoder < "u" && /*#__PURE__*/ new TextDecoder();
try {
	Yu.decode(Ju, { stream: !0 });
} catch {}
var Xu = function(e) {
	for (var t = "", n = 0;;) {
		var r = e[n++], i = (r > 127) + (r > 223) + (r > 239);
		if (n + i > e.length) return {
			s: t,
			r: Gu(e, n - 1)
		};
		i ? i == 3 ? (r = ((r & 15) << 18 | (e[n++] & 63) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) - 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023)) : i & 1 ? t += String.fromCharCode((r & 31) << 6 | e[n++] & 63) : t += String.fromCharCode((r & 15) << 12 | (e[n++] & 63) << 6 | e[n++] & 63) : t += String.fromCharCode(r);
	}
};
function Zu(e, t) {
	if (t) {
		for (var n = "", r = 0; r < e.length; r += 16384) n += String.fromCharCode.apply(null, e.subarray(r, r + 16384));
		return n;
	}
	if (Yu) return Yu.decode(e);
	var i = Xu(e), a = i.s, n = i.r;
	return n.length && qu(8), a;
}
//#endregion
//#region node_modules/read-excel-file/modules/utility/convertValuesFromUint8ArraysToStrings.js
function Qu(e) {
	Rl("convert files to strings");
	for (var t = {}, n = 0, r = Object.keys(e); n < r.length; n++) {
		var i = r[n];
		t[i] = $u(e[i]);
	}
	return t;
}
function $u(e) {
	return typeof TextDecoder < "u" ? new TextDecoder().decode(e) : Zu(e);
}
//#endregion
//#region node_modules/read-excel-file/modules/utility/isPromise.js
function ed(e) {
	"@babel/helpers - typeof";
	return ed = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, ed(e);
}
function td(e) {
	return ed(e) === "object" && typeof e.then == "function";
}
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/SheetNotFoundError.js
function nd(e) {
	"@babel/helpers - typeof";
	return nd = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, nd(e);
}
function rd(e, t) {
	for (var n = 0; n < t.length; n++) {
		var r = t[n];
		r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, ad(r.key), r);
	}
}
function id(e, t, n) {
	return t && rd(e.prototype, t), n && rd(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
}
function ad(e) {
	var t = od(e, "string");
	return nd(t) === "symbol" ? t : String(t);
}
function od(e, t) {
	if (nd(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (nd(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function sd(e, t) {
	if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
}
function cd(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Super expression must either be null or a function");
	e.prototype = Object.create(t && t.prototype, { constructor: {
		value: e,
		writable: !0,
		configurable: !0
	} }), Object.defineProperty(e, "prototype", { writable: !1 }), t && gd(e, t);
}
function ld(e) {
	var t = md();
	return function() {
		var n = _d(e), r;
		if (t) {
			var i = _d(this).constructor;
			r = Reflect.construct(n, arguments, i);
		} else r = n.apply(this, arguments);
		return ud(this, r);
	};
}
function ud(e, t) {
	if (t && (nd(t) === "object" || typeof t == "function")) return t;
	if (t !== void 0) throw TypeError("Derived constructors may only return object or undefined");
	return dd(e);
}
function dd(e) {
	if (e === void 0) throw ReferenceError("this hasn't been initialised - super() hasn't been called");
	return e;
}
function fd(e) {
	var t = typeof Map == "function" ? /* @__PURE__ */ new Map() : void 0;
	return fd = function(e) {
		if (e === null || !hd(e)) return e;
		if (typeof e != "function") throw TypeError("Super expression must either be null or a function");
		if (t !== void 0) {
			if (t.has(e)) return t.get(e);
			t.set(e, n);
		}
		function n() {
			return pd(e, arguments, _d(this).constructor);
		}
		return n.prototype = Object.create(e.prototype, { constructor: {
			value: n,
			enumerable: !1,
			writable: !0,
			configurable: !0
		} }), gd(n, e);
	}, fd(e);
}
function pd(e, t, n) {
	return pd = md() ? Reflect.construct.bind() : function(e, t, n) {
		var r = [null];
		r.push.apply(r, t);
		var i = new (Function.bind.apply(e, r))();
		return n && gd(i, n.prototype), i;
	}, pd.apply(null, arguments);
}
function md() {
	if (typeof Reflect > "u" || !Reflect.construct || Reflect.construct.sham) return !1;
	if (typeof Proxy == "function") return !0;
	try {
		return Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {})), !0;
	} catch {
		return !1;
	}
}
function hd(e) {
	return Function.toString.call(e).indexOf("[native code]") !== -1;
}
function gd(e, t) {
	return gd = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(e, t) {
		return e.__proto__ = t, e;
	}, gd(e, t);
}
function _d(e) {
	return _d = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(e) {
		return e.__proto__ || Object.getPrototypeOf(e);
	}, _d(e);
}
var vd = /*#__PURE__*/ function(e) {
	cd(n, e);
	var t = ld(n);
	function n(e, r) {
		var i;
		return sd(this, n), i = t.call(this, `Sheet not found: ${typeof e == "number" ? e + ". Sheet count: " + r.length : e + ". Available sheets: " + r.join(", ")}`), i.name = "SheetNotFoundError", i.sheet = e, i.sheets = r, i;
	}
	return id(n);
}(/*#__PURE__*/ fd(Error));
//#endregion
//#region node_modules/read-excel-file/modules/xlsx/parseSpreadsheetContents.js
function yd(e) {
	"@babel/helpers - typeof";
	return yd = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, yd(e);
}
function bd(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n) return (n = n.call(e)).next.bind(n);
	if (Array.isArray(e) || (n = xd(e)) || t && e && typeof e.length == "number") {
		n && (e = n);
		var r = 0;
		return function() {
			return r >= e.length ? { done: !0 } : {
				done: !1,
				value: e[r++]
			};
		};
	}
	throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function xd(e, t) {
	if (e) {
		if (typeof e == "string") return Sd(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Sd(e, t);
	}
}
function Sd(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function Cd(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function wd(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Cd(Object(n), !0).forEach(function(t) {
			Td(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Cd(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Td(e, t, n) {
	return t = Ed(t), t in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Ed(e) {
	var t = Dd(e, "string");
	return yd(t) === "symbol" ? t : String(t);
}
function Dd(e, t) {
	if (yd(e) !== "object" || e === null) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (yd(r) !== "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Od(e, t) {
	var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {}, r = Qu(t);
	return Rl("parse spreadsheet info and file paths"), Fd(Md(), r, e).then(function(t) {
		var i = t.spreadsheetInfo, a = t.filePaths;
		return Rl("parse \"shared strings\" and \"styles\""), Fd(Nd(a), r, e).then(function(t) {
			var o = t.sharedStrings, s = t.styles, c = n.sheets ? n.sheets.map(function(e) {
				return Ad(e, i.sheets);
			}) : i.sheets.map(function(e) {
				return e.relationId;
			});
			return Rl(`parse sheet${c.length === 1 ? "" : "s"} data`), Fd(Pd(a, c, {
				sharedStrings: o,
				styles: s,
				epoch1904: i.epoch1904,
				dateFormatDetectionCache: [],
				options: n
			}), r, e).then(function(e) {
				return Rl("end"), c.map(function(t) {
					return {
						sheet: jd(t, i.sheets),
						data: e[t]
					};
				});
			});
		});
	});
}
function kd(e, t, n, r) {
	return r && r.parseNumber || (r = wd(wd({}, r), {}, { parseNumber: null })), Od(t, n, r);
}
function Ad(e, t) {
	if (typeof e == "string") for (var n = bd(t), r; !(r = n()).done;) {
		var i = r.value;
		if (i.name === e) return i.relationId;
	}
	else if (e <= t.length) return t[e - 1].relationId;
	throw new vd(e, t.map(function(e) {
		return e.name;
	}));
}
function jd(e, t) {
	for (var n = bd(t), r; !(r = n()).done;) {
		var i = r.value;
		if (i.relationId === e) return i.name;
	}
	throw Error(`Sheet relation ID not found: ${e}`);
}
function Md() {
	return {
		"xl/_rels/workbook.xml.rels": {
			name: "filePaths",
			parse: Hl
		},
		"xl/workbook.xml": {
			name: "spreadsheetInfo",
			parse: Vl
		}
	};
}
function Nd(e) {
	var t = {};
	return Td(t, e.sharedStrings || "xl/sharedStrings.xml", {
		name: "sharedStrings",
		parse: $l,
		fallback: Promise.resolve([])
	}), Td(t, e.styles || "xl/styles.xml", {
		name: "styles",
		parse: Ql,
		fallback: {}
	}), t;
}
function Pd(e, t, n) {
	return Object.keys(e.sheets).filter(function(e) {
		return t.includes(e);
	}).reduce(function(t, r) {
		return wd(wd({}, t), {}, Td({}, e.sheets[r], {
			name: r,
			parse: function(e, t) {
				return ku(e, t, n);
			}
		}));
	}, {});
}
function Fd(e, t, n) {
	for (var r = {}, i = function() {
		var i = o[a], s = e[i];
		r[s.name] = t[i] === void 0 ? s.fallback === void 0 ? function() {
			throw new Hs(`"${i}" file not found inside the \`.xlsx\` file`);
		}() : s.fallback : s.parse(t[i], n);
	}, a = 0, o = Object.keys(e); a < o.length; a++) i();
	for (var s = [], c = function() {
		var e = u[l];
		td(r[e]) && s.push(r[e].then(function(t) {
			r[e] = t;
		}));
	}, l = 0, u = Object.keys(r); l < u.length; l++) c();
	return s.length > 0 ? Promise.all(s).then(function() {
		return r;
	}) : r;
}
//#endregion
//#region node_modules/read-excel-file/modules/export/readXlsxFileNode.js
function Id(e, t) {
	return Bl(e).then(function(e) {
		return kd(xs, Us, e, t);
	});
}
//#endregion
//#region electron/main/import/legacy_excel.ts
var Z = {
	codigo_parroquia: 0,
	tipo_libro: 1,
	num_libro: 2,
	folio: 3,
	numero_registro: 4,
	nombres: 6,
	apellido_paterno: 7,
	apellido_materno: 8,
	fecha_nacimiento: 9,
	fecha_nacimiento_aprox: 10,
	lugar_nacimiento: 11,
	fecha_sacramento: 12,
	fecha_sacramento_aprox: 13,
	lugar_matrimonio: 14,
	dni: 15,
	padre: 16,
	madre: 17,
	fecha_bautizo_novio: 20,
	fecha_bautizo_novio_aprox: 21,
	parroquia_bautizo_novio: 22,
	celebrante: 23,
	anotacion_marginal: 24,
	padrino: 25,
	madrina: 26,
	novia_nombres: 27,
	novia_apellido_paterno: 28,
	novia_apellido_materno: 29,
	novia_fecha_nacimiento: 30,
	novia_fecha_nacimiento_aprox: 31,
	novia_lugar_nacimiento: 32,
	novia_padre: 33,
	novia_madre: 34,
	novia_dni: 35,
	fecha_bautizo_novia: 36,
	fecha_bautizo_novia_aprox: 37,
	parroquia_bautizo_novia: 38,
	testigo_3: 39,
	testigo_4: 40,
	fecha_ingreso: 42
}, Ld = "feligres", Rd = "parroquialibros", zd = [
	"COD PARROQUIA",
	"TIPO LIBRO",
	"NUM LIBRO",
	"FOLIO",
	"NUMERO REGISTRO",
	null,
	"NOMBRES",
	"APELLIDO PATERNO",
	"APELLIDO MATERNO",
	"FECHA NACIMIENTO",
	"FECHA NAC APROX",
	"LUGAR NACIMIENTO",
	"FECHA DE SACRAMENTO",
	"FECHA SACRAMENTO APROX",
	"LUGAR DE MATRIMONIO",
	"DNI",
	"PADRE",
	"MADRE",
	null,
	null,
	"FECHA DE BAUTIZO NOVIO",
	"FECHA DE BAUTIZO NOVIO APROX",
	"PARROQUIA DE BAUTIZO",
	"CELEBRANTE",
	"ANOTACION MARGINAL",
	"PADRINO (TESTIGO 1)",
	"MADRINA (TESTIGO 2)",
	"NOMBRES DE LA NOVIA",
	"APELLIDO PATERNO NOVIA",
	"APELLIDO MATERNO NOVIA",
	"FECHA NACIMIENTO NOVIA",
	"FECHA NACIMIENTO NOVIA APROX",
	"LUGAR DE NACIMIENTO NOVIA",
	"PAPA DE LA NOVIA",
	"MAMA DE LA NOVIA",
	"DNI NOVIA",
	"FECHA BAUTIZO NOVIA",
	"FECHA BAUTIZO NOVIA APROX",
	"PARROQUIA DE BAUTIZO NOVIA",
	"TESTIGO 3",
	"TESTIGO 4",
	null,
	"FECHA INGRESO DATOS",
	"ULTIMA MODIFICACION",
	"ULTIMA IMPRESION"
], Bd = [
	"COD PARROQUIA",
	"TIPO DE LIBRO",
	"NUM LIBRO",
	"NOMBRE DE LIBRO",
	"RANGO DE AÑOS DEL LIBRO"
], Vd = {
	codigo_parroquia: 0,
	tipo_libro: 1,
	num_libro: 2,
	nombre_libro: 3
}, Hd = class extends Error {}, Ud = {
	B: "bautismo",
	C: "confirmacion",
	M: "matrimonio"
};
function Wd(e, t) {
	return `${e.trim().toUpperCase()}|${t.trim()}`;
}
function Q(e) {
	if (e == null) return null;
	let t = String(e).trim();
	return t === "" || /^-+$/.test(t) ? null : t;
}
function Gd(e) {
	return String(e).padStart(2, "0");
}
function Kd(e) {
	if (e instanceof Date && !Number.isNaN(e.getTime())) return `${e.getUTCFullYear()}-${Gd(e.getUTCMonth() + 1)}-${Gd(e.getUTCDate())}`;
	let t = Q(e);
	if (!t) return null;
	let n = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);
	if (n) return `${n[1]}-${n[2]}-${n[3]}`;
	let r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
	return r ? `${r[3]}-${Gd(Number(r[2]))}-${Gd(Number(r[1]))}` : null;
}
function qd(e) {
	let t = Kd(e);
	return t ? {
		date: t,
		text: null
	} : {
		date: null,
		text: Q(e)
	};
}
var Jd = [
	"PBRO",
	"P",
	"RP",
	"MONS",
	"FR",
	"FRAY",
	"HNO",
	"HNA",
	"PADRE",
	"DIAC",
	"OBISPO"
];
function Yd(e) {
	return /\.$/.test(e) ? !0 : Jd.includes(e.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase());
}
function Xd(e) {
	let t = Q(e);
	if (!t) return null;
	let n = t.split(/\s+/), r = null;
	return n.length > 1 && Yd(n[0]) && (r = n.shift()), n.length === 1 ? {
		titulo: r,
		nombre: n[0],
		apellido_paterno: "",
		apellido_materno: ""
	} : n.length === 2 ? {
		titulo: r,
		nombre: n[0],
		apellido_paterno: n[1],
		apellido_materno: ""
	} : {
		titulo: r,
		nombre: n.slice(0, -2).join(" "),
		apellido_paterno: n[n.length - 2],
		apellido_materno: n[n.length - 1]
	};
}
function Zd(e) {
	let t = e[Z.codigo_parroquia];
	return typeof t == "string" && !/^\d+$/.test(t.trim());
}
function Qd(e) {
	return String(e ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
}
function $d(e, t, n) {
	if (e.length === 0) throw new Hd(`La hoja "${t}" está vacía.`);
	let r = [];
	return e.forEach((e, i) => {
		if (e.length !== n.length) throw new Hd(`La hoja "${t}" debe tener ${n.length} columnas y tiene ${e.length}. El archivo no es el exportado por el sistema anterior.`);
		if (i === 0 && Zd(e)) {
			n.forEach((n, r) => {
				if (Qd(e[r]) !== Qd(n)) throw new Hd(`El encabezado de la hoja "${t}" no es el del sistema anterior: la columna ${r + 1} dice "${e[r] ?? ""}" y debería decir "${n ?? ""}".`);
			});
			return;
		}
		e.every((e) => Q(e) === null) || r.push({
			row: e,
			fila: i + 1
		});
	}), r;
}
function ef(e, t, n, r, i) {
	let a = Q(e[t]);
	if (!a || !/^\d+$/.test(a)) throw new Hd(`La fila ${r} de la hoja "${n}" no tiene un código de parroquia válido.`);
	if (i !== null && a !== i) throw new Hd(`El archivo trae partidas de más de una parroquia (códigos ${i} y ${a}). Debe ser el de una sola parroquia.`);
	return a;
}
function tf(e, t, n, r) {
	let i = String(e[t] ?? "").trim().toUpperCase();
	if (!Ud[i]) throw new Hd(`En la fila ${r} de la hoja "${n}" el tipo de libro no es B, C ni M: las columnas no son las del sistema anterior.`);
	return i;
}
function nf(e) {
	let t = /* @__PURE__ */ new Map(), n = null;
	for (let { row: r, fila: i } of $d(e, Rd, Bd)) {
		n = ef(r, Vd.codigo_parroquia, Rd, i, n);
		let e = tf(r, Vd.tipo_libro, Rd, i), a = Q(r[Vd.num_libro]);
		if (!a) throw new Hd(`La fila ${i} de la hoja "${Rd}" no tiene el número del libro.`);
		t.set(Wd(e, a), Q(r[Vd.nombre_libro]) ?? a);
	}
	return {
		codigo_parroquia: n,
		libros: t
	};
}
function rf(e, t) {
	let n = qd(e[t.fecha_nacimiento]), r = Q(e[t.fecha_aproximada]);
	return {
		dni: Q(e[t.dni]),
		nombres: Q(e[t.nombres]) ?? "",
		apellido_paterno: Q(e[t.apellido_paterno]) ?? "",
		apellido_materno: Q(e[t.apellido_materno]) ?? "",
		fecha_nacimiento: n.date,
		fecha_aproximada: r ?? n.text,
		lugar_nacimiento: Q(e[t.lugar_nacimiento]),
		padre: Q(e[t.padre]),
		madre: Q(e[t.madre])
	};
}
var af = {
	dni: Z.dni,
	nombres: Z.nombres,
	apellido_paterno: Z.apellido_paterno,
	apellido_materno: Z.apellido_materno,
	fecha_nacimiento: Z.fecha_nacimiento,
	fecha_aproximada: Z.fecha_nacimiento_aprox,
	lugar_nacimiento: Z.lugar_nacimiento,
	padre: Z.padre,
	madre: Z.madre
}, of = {
	dni: Z.novia_dni,
	nombres: Z.novia_nombres,
	apellido_paterno: Z.novia_apellido_paterno,
	apellido_materno: Z.novia_apellido_materno,
	fecha_nacimiento: Z.novia_fecha_nacimiento,
	fecha_aproximada: Z.novia_fecha_nacimiento_aprox,
	lugar_nacimiento: Z.novia_lugar_nacimiento,
	padre: Z.novia_padre,
	madre: Z.novia_madre
};
function sf(e, t) {
	let n = [], r = Q(e[Z.anotacion_marginal]);
	return r && r.toUpperCase() !== "NINGUNA" && n.push(r), n.push(...t), n.length === 0 ? null : n.join("\n");
}
function cf(e, t, n) {
	let r = String(e[Z.tipo_libro] ?? "").trim().toUpperCase(), i = Ud[r];
	if (!i) return {
		fila: t,
		motivo: "El tipo de libro no es B, C ni M."
	};
	let a = Q(e[Z.num_libro]), o = Q(e[Z.folio]), s = Q(e[Z.numero_registro]);
	if (!a || !o || !s) return {
		fila: t,
		motivo: "Falta el libro, el folio o el número de registro."
	};
	let c = n.get(Wd(r, a));
	if (!c) return {
		fila: t,
		motivo: `El libro ${r} ${a} no está en la hoja "${Rd}".`
	};
	let l = rf(e, af), u = [], d = qd(e[Z.fecha_sacramento]), f = Q(e[Z.fecha_sacramento_aprox]) ?? d.text;
	!d.date && f && u.push(`Fecha aproximada del sacramento: ${f}`);
	let p = [l], m = {
		padrino_1: Q(e[Z.padrino]),
		padrino_2: Q(e[Z.madrina])
	};
	if (i === "matrimonio") {
		let t = rf(e, of);
		p.push(t);
		let n = qd(e[Z.fecha_bautizo_novio]), r = qd(e[Z.fecha_bautizo_novia]), i = Q(e[Z.fecha_bautizo_novio_aprox]) ?? n.text, a = Q(e[Z.fecha_bautizo_novia_aprox]) ?? r.text;
		!n.date && i && u.push(`Fecha aproximada del bautizo del esposo: ${i}`), !r.date && a && u.push(`Fecha aproximada del bautizo de la esposa: ${a}`), m = {
			lugar: Q(e[Z.lugar_matrimonio]),
			testigo_1: Q(e[Z.padrino]),
			testigo_2: Q(e[Z.madrina]),
			testigo_3: Q(e[Z.testigo_3]),
			testigo_4: Q(e[Z.testigo_4]),
			conyuge_1_bautismo_parroquia: Q(e[Z.parroquia_bautizo_novio]),
			conyuge_1_bautismo_fecha: n.date,
			conyuge_2_bautismo_parroquia: Q(e[Z.parroquia_bautizo_novia]),
			conyuge_2_bautismo_fecha: r.date
		};
	}
	return {
		fila: t,
		codigo_parroquia: Q(e[Z.codigo_parroquia]),
		tipo: i,
		libro: c,
		folio: o,
		numero: s,
		fecha_emision: d.date,
		fecha_evento: d.date,
		anotaciones: sf(e, u),
		celebrante: Xd(e[Z.celebrante]),
		personas: p,
		detalle: m
	};
}
function lf(e) {
	return [
		e.tipo,
		e.libro,
		e.folio,
		e.numero
	].map((e) => e.trim().toUpperCase()).join("|");
}
function uf(e, t) {
	let n = [], r = [], i = /* @__PURE__ */ new Map(), a = $d(e, Ld, zd), o = t.codigo_parroquia;
	for (let { row: e, fila: t } of a) o = ef(e, Z.codigo_parroquia, Ld, t, o), tf(e, Z.tipo_libro, Ld, t);
	for (let { row: e, fila: o } of a) {
		let a = cf(e, o, t.libros);
		if ("motivo" in a) {
			r.push(a);
			continue;
		}
		let s = lf(a), c = i.get(s);
		if (c !== void 0) {
			r.push({
				fila: o,
				motivo: `Repite la partida de la fila ${c}.`
			});
			continue;
		}
		i.set(s, o), n.push(a);
	}
	return {
		partidas: n,
		errores: r
	};
}
function df(e, t) {
	let n = e.find((e) => e.sheet.trim().toLowerCase() === t);
	if (!n) throw new Hd(`El archivo no tiene la hoja "${t}". Debe ser el Excel exportado por el sistema anterior, sin cambios.`);
	return n.data;
}
function ff(e) {
	let t = nf(df(e, Rd));
	return uf(df(e, Ld), t);
}
//#endregion
//#region electron/main/controllers/legacy_import.ts
var pf = "Solo el administrador de la parroquia puede importar partidas.";
function mf(e) {
	if (e.role !== "admin_parroquia" || !e.parish_id) throw new R(pf, 403);
	return e.parish_id;
}
function hf(e) {
	return [
		e.nombres,
		e.apellido_paterno,
		e.apellido_materno
	].filter((e) => e).join(" ");
}
function gf(e, t, n) {
	let r = e.prepare("SELECT tipo, libro, folio, numero FROM sacramentos WHERE parroquia_id = ?").all(t), i = new Set(r.map(lf)), a = {
		nuevas: [],
		existentes: [],
		errores: n.errores
	};
	for (let e of n.partidas) {
		if (!i.has(lf(e))) {
			a.nuevas.push(e);
			continue;
		}
		a.existentes.push({
			fila: e.fila,
			tipo: e.tipo,
			libro: e.libro,
			folio: e.folio,
			numero: e.numero,
			nombre: e.personas.map(hf).join(" y ")
		});
	}
	return a;
}
function _f(e) {
	return e.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
}
function vf(e) {
	return _f([
		e.nombre,
		e.apellido_paterno,
		e.apellido_materno
	].filter((e) => e).join(" "));
}
function yf(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = e.prepare("SELECT id, nombre, apellido_paterno, apellido_materno FROM ministros WHERE parroquia_id = ?").all(n);
	for (let e of i) r.set(vf(e), e.id);
	let a = e.prepare("INSERT INTO ministros (client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno) VALUES (?, ?, ?, ?, ?, ?)");
	return (i) => {
		if (!i) return null;
		let o = vf(i), s = r.get(o);
		if (s !== void 0) return s;
		let c = crypto.randomUUID();
		ft(e, "ministro", c, null);
		let l = Number(a.run(c, n, i.titulo, i.nombre, i.apellido_paterno, i.apellido_materno).lastInsertRowid);
		return cr(e, t, "ministro", c, n, "creado", "Desde el Excel del sistema anterior"), r.set(o, l), l;
	};
}
function bf(e) {
	return {
		...e,
		cambios: []
	};
}
function xf(e, t, n, r, i) {
	let a = r.personas.map((t) => tt(e, n, bf(t))), o = {
		tipo: r.tipo,
		ministro_id: i,
		libro: r.libro,
		folio: r.folio,
		numero: r.numero,
		fecha_emision: r.fecha_emision,
		fecha_evento: r.fecha_evento,
		anotaciones: r.anotaciones
	}, s = crypto.randomUUID();
	ft(e, r.tipo, s, null);
	let c = jt(e, s, r.tipo, n, o);
	H(e, c, t.user_id, "importada", [], `Fila ${r.fila} del Excel del sistema anterior`);
	let l = r.detalle;
	if (r.tipo === "matrimonio") {
		e.prepare("INSERT INTO matrimonios\n				(sacramento_id, conyuge_1_id, conyuge_2_id, lugar, testigo_1, testigo_2, testigo_3, testigo_4,\n				 conyuge_1_bautismo_parroquia, conyuge_1_bautismo_fecha, conyuge_2_bautismo_parroquia, conyuge_2_bautismo_fecha)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(c, a[0], a[1], l.lugar, l.testigo_1, l.testigo_2, l.testigo_3, l.testigo_4, l.conyuge_1_bautismo_parroquia, l.conyuge_1_bautismo_fecha, l.conyuge_2_bautismo_parroquia, l.conyuge_2_bautismo_fecha);
		return;
	}
	e.prepare(`INSERT INTO ${xt(r.tipo)} (sacramento_id, persona_id, padrino_1, padrino_2) VALUES (?, ?, ?, ?)`).run(c, a[0], l.padrino_1, l.padrino_2);
}
function Sf(e, t, n) {
	let r = mf(t);
	return e.transaction(() => {
		let i = gf(e, r, {
			partidas: n,
			errores: []
		}), a = yf(e, t, r);
		for (let n of i.nuevas) xf(e, t, r, n, a(n.celebrante));
		return {
			importadas: i.nuevas.length,
			omitidas: i.existentes.length
		};
	})();
}
var Cf = null;
async function wf(e) {
	let t;
	try {
		t = await Id(e);
	} catch {
		throw new R("No se pudo leer el archivo. Verifique que sea un Excel (.xlsx) exportado del sistema anterior.", 400);
	}
	try {
		return ff(t);
	} catch (e) {
		throw e instanceof Hd ? new R(e.message, 400) : e;
	}
}
function Tf(e, t) {
	let n = {
		bautismo: 0,
		confirmacion: 0,
		matrimonio: 0
	};
	for (let e of t.nuevas) n[e.tipo] += 1;
	let r = /* @__PURE__ */ new Set();
	for (let e of [...t.nuevas]) e.codigo_parroquia && r.add(e.codigo_parroquia);
	return {
		archivo: e,
		codigos_parroquia: [...r],
		total: t.nuevas.length + t.existentes.length,
		nuevas: t.nuevas.length,
		por_tipo: n,
		existentes: t.existentes,
		errores: t.errores
	};
}
var Ef = {
	"legacyImport.preview": async (e, { db: n, session: i }) => {
		let a = mf(i), o = t.getFocusedWindow(), s = {
			title: "Elegir el Excel del sistema anterior",
			properties: ["openFile"],
			filters: [{
				name: "Excel",
				extensions: ["xlsx"]
			}]
		}, c = o ? await r.showOpenDialog(o, s) : await r.showOpenDialog(s);
		if (c.canceled || c.filePaths.length === 0) return { cancelado: !0 };
		let l = c.filePaths[0], u = gf(n, a, await wf(l));
		return Cf = {
			token: crypto.randomUUID(),
			parish_id: a,
			records: u.nuevas
		}, {
			cancelado: !1,
			token: Cf.token,
			...Tf(l.split(/[\\/]/).pop() ?? l, u)
		};
	},
	"legacyImport.confirm": (e, { db: t, session: n }) => {
		if (!Cf || e?.token !== Cf.token || Cf.parish_id !== n.parish_id) throw new R("Vuelva a elegir el archivo: la vista previa ya no es válida.", 409);
		let r = Cf.records;
		return Cf = null, Sf(t, n, r);
	}
}, Df = "Ministro no encontrado.", Of = {
	nombres: "nombre",
	apellido_paterno: "apellido_paterno",
	apellido_materno: "apellido_materno"
};
function kf(e) {
	let t = z(e?.nombre);
	if (!t) throw new R("El nombre del ministro es requerido.", 400);
	return {
		titulo: z(e.titulo),
		nombre: t,
		apellido_paterno: z(e.apellido_paterno) ?? "",
		apellido_materno: z(e.apellido_materno) ?? ""
	};
}
function Af(e, t, n) {
	let r = e.prepare("SELECT parroquia_id FROM ministros WHERE id = ?").get(n);
	if (!r) throw new R(Df, 404);
	Ze(t, r.parroquia_id, "No tiene permiso para modificar ministros de otra parroquia.", "Solo el administrador de la parroquia puede modificar ministros.");
}
function jf(e, t) {
	let n = e.prepare("SELECT client_id, version FROM ministros WHERE id = ?").get(t);
	ft(e, "ministro", n.client_id, n.version);
}
function Mf(e, t) {
	let n = [], r = [];
	t.nombres && (n.push("nombre LIKE ?"), r.push(`%${t.nombres}%`)), t.apellido_paterno && (n.push("apellido_paterno LIKE ?"), r.push(`%${t.apellido_paterno}%`)), t.apellido_materno && (n.push("apellido_materno LIKE ?"), r.push(`%${t.apellido_materno}%`));
	let i = (z(t.texto) ?? "").split(/\s+/).filter(Boolean);
	for (let e of i) n.push("(COALESCE(titulo, '') || ' ' || nombre || ' ' || apellido_paterno || ' ' || apellido_materno) LIKE ?"), r.push(`%${e}%`);
	Number.isInteger(t.parroquia_id) && (n.push("parroquia_id = ?"), r.push(t.parroquia_id));
	let a = "";
	n.length > 0 && (a = "WHERE " + n.join(" AND "));
	let o = De(t, e.prepare(`SELECT COUNT(*) AS total FROM ministros ${a}`).get(...r).total), s = Of[t.orden ?? "nombres"] ?? Of.nombres;
	return {
		resultados: e.prepare(`SELECT id FROM ministros ${a}
			 ORDER BY ${s} ${Oe(t)}, id
			 LIMIT ? OFFSET ?`).pluck().all(...r, 20, o.offset).map((t) => gt(e, t)),
		total_paginas: o.total_pages
	};
}
function Nf(e, t, n) {
	let r = Je(t), i = kf(n), a = crypto.randomUUID();
	return e.transaction(() => {
		ft(e, "ministro", a, null);
		let n = e.prepare("INSERT INTO ministros (client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno) VALUES (?, ?, ?, ?, ?, ?)").run(a, r, i.titulo, i.nombre, i.apellido_paterno, i.apellido_materno);
		return cr(e, t, "ministro", a, r, "creado"), Number(n.lastInsertRowid);
	})();
}
function Pf(e, t, n) {
	let r = B(n?.id, Df);
	Af(e, t, r);
	let i = kf(n), a = e.prepare("SELECT client_id, parroquia_id, titulo, nombre, apellido_paterno, apellido_materno FROM ministros WHERE id = ?").get(r), o = sr([
		{
			label: "Título",
			before: a.titulo,
			after: i.titulo
		},
		{
			label: "Nombre",
			before: a.nombre,
			after: i.nombre
		},
		{
			label: "Apellido paterno",
			before: a.apellido_paterno,
			after: i.apellido_paterno
		},
		{
			label: "Apellido materno",
			before: a.apellido_materno,
			after: i.apellido_materno
		}
	]);
	e.transaction(() => {
		jf(e, r), e.prepare("UPDATE ministros SET titulo = ?, nombre = ?, apellido_paterno = ?, apellido_materno = ? WHERE id = ?").run(i.titulo, i.nombre, i.apellido_paterno, i.apellido_materno, r), o && cr(e, t, "ministro", a.client_id, a.parroquia_id, "editado", o);
	})();
}
function Ff(e, t, n) {
	Af(e, t, n);
	let r = e.prepare("SELECT client_id, parroquia_id, activo FROM ministros WHERE id = ?").get(n);
	e.transaction(() => {
		jf(e, n), e.prepare("UPDATE ministros SET activo = NOT activo WHERE id = ?").run(n), cr(e, t, "ministro", r.client_id, r.parroquia_id, r.activo === 1 ? "deshabilitado" : "habilitado");
	})();
}
var If = {
	"ministers.search": (e, { db: t }) => Mf(t, e),
	"ministers.create": (e, { db: t, session: n }) => ({ id: Nf(t, n, e) }),
	"ministers.update": (e, { db: t, session: n }) => (Pf(t, n, e), { success: !0 }),
	"ministers.toggleActive": (e, { db: t, session: n }) => (Ff(t, n, B(e.id, Df)), { success: !0 })
}, Lf = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
function Rf(e) {
	return e.prepare("SELECT id, nombre, ubicacion FROM parroquias WHERE activa = 1 ORDER BY nombre ASC").all();
}
function zf(e, t) {
	return s.join(e, Te.logos_folder, `parroquia-${t}.txt`);
}
function Bf(e, t) {
	try {
		return f(zf(e, t), "utf8");
	} catch {
		return null;
	}
}
function Vf(e, t, n, r) {
	Ze(t, n, "Solo puede cambiar el logo de su propia parroquia.", "Solo el administrador de la parroquia puede cambiar el logo.");
	let i = zf(e, n);
	if (r === null) {
		h(i, { force: !0 });
		return;
	}
	if (typeof r != "string" || r.length > 4e5 || !Lf.test(r)) throw new R("El logo debe ser una imagen PNG, JPG o WEBP de hasta 300 KB.", 400);
	d(s.dirname(i), { recursive: !0 });
	let a = `${i}.tmp`;
	_(a, r, "utf8"), m(a, i);
}
var Hf = {
	"parishes.list": (e, { db: t }) => ({ parroquias: Rf(t) }),
	"parishes.logo": (e, { user_data_folder: t }) => ({ logo: Bf(t, B(e.parroquia_id)) }),
	"parishes.saveLogo": (e, { session: t, user_data_folder: n }) => (Vf(n, t, B(e.parroquia_id), e.logo), { success: !0 })
}, Uf = { "app.server": () => ({ servidor: ai() }) }, Wf = new Intl.Collator("es", {
	sensitivity: "base",
	numeric: !0
}).compare;
function Gf(e, t, n) {
	if (!bt(t)) throw new R("Tipo de sacramento no válido.", 404);
	if (!Number.isInteger(n) || n <= 0) throw new R("Debe especificar la parroquia.", 400);
	Xe(e, n, "No tiene permiso para imprimir el índice de otra parroquia.");
}
function Kf(e, t, n, r) {
	return Gf(t, n, r), e.prepare(`SELECT s.libro FROM sacramentos s
			 WHERE s.tipo = ? AND s.parroquia_id = ? AND s.estado = 'vigente'
			 GROUP BY s.libro
			 ORDER BY ${vt("s")} DESC, ${yt("s.libro")} DESC, s.libro DESC`).pluck().all(n, r);
}
function qf(e, t, n) {
	return e.prepare("SELECT c1.nombres, c1.apellido_paterno, c1.apellido_materno,\n				c2.nombres AS conyuge_nombres, c2.apellido_paterno AS conyuge_apellido_paterno, c2.apellido_materno AS conyuge_apellido_materno,\n				s.libro, s.folio, s.numero\n			 FROM matrimonios m\n			 JOIN sacramentos s ON s.id = m.sacramento_id\n			 JOIN personas c1 ON c1.id = m.conyuge_1_id\n			 JOIN personas c2 ON c2.id = m.conyuge_2_id\n			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND (? IS NULL OR s.libro = ?)").all(t, n, n).map((e) => ({
		nombres: e.nombres,
		apellido_paterno: e.apellido_paterno,
		apellido_materno: e.apellido_materno,
		conyuge: {
			nombres: e.conyuge_nombres,
			apellido_paterno: e.conyuge_apellido_paterno,
			apellido_materno: e.conyuge_apellido_materno
		},
		libro: e.libro,
		folio: e.folio,
		numero: e.numero
	}));
}
function Jf(e, t, n, r) {
	return e.prepare(`SELECT pe.nombres, pe.apellido_paterno, pe.apellido_materno, s.libro, s.folio, s.numero
			 FROM (${Ct(t)}) sub
			 JOIN sacramentos s ON s.id = sub.sacramento_id
			 JOIN personas pe ON pe.id = sub.persona_id
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND (? IS NULL OR s.libro = ?)`).all(n, r, r);
}
function Yf(e, t, n, r, i) {
	Gf(t, n, r);
	let a;
	return a = n === "matrimonio" ? qf(e, r, i) : Jf(e, n, r, i), a.sort((e, t) => Wf(e.apellido_paterno, t.apellido_paterno) || Wf(e.apellido_materno, t.apellido_materno) || Wf(e.nombres, t.nombres) || Wf(e.libro, t.libro) || Wf(e.folio, t.folio) || Wf(e.numero, t.numero));
}
var Xf = {
	"sacramentIndex.books": (e, { db: t, session: n }) => ({ libros: Kf(t, n, e.tipo, e.parroquia_id) }),
	"sacramentIndex.entries": (e, { db: t, session: n }) => ({ entradas: Yf(t, n, e.tipo, e.parroquia_id, e.libro) })
}, Zf = [
	"nombres",
	"apellido_paterno",
	"apellido_materno"
];
function Qf(e) {
	if (!bt(e)) throw new R("Tipo de sacramento inválido.", 400);
	return e;
}
var $f = /^\d{4}-\d{2}-\d{2}$/, ep = /^\d+$/;
function tp(e, t, n, r) {
	let i = z(n);
	if (!i) return;
	e.push(`(${r})`);
	let a = r.split("?").length - 1;
	for (let e = 0; e < a; e++) t.push(`%${i}%`);
}
function np(e, t, n) {
	if (!e || typeof e != "object") return null;
	let { operador: r, valor: i, hasta: a } = e, o = z(i), s = z(a);
	if (!o || n === "fecha" && !$f.test(o)) return null;
	if (r === "=") return n === "fecha" ? {
		sql: `${t} = ?`,
		values: [o]
	} : {
		sql: `${t} = ? COLLATE NOCASE`,
		values: [o]
	};
	let c = [];
	if (r === "desde") c.push([">=", o]);
	else if (r === "hasta") c.push(["<=", o]);
	else if (r === "entre") c.push([">=", o]), s && (n === "registro" || $f.test(s)) && c.push(["<=", s]);
	else return null;
	let l = c.map(([e]) => e), u = c.map(([, e]) => e);
	return n === "fecha" ? {
		sql: l.map((e) => `${t} ${e} ?`).join(" AND "),
		values: u
	} : u.every((e) => ep.test(e)) ? {
		sql: `${t} <> '' AND ${t} NOT GLOB '*[^0-9]*' AND ${l.map((e) => `CAST(${t} AS INTEGER) ${e} ?`).join(" AND ")}`,
		values: u.map((e) => Number(e))
	} : {
		sql: l.map((e) => `${t} ${e} ? COLLATE NOCASE`).join(" AND "),
		values: u
	};
}
function rp(e, t, n, r, i) {
	let a = [];
	for (let e of r) {
		let t = np(n, e, i);
		if (!t) return;
		a.push(t);
	}
	e.push(`(${a.map((e) => `(${e.sql})`).join(" OR ")})`);
	for (let e of a) t.push(...e.values);
}
function ip(e, t, n, r, i) {
	for (let t of [
		"libro",
		"folio",
		"numero"
	]) rp(r, i, e[t], [`TRIM(s.${t})`], "registro");
	rp(r, i, e.fecha_evento, ["s.fecha_evento"], "fecha"), rp(r, i, e.fecha_nacimiento, n.map((e) => `${e}.fecha_nacimiento`), "fecha"), rp(r, i, e.fecha_cambio, ["date(s.created_at, 'localtime')", "date(s.updated_at, 'localtime')"], "fecha"), tp(r, i, e.celebrante, "EXISTS (SELECT 1 FROM ministros mi WHERE mi.id = s.ministro_id\n			AND (COALESCE(mi.titulo, '') || ' ' || mi.nombre || ' ' || mi.apellido_paterno || ' ' || mi.apellido_materno) LIKE ?)");
	for (let t of [
		"padre",
		"madre",
		"dni"
	]) tp(r, i, e[t], n.map((e) => `${e}.${t} LIKE ?`).join(" OR "));
	t === "matrimonio" ? tp(r, i, e.padrino, "m.testigo_1 LIKE ? OR m.testigo_2 LIKE ? OR m.testigo_3 LIKE ? OR m.testigo_4 LIKE ?") : tp(r, i, e.padrino, "sub.padrino_1 LIKE ? OR sub.padrino_2 LIKE ?"), (e.estado === "vigente" || e.estado === "anulado") && (r.push("s.estado = ?"), i.push(e.estado)), e.con_anotaciones === !0 ? r.push("TRIM(COALESCE(s.anotaciones, '')) <> ''") : e.con_anotaciones === !1 && r.push("TRIM(COALESCE(s.anotaciones, '')) = ''");
}
function ap(e, t, n) {
	let r = [], i = [], a = [];
	Array.isArray(e.parroquias) && (a = e.parroquias.filter((e) => Number.isInteger(e))), a.length > 0 ? (r.push(`s.parroquia_id IN (${a.map(() => "?").join(", ")})`), i.push(...a)) : Number.isInteger(e.parroquia_id) && (r.push("s.parroquia_id = ?"), i.push(e.parroquia_id));
	for (let t of Zf) {
		let a = e[t];
		if (a) {
			r.push(`(${n.map((e) => at(e, t)).join(" OR ")})`);
			for (let e = 0; e < n.length; e++) i.push(`%${a}%`, `%${a}%`);
		}
	}
	ip(e, t, n, r, i);
	let o = "";
	return r.length > 0 && (o = "WHERE " + r.join(" AND ")), {
		where: o,
		values: i
	};
}
function op(e, t) {
	let n = Oe(e);
	return e.orden === "nombres" || e.orden === "apellido_paterno" || e.orden === "apellido_materno" ? `${t}.${e.orden} ${n}` : `${vt("s")} ${n}, ${yt("s.libro")} ${n}, s.libro ${n},
		CAST(s.folio AS INTEGER) ${n}, s.folio ${n},
		CAST(s.numero AS INTEGER) ${n}, s.numero ${n}`;
}
function sp(e, t, n) {
	let r = `FROM ${xt(t)} sub
		JOIN sacramentos s ON s.id = sub.sacramento_id
		JOIN personas pe ON pe.id = sub.persona_id`, i = ["pe"];
	t === "matrimonio" && (r = "FROM matrimonios m\n			JOIN sacramentos s ON s.id = m.sacramento_id\n			JOIN personas c1 ON c1.id = m.conyuge_1_id\n			JOIN personas c2 ON c2.id = m.conyuge_2_id", i = ["c1", "c2"]);
	let { where: a, values: o } = ap(n, t, i), s = De(n, e.prepare(`SELECT COUNT(*) AS total ${r} ${a}`).get(...o).total);
	return {
		resultados: e.prepare(`SELECT s.id ${r} ${a}
			 ORDER BY ${op(n, i[0])}, s.id
			 LIMIT ? OFFSET ?`).pluck().all(...o, 20, s.offset).map((t) => Lt(e, t)),
		total_paginas: s.total_pages
	};
}
function cp(e, t) {
	let n = z(e?.sacramento?.anotaciones);
	if (n !== null && n !== t && n.length > 875) throw new R("La anotación marginal puede tener hasta 875 caracteres, para que entre en la impresión.", 400);
}
function lp(e, t, n) {
	let r = Qf(n?.sacramento?.tipo), i = Je(t);
	Bt(n), cp(n, null);
	let a = t.role === "usuario";
	return e.transaction(() => {
		let o = Wt(e, i, n, !a), s = crypto.randomUUID();
		ft(e, r, s, null);
		let c = jt(e, s, r, i, n.sacramento);
		Kt(e, c, n, o.map((e) => e.id)), H(e, c, t.user_id, "registrada");
		let l = Gt(o);
		if (l.length === 0) return c;
		if (a) {
			let n = l.map((e) => ({
				...e,
				tipo: "nota_marginal"
			}));
			return Fe(e, c, t.user_id, n), H(e, c, t.user_id, "cambio_pedido", n), c;
		}
		for (let n of o) it(e, t, n.id, c, n.corrections);
		return H(e, c, t.user_id, "correccion", l), c;
	})();
}
function up(e, t, n) {
	let r = B(n.sacramento?.id);
	kt(e, t, r, n.sacramento.tipo);
	let i = Lt(e, r);
	e.transaction(() => {
		Vt(e, r);
		let a = Jt(e, t, i, n);
		a.fields.length > 0 && H(e, r, t.user_id, "editada", a.fields), a.corrections.length > 0 && H(e, r, t.user_id, "correccion", a.corrections), sn(e, t, r, n);
	})();
}
function dp(e, t, n) {
	Qf(n?.sacramento?.tipo);
	let r = B(n.sacramento?.id);
	cp(n, e.prepare("SELECT anotaciones FROM sacramentos WHERE id = ?").pluck().get(r) ?? null), t.role === "usuario" ? tn(e, t, n) : up(e, t, n);
}
function fp(e, t, n, r) {
	let i = e.prepare("SELECT tipo, estado FROM sacramentos WHERE id = ?").get(n);
	if (!i) throw new R(Nt, 404);
	if (kt(e, t, n, i.tipo), i.estado === "anulado") throw new R("La partida ya está anulada.", 400);
	let a = z(r);
	if (!a) throw new R("El motivo de anulación es requerido.", 400);
	e.transaction(() => {
		Vt(e, n), e.prepare("UPDATE sacramentos\n			 SET estado = 'anulado', anulado_por_usuario_id = ?, anulado_en = ?, motivo_anulacion = ?\n			 WHERE id = ?").run(t.user_id, (/* @__PURE__ */ new Date()).toISOString(), a, n), H(e, n, t.user_id, "anulada", [], a);
	})();
}
function pp(e, t, n, r) {
	let i = e.prepare("SELECT tipo, estado FROM sacramentos WHERE id = ?").get(n);
	if (!i) throw new R(Nt, 404);
	if (kt(e, t, n, i.tipo), i.estado !== "anulado") throw new R("La partida no está anulada.", 400);
	let a = z(r);
	if (!a) throw new R("El motivo para rehabilitar la partida es requerido.", 400);
	e.transaction(() => {
		Vt(e, n), e.prepare("UPDATE sacramentos\n			 SET estado = 'vigente', anulado_por_usuario_id = NULL, anulado_en = NULL, motivo_anulacion = NULL\n			 WHERE id = ?").run(n), H(e, n, t.user_id, "rehabilitada", [], a);
	})();
}
function mp(e, t, n) {
	if (t.role === "usuario") throw new R("Solo un administrador puede ver el historial de una partida.", 403);
	return Xe(t, Lt(e, n).sacramento.parroquia_id, "Solo puede ver el historial de las partidas de su parroquia."), He(e, n);
}
var hp = {
	"sacraments.search": (e, { db: t }) => sp(t, Qf(e.tipo), e),
	"sacraments.get": (e, { db: t }) => Lt(t, B(e.id)),
	"sacraments.create": (e, { db: t, session: n }) => ({ id: lp(t, n, e) }),
	"sacraments.update": (e, { db: t, session: n }) => (dp(t, n, e), { success: !0 }),
	"sacraments.annul": (e, { db: t, session: n }) => (fp(t, n, B(e.id), e.motivo_anulacion), { success: !0 }),
	"sacraments.restore": (e, { db: t, session: n }) => (pp(t, n, B(e.id), e.motivo), { success: !0 }),
	"sacraments.history": (e, { db: t, session: n }) => ({ historial: mp(t, n, B(e.id)) })
}, gp = [
	"bautismo",
	"confirmacion",
	"matrimonio"
], _p = 10, vp = 8, $ = "COALESCE(s.fecha_evento, s.fecha_emision)", yp = `${$} GLOB '[0-9][0-9][0-9][0-9]*'`, bp = `${$} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]*'`, xp = `${$} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]*'`, Sp = [
	{
		label: "0 a 1 año",
		to: 1
	},
	{
		label: "2 a 7 años",
		to: 7
	},
	{
		label: "8 a 12 años",
		to: 12
	},
	{
		label: "13 a 25 años",
		to: 25
	},
	{
		label: "26 a 50 años",
		to: 50
	},
	{
		label: "Más de 50 años",
		to: Infinity
	}
], Cp = {
	bautismo: Sp,
	confirmacion: Sp,
	matrimonio: [
		{
			label: "18 años o menos",
			to: 18
		},
		{
			label: "19 a 30 años",
			to: 30
		},
		{
			label: "31 a 40 años",
			to: 40
		},
		{
			label: "41 a 50 años",
			to: 50
		},
		{
			label: "51 a 60 años",
			to: 60
		},
		{
			label: "Más de 60 años",
			to: Infinity
		}
	]
};
function wp() {
	return {
		bautismo: 0,
		confirmacion: 0,
		matrimonio: 0
	};
}
function Tp(e) {
	return String(e).padStart(2, "0");
}
var Ep = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/;
function Dp(e, t) {
	let [, , n, r] = e, [, , i, a] = t;
	return !n || !i ? null : i === n ? !r || !a ? null : a >= r : i > n;
}
function Op(e, t) {
	let n = Ep.exec(e ?? ""), r = Ep.exec(t);
	if (!n || !r || n[0] !== e) return null;
	let i = Dp(n, r);
	if (i === null) return null;
	let a = Number(r[1]) - Number(n[1]);
	return i || --a, a < 0 || a > 130 ? null : a;
}
function kp(e, t, n, r = /* @__PURE__ */ new Date()) {
	let i = r.getFullYear(), a = Tp(r.getMonth() + 1), o = `${a}-${Tp(r.getDate())}`, s = e.prepare(`SELECT DISTINCT CAST(substr(${$}, 1, 4) AS INTEGER) AS year
			 FROM sacramentos s
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${yp}`).pluck().all(t), c = Math.min(...s, i), l = Math.max(...s, i), u = [];
	for (let e = l; e >= c; e--) u.push(e);
	let d = i;
	u.includes(n) && (d = n);
	let f = d === i, p = (n, ...r) => {
		let i = wp(), a = e.prepare(`SELECT s.tipo, COUNT(*) AS total
				 FROM sacramentos s
				 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${n}
				 GROUP BY s.tipo`).all(t, ...r);
		for (let e of a) i[e.tipo] = e.total;
		return i;
	}, m = `${yp} AND substr(${$}, 1, 4) = ?`, h = f ? p(`${xp} AND substr(${$}, 1, 10) BETWEEN ? AND ?`, `${d - 1}-01-01`, `${d - 1}-${o}`) : p(m, String(d - 1)), g = p(m, String(d)), _ = p(`substr(${$}, 1, 7) = ?`, `${i}-${a}`), v = p(yp), y = {};
	for (let e of gp) y[e] = {
		anio: g[e],
		anterior: h[e],
		mes: _[e],
		historico: v[e]
	};
	let b = [];
	for (let e = 1; e <= 12; e++) b.push({
		mes: e,
		...wp()
	});
	let x = e.prepare(`SELECT s.tipo, CAST(substr(${$}, 6, 2) AS INTEGER) AS mes, COUNT(*) AS total
			 FROM sacramentos s
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${bp} AND substr(${$}, 1, 4) = ?
			 GROUP BY s.tipo, mes`).all(t, String(d));
	for (let e of x) b[e.mes - 1] && (b[e.mes - 1][e.tipo] = e.total);
	let ee = Math.max(Math.min(...u), d - _p + 1), S = [];
	for (let e = ee; e <= d; e++) S.push({
		anio: e,
		...wp()
	});
	let C = e.prepare(`SELECT s.tipo, CAST(substr(${$}, 1, 4) AS INTEGER) AS anio, COUNT(*) AS total
			 FROM sacramentos s
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${yp}
			 GROUP BY s.tipo, anio`).all(t);
	for (let e of C) {
		let t = S.find((t) => t.anio === e.anio);
		t && (t[e.tipo] = e.total);
	}
	let w = e.prepare(`SELECT s.tipo, ${$} AS fecha, pe.fecha_nacimiento
			 FROM (${wt}) sub
			 JOIN sacramentos s ON s.id = sub.sacramento_id
			 JOIN personas pe ON pe.id = sub.persona_id
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${yp} AND substr(${$}, 1, 4) = ?`).all(t, String(d)), T = {};
	for (let e of gp) {
		let t = Cp[e].map(() => 0), n = 0, r = 0, i = 0;
		for (let a of w) {
			if (a.tipo !== e) continue;
			let o = Op(a.fecha_nacimiento, a.fecha);
			if (o === null) {
				i += 1;
				continue;
			}
			let s = Cp[e].findIndex((e) => o <= e.to);
			t[s] += 1, n += o, r += 1;
		}
		let a = null;
		r > 0 && (a = Math.round(n / r * 10) / 10), T[e] = {
			bandas: t,
			sinDato: i,
			promedio: a
		};
	}
	let E = e.prepare(`SELECT min.nombre || ' ' || min.apellido_paterno || ' ' || min.apellido_materno AS nombre, COUNT(*) AS total
			 FROM sacramentos s
			 JOIN ministros min ON min.id = s.ministro_id
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND ${yp} AND substr(${$}, 1, 4) = ?
			 GROUP BY min.id
			 ORDER BY total DESC, nombre
			 LIMIT ?`).all(t, String(d), vp), D = e.prepare(`SELECT
				COALESCE(SUM(s.estado = 'anulado'), 0) AS anuladas,
				COALESCE(SUM(s.estado = 'vigente' AND EXISTS (SELECT 1 FROM cambios_persona c WHERE c.sacramento_id = s.id AND c.estado = 'aprobado')), 0) AS conCorrecciones
			 FROM sacramentos s
			 WHERE s.parroquia_id = ? AND ${yp} AND substr(${$}, 1, 4) = ?`).get(t, String(d));
	return {
		anios: u,
		anio: d,
		esAnioActual: f,
		totales: y,
		mensual: b,
		tendencia: S,
		bandasEdad: Object.fromEntries(gp.map((e) => [e, Cp[e].map((e) => e.label)])),
		edades: T,
		ministros: E,
		registro: D
	};
}
var Ap = { "statistics.get": (e, { db: t }) => kp(t, B(e.parroquia_id), e.anio) }, jp = {
	"sync.status": () => Qi(),
	"sync.run": async () => (await J(), Qi()),
	"sync.resolve": async (e) => (await na(e.entidad, e.client_id, e.eleccion), Qi()),
	"sync.conflictDetail": (e) => ta(e.entidad, e.client_id),
	"sync.dismissNotice": () => (ra(), { success: !0 })
}, Mp = /^[A-Za-z0-9._-]{3,50}$/;
function Np(e) {
	return e.length < 6 ? "La contraseña debe tener al menos 6 caracteres." : /\s/.test(e) ? "La contraseña no puede tener espacios." : null;
}
function Pp(e) {
	return ha.includes(e);
}
function Fp(e) {
	return e.rol === "admin_general" && e.parroquia_id !== null ? "Un administrador general no pertenece a ninguna parroquia." : e.rol !== "admin_general" && e.parroquia_id === null ? "Debe seleccionar una parroquia." : null;
}
function Ip(e, t, n) {
	return t.parroquia_id === e.parroquia_id ? t.otras_parroquias ? `Esta cuenta también trabaja en otras parroquias: solo el administrador general puede ${n}la.` : t.rol === "usuario" || t.rol === "admin_parroquia" && e.principal ? null : t.rol === "admin_parroquia" ? `Solo el administrador principal de la parroquia puede ${n} a otros administradores.` : "El administrador de una parroquia no gestiona administradores generales." : `Solo puede ${n} cuentas de su propia parroquia.`;
}
function Lp(e, t) {
	return e.rol === "admin_general" ? t.rol === "admin_general" && !e.principal ? "Solo el administrador principal puede crear administradores generales." : null : e.rol === "admin_parroquia" ? Ip(e, t, "crear") : "No tiene permiso para gestionar usuarios.";
}
function Rp(e, t) {
	return t.id === e.id ? null : e.rol === "admin_general" ? t.rol === "admin_general" && !e.principal ? "Solo el administrador principal puede modificar a otros administradores generales." : null : e.rol === "admin_parroquia" ? Ip(e, t, "modificar") : "No tiene permiso para gestionar usuarios.";
}
function zp(e) {
	return e.principal || e.principal_en_otra ? "No se puede deshabilitar al administrador principal: primero pase la marca de principal a otro administrador." : null;
}
function Bp(e, t) {
	return e.rol === "admin_general" ? t.rol === "admin_general" ? "Un administrador general no pertenece a ninguna parroquia." : null : "Solo el administrador general puede agregar o quitar parroquias de una cuenta.";
}
function Vp(e) {
	return e === "admin_general" || e === "admin_parroquia";
}
//#endregion
//#region electron/main/controllers/users.ts
var Hp = "Usuario no encontrado.", Up = "Agregar o quitar parroquias necesita conexión a internet: la cuenta tiene que estar en el servidor.", Wp = {
	nombres: "nombre",
	apellido_paterno: "apellido_paterno",
	apellido_materno: "apellido_materno"
}, Gp = {
	admin_general: "Administrador general",
	admin_parroquia: "Administrador de parroquia",
	usuario: "Usuario"
};
function Kp(e) {
	if (!Vp(e.role)) throw new R("Solo un administrador puede gestionar usuarios.", 403);
}
function qp(e, t) {
	return Wr(e, t.user_id, t.role, t.parish_id);
}
function Jp(e, t, n) {
	let r = Gr(e, n, t.parish_id);
	if (!r) throw new R(Hp, 404);
	return r;
}
function Yp(e, t, n) {
	return t === "admin_parroquia" ? +(e.prepare("SELECT 1 FROM membresias WHERE principal = 1 AND parroquia_id = ?").get(n) === void 0) : 0;
}
function Xp(e, t) {
	if (!e && !t) return;
	let n = Np(e);
	if (n) throw new R(n, 400);
}
function Zp(e) {
	let t = z(e?.nombre), n = z(e?.apellido_paterno);
	if (!t || !n) throw new R("Nombre y apellido paterno son requeridos.", 400);
	return {
		nombre: t,
		apellido_paterno: n,
		apellido_materno: z(e.apellido_materno) ?? ""
	};
}
function Qp(e, t, n) {
	e.prepare("UPDATE usuarios SET password_hash_pendiente = ? WHERE id = ?").run(n, t), e.prepare("INSERT INTO credenciales_locales (usuario_id, verificador) VALUES (?, ?)\n		 ON CONFLICT (usuario_id) DO UPDATE SET\n			verificador = excluded.verificador,\n			actualizado_en = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')").run(t, n);
}
function $p(e, t) {
	return e.prepare(`SELECT up.parroquia_id, ${Vr("p")} AS parroquia_nombre, up.rol, up.principal
			 FROM usuario_parroquias up
			 JOIN parroquias p ON p.id = up.parroquia_id
			 WHERE up.usuario_id = ?
			 ORDER BY p.nombre`).all(t);
}
function em(e, t, n) {
	Kp(t);
	let r = [], i = [], a = n.parroquia_id;
	t.role === "admin_parroquia" && (a = t.parish_id ?? -1);
	let o = "FROM usuarios u LEFT JOIN parroquias p ON p.id = u.parroquia_id", s = "u.rol, u.parroquia_id, u.principal";
	Number.isInteger(a) && (o = "FROM usuarios u JOIN membresias m ON m.usuario_id = u.id AND m.parroquia_id = ? LEFT JOIN parroquias p ON p.id = m.parroquia_id", s = "m.rol, m.parroquia_id, m.principal", i.push(a));
	for (let e of [
		"nombres",
		"apellido_paterno",
		"apellido_materno"
	]) {
		let t = n[e];
		t && (r.push(`u.${Wp[e]} LIKE ?`), i.push(`%${t}%`));
	}
	let c = "";
	r.length > 0 && (c = "WHERE " + r.join(" AND "));
	let l = De(n, e.prepare(`SELECT COUNT(*) AS total ${o} ${c}`).get(...i).total), u = Wp[n.orden ?? "nombres"] ?? Wp.nombres, d = e.prepare(`SELECT u.id, u.username, ${s}, u.parroquia_id AS parroquia_origen_id,
				u.nombre, u.apellido_paterno, u.apellido_materno, u.activo, ${Vr("p")} AS parroquia_nombre
			 ${o}
			 ${c}
			 ORDER BY u.${u} ${Oe(n)}, u.id
			 LIMIT ? OFFSET ?`).all(...i, 20, l.offset);
	for (let t of d) t.parroquias_adicionales = $p(e, t.id);
	return {
		resultados: d,
		total_paginas: l.total_pages
	};
}
async function tm(e, t, n) {
	Kp(t);
	let r = Zp(n), i = z(n?.username) ?? "", a = typeof n?.password == "string" ? n.password : "", o = n?.rol ?? "usuario";
	if (!Mp.test(i)) throw new R("El nombre de usuario debe tener entre 3 y 50 caracteres: letras, números, punto, guion o guion bajo.", 400);
	if (Xp(a, !0), !Pp(o)) throw new R("El rol no es válido.", 400);
	let s = null;
	o !== "admin_general" && (s = t.role === "admin_parroquia" ? t.parish_id : Number.isInteger(n.parroquia_id) ? n.parroquia_id : null);
	let c = {
		rol: o,
		parroquia_id: s
	}, l = Fp(c);
	if (l) throw new R(l, 400);
	let u = Lp(qp(e, t), c);
	if (u) throw new R(u, 403);
	if (s !== null && !e.prepare("SELECT 1 FROM parroquias WHERE id = ? AND activa = 1").get(s)) throw new R("La parroquia seleccionada no existe.", 400);
	if (e.prepare("SELECT 1 FROM usuarios WHERE username = ? COLLATE NOCASE").get(i)) throw new R("Ese nombre de usuario ya existe.", 409);
	let d = await Sn(a), f = crypto.randomUUID();
	return e.transaction(() => {
		let n = e.prepare("SELECT MIN(id) FROM usuarios").pluck().get(), a = Math.min(n ?? 0, 0) - 1;
		return ft(e, "usuario", f, null), e.prepare("INSERT INTO usuarios (id, client_id, parroquia_id, username, rol, nombre, apellido_paterno, apellido_materno, activo, principal)\n			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)").run(a, f, s, i, o, r.nombre, r.apellido_paterno, r.apellido_materno, Yp(e, o, s)), Qp(e, a, d), cr(e, t, "usuario", f, s, "creado", `${Gp[o]}: ${i}`), a;
	})();
}
function nm(e, t, n) {
	let r = z(n), i = e.prepare("SELECT username FROM usuarios WHERE id = ?").pluck().get(t);
	if (!r || r === i) return null;
	if (t > 0) throw new R("El nombre de usuario no se puede cambiar: la cuenta ya está en el servidor.", 400);
	if (!Mp.test(r)) throw new R("El nombre de usuario debe tener entre 3 y 50 caracteres: letras, números, punto, guion o guion bajo.", 400);
	if (e.prepare("SELECT 1 FROM usuarios WHERE username = ? COLLATE NOCASE AND id <> ?").get(r, t)) throw new R("Ese nombre de usuario ya existe.", 409);
	return r;
}
async function rm(e, t, n) {
	let r = pm(n?.id);
	r !== t.user_id && Kp(t);
	let i = Zp(n), a = typeof n.password == "string" ? n.password : "";
	Xp(a, !1);
	let o = Jp(e, t, r), s = Rp(qp(e, t), o);
	if (s) throw new R(s, 403);
	let c = a ? await Sn(a) : null, l = nm(e, r, n?.username), u = e.prepare("SELECT parroquia_id, username, nombre, apellido_paterno, apellido_materno FROM usuarios WHERE id = ?").get(r), d = sr([
		{
			label: "Nombre de usuario",
			before: u.username,
			after: l ?? u.username
		},
		{
			label: "Nombre",
			before: u.nombre,
			after: i.nombre
		},
		{
			label: "Apellido paterno",
			before: u.apellido_paterno,
			after: i.apellido_paterno
		},
		{
			label: "Apellido materno",
			before: u.apellido_materno,
			after: i.apellido_materno
		}
	]);
	e.transaction(() => {
		ft(e, "usuario", o.client_id, o.version), e.prepare("UPDATE usuarios SET nombre = ?, apellido_paterno = ?, apellido_materno = ? WHERE id = ?").run(i.nombre, i.apellido_paterno, i.apellido_materno, r), d && cr(e, t, "usuario", o.client_id, u.parroquia_id, "editado", d), c && (Qp(e, r, c), cr(e, t, "usuario", o.client_id, u.parroquia_id, "contrasena")), l && (e.prepare("UPDATE usuarios SET username = ? WHERE id = ?").run(l, r), e.prepare("UPDATE sync_cola SET estado = 'pendiente', motivo = NULL WHERE entidad = 'usuario' AND client_id = ? AND estado = 'rechazado'").run(o.client_id));
	})();
}
function im(e, t) {
	return e.prepare("SELECT username, nombre, apellido_paterno, apellido_materno FROM usuarios WHERE id = ?").get(t.user_id);
}
async function am(e, t, n) {
	let r = typeof n?.password_actual == "string" ? n.password_actual : "", i = e.prepare("SELECT verificador FROM credenciales_locales WHERE usuario_id = ?").pluck().get(t.user_id);
	if (!i || !await wn(r, i)) throw new R("La contraseña actual no es correcta.", 400);
	let a = e.prepare("SELECT rol, parroquia_id FROM usuarios WHERE id = ?").get(t.user_id);
	await rm(e, t, {
		id: t.user_id,
		username: "",
		rol: a.rol,
		parroquia_id: a.parroquia_id,
		nombre: n.nombre,
		apellido_paterno: n.apellido_paterno,
		apellido_materno: n.apellido_materno,
		password: n.password
	});
}
async function om(e, t, n) {
	if (await J(), Qi().modo !== "en-linea") throw new R("Cambiar los datos de su cuenta necesita conexión a internet.", 503);
	await am(e, t, n), await Zi(), await J();
	let r = e.prepare("SELECT password_hash_pendiente FROM usuarios WHERE id = ?").pluck().get(t.user_id);
	n.password && !r && Zr(n.password);
}
function sm(e, t, n) {
	if (Kp(t), n === t.user_id) throw new R("No puede deshabilitar su propia cuenta.", 400);
	let r = Jp(e, t, n), i = Rp(qp(e, t), r);
	if (i) throw new R(i, 403);
	let a = r.activo === 1 ? zp(r) : null;
	if (a) throw new R(a, 400);
	e.transaction(() => {
		ft(e, "usuario", r.client_id, r.version), e.prepare("UPDATE usuarios SET activo = NOT activo WHERE id = ?").run(n);
		let i = e.prepare("SELECT parroquia_id FROM usuarios WHERE id = ?").pluck().get(n);
		cr(e, t, "usuario", r.client_id, i, r.activo === 1 ? "deshabilitado" : "habilitado"), r.activo === 1 && e.prepare("DELETE FROM credenciales_locales WHERE usuario_id = ?").run(n);
	})();
}
async function cm(e, t, n, r) {
	if (typeof t != "string" || !e.prepare("SELECT 1 FROM usuarios WHERE username = ?").get(t)) throw new R(Hp, 404);
	await J();
	let i = e.prepare("SELECT id FROM usuarios WHERE username = ?").pluck().get(t), a = Jr()?.token;
	if (!a || i < 0) throw new R(n, 503);
	await r(i, a), await J();
}
async function lm(e, t, n, r = null) {
	Kp(t);
	let i = t.role === "admin_general" ? null : t.parish_id;
	Number.isInteger(r) && (i = r), await cm(e, n, "Pasar la marca de principal necesita conexión a internet: la cuenta tiene que estar en el servidor.", async (e, t) => {
		await q(`/api/users/${e}/make-principal`, {
			method: "PATCH",
			token: t,
			body: { parroquia_id: i }
		});
	});
}
function um(e, t, n, r) {
	let i = Jp(e, t, pm(n)), a = Bp(qp(e, t), i);
	if (a) throw new R(a, 403);
	if (!Number.isInteger(r)) throw new R("Debe seleccionar una parroquia.", 400);
	return {
		username: e.prepare("SELECT username FROM usuarios WHERE id = ?").pluck().get(i.id),
		parish_id: r
	};
}
async function dm(e, t, n, r, i) {
	let a = um(e, t, n, r);
	await cm(e, a.username, Up, async (e, t) => {
		await q(`/api/users/${e}/parishes/${a.parish_id}`, {
			method: "PUT",
			token: t,
			body: { rol: i }
		});
	});
}
async function fm(e, t, n, r) {
	let i = um(e, t, n, r);
	await cm(e, i.username, Up, async (e, t) => {
		await q(`/api/users/${e}/parishes/${i.parish_id}`, {
			method: "DELETE",
			token: t
		});
	});
}
function pm(e) {
	if (!Number.isInteger(e) || e === 0) throw new R(Hp, 404);
	return e;
}
var mm = {
	"users.search": (e, { db: t, session: n }) => em(t, n, e ?? {}),
	"users.create": async (e, { db: t, session: n }) => {
		let r = await tm(t, n, e);
		return J(), { id: r };
	},
	"users.update": async (e, { db: t, session: n }) => (await rm(t, n, e), J(), { success: !0 }),
	"users.toggleActive": (e, { db: t, session: n }) => (sm(t, n, pm(e?.id)), J(), { success: !0 }),
	"users.makePrincipal": async (e, { db: t, session: n }) => (await lm(t, n, e?.username, e?.parroquia_id ?? null), { success: !0 }),
	"users.setParish": async (e, { db: t, session: n }) => (await dm(t, n, e?.id, e?.parroquia_id, e?.rol), { success: !0 }),
	"users.removeParish": async (e, { db: t, session: n }) => (await fm(t, n, e?.id, e?.parroquia_id), { success: !0 }),
	"users.me": (e, { db: t, session: n }) => ({
		principal: Vp(n.role) && qp(t, n).principal,
		cuenta: im(t, n)
	}),
	"users.updateOwn": async (e, { db: t, session: n }) => (await om(t, n, e), { success: !0 })
};
//#endregion
//#region electron/main/utils/middleware.ts
async function hm(e, t, r, i) {
	if (Object.hasOwn(t, r)) return t[r](i);
	if (!Object.hasOwn(e, r)) throw new R("Operación no reconocida.", 404);
	let a = {
		session: qr(),
		db: W(),
		user_data_folder: n.getPath("userData")
	};
	return e[r](i, a);
}
function gm(e, t) {
	i.handle(zr, async (n, r, i) => {
		try {
			return {
				ok: !0,
				data: await hm(e, t, r, i)
			};
		} catch (e) {
			return e instanceof R ? {
				ok: !1,
				message: e.message,
				status: e.status
			} : (dn(`Error en ${r}:`, e), {
				ok: !1,
				message: "Ocurrió un error inesperado.",
				status: 500
			});
		}
	});
}
//#endregion
//#region electron/main/app.ts
function _m() {
	gm({
		...Wa,
		...Hf,
		...If,
		...hp,
		...ss,
		...Ap,
		...Xf,
		...jp,
		...mm,
		...ln,
		...Ef,
		...ro,
		...jo,
		...qo
	}, {
		...Ga,
		...no,
		...Mo,
		...Uf
	});
}
function vm() {
	i.handle("app:get-version", () => n.getVersion()), _m();
	try {
		nr();
	} catch (e) {
		dn("No se pudo abrir la base local:", e);
	}
	eo();
}
async function ym() {
	Wi();
	try {
		await ia(we);
	} catch (e) {
		dn("No se pudo sincronizar al cerrar:", e);
	}
}
function bm() {
	or();
}
//#endregion
//#region electron/main/index.ts
var xm = s.dirname(c(import.meta.url)), Sm = process.env.VITE_DEV_SERVER_URL, Cm = null, wm = !1;
function Tm() {
	if (Cm = new t({
		width: 1200,
		height: 800,
		webPreferences: {
			preload: s.join(xm, "index.mjs"),
			contextIsolation: !0,
			nodeIntegration: !1
		}
	}), process.env.PRELATURA_SECOND_SCREEN === "1") {
		let e = o.getAllDisplays().find((e) => e.id !== o.getPrimaryDisplay().id);
		e && Cm.setBounds(e.workArea);
	}
	Cm.maximize(), Sm ? (Cm.loadURL(Sm), Cm.webContents.openDevTools()) : Cm.loadFile(s.join(xm, "../dist/index.html")), Cm.on("closed", () => {
		Cm = null;
	});
}
n.whenReady().then(() => {
	vm(), Tm();
}), n.on("before-quit", (e) => {
	wm || (e.preventDefault(), wm = !0, ym().finally(() => n.quit()));
}), n.on("will-quit", bm), n.on("window-all-closed", () => {
	process.platform !== "darwin" && n.quit();
}), n.on("activate", () => {
	t.getAllWindows().length === 0 && Tm();
});
//#endregion
export {};
