import type { IndexEntry } from '../../../shared/models';
import type { SacramentType } from '../../../shared/sync';
import type { LocalDatabase } from '../db/database';
import { check_parish_read } from '../models/parish';
import { book_number_sql, book_start_sql, is_sacrament_type, people_of } from '../models/sacrament';
import type { Session } from '../models/session';
import { ServiceError } from '../utils/errors';
import type { Routes } from '../utils/middleware';

const compare_text = new Intl.Collator('es', { sensitivity: 'base', numeric: true }).compare;

function check_request(session: Session, type: unknown, parish_id: unknown): asserts type is SacramentType
{
	if (!is_sacrament_type(type))
		throw new ServiceError('Tipo de sacramento no válido.', 404);

	if (!Number.isInteger(parish_id) || (parish_id as number) <= 0)
		throw new ServiceError('Debe especificar la parroquia.', 400);

	check_parish_read(session, parish_id as number, 'No tiene permiso para imprimir el índice de otra parroquia.');
}

export function list_index_books(db: LocalDatabase, session: Session, type: unknown, parish_id: unknown): string[]
{
	check_request(session, type, parish_id);

	return db
		.prepare(
			`SELECT s.libro FROM sacramentos s
			 WHERE s.tipo = ? AND s.parroquia_id = ? AND s.estado = 'vigente'
			 GROUP BY s.libro
			 ORDER BY ${book_start_sql('s')} DESC, ${book_number_sql('s.libro')} DESC, s.libro DESC`,
		)
		.pluck()
		.all(type, parish_id) as string[];
}

function marriage_entries(db: LocalDatabase, parish_id: number, book: string | null): IndexEntry[]
{
	const rows = db
		.prepare(
			`SELECT c1.nombres, c1.apellido_paterno, c1.apellido_materno,
				c2.nombres AS conyuge_nombres, c2.apellido_paterno AS conyuge_apellido_paterno, c2.apellido_materno AS conyuge_apellido_materno,
				s.libro, s.folio, s.numero
			 FROM matrimonios m
			 JOIN sacramentos s ON s.id = m.sacramento_id
			 JOIN personas c1 ON c1.id = m.conyuge_1_id
			 JOIN personas c2 ON c2.id = m.conyuge_2_id
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND (? IS NULL OR s.libro = ?)`,
		)
		.all(parish_id, book, book) as (IndexEntry & { conyuge_nombres: string; conyuge_apellido_paterno: string; conyuge_apellido_materno: string })[];

	return rows.map((row) => ({
		nombres: row.nombres,
		apellido_paterno: row.apellido_paterno,
		apellido_materno: row.apellido_materno,
		conyuge: { nombres: row.conyuge_nombres, apellido_paterno: row.conyuge_apellido_paterno, apellido_materno: row.conyuge_apellido_materno },
		libro: row.libro,
		folio: row.folio,
		numero: row.numero,
	}));
}

function person_entries(db: LocalDatabase, type: SacramentType, parish_id: number, book: string | null): IndexEntry[]
{
	return db
		.prepare(
			`SELECT pe.nombres, pe.apellido_paterno, pe.apellido_materno, s.libro, s.folio, s.numero
			 FROM (${people_of(type)}) sub
			 JOIN sacramentos s ON s.id = sub.sacramento_id
			 JOIN personas pe ON pe.id = sub.persona_id
			 WHERE s.parroquia_id = ? AND s.estado = 'vigente' AND (? IS NULL OR s.libro = ?)`,
		)
		.all(parish_id, book, book) as IndexEntry[];
}

export function get_index_entries(db: LocalDatabase, session: Session, type: unknown, parish_id: unknown, book: string | null): IndexEntry[]
{
	check_request(session, type, parish_id);

	let entries: IndexEntry[];
	if (type === 'matrimonio')
		entries = marriage_entries(db, parish_id as number, book);
	else
		entries = person_entries(db, type, parish_id as number, book);

	return entries.sort((a, b) =>
		compare_text(a.apellido_paterno, b.apellido_paterno) ||
		compare_text(a.apellido_materno, b.apellido_materno) ||
		compare_text(a.nombres, b.nombres) ||
		compare_text(a.libro, b.libro) ||
		compare_text(a.folio, b.folio) ||
		compare_text(a.numero, b.numero));
}

export const sacrament_index_routes: Routes =
{
	'sacramentIndex.books': (payload: { tipo: unknown; parroquia_id: unknown }, { db, session }) =>
	{
		const books = list_index_books(db, session, payload.tipo, payload.parroquia_id);
		return { libros: books };
	},

	'sacramentIndex.entries': (payload: { tipo: unknown; parroquia_id: unknown; libro: string | null }, { db, session }) =>
	{
		const entries = get_index_entries(db, session, payload.tipo, payload.parroquia_id, payload.libro);
		return { entradas: entries };
	},
};
