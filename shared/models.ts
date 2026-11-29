import type { RecordPart } from './record_fields';
import type { CorrectionState, HistoryEvent, ParishRole, RequestState, RequestType, Role, SacramentType } from './sync';

export interface User
{
	id?: number;
	username: string;
	rol: Role;
	parroquia_id: number | null;
	nombre: string;
	apellido_paterno: string;
	apellido_materno: string;
	activo?: number;
	principal?: number;
	parroquia_nombre?: string | null;
	parroquia_origen_id?: number | null;
	parroquias_adicionales?: AdditionalParish[];
	password?: string;
	parroquia_nueva?: string;
}

export interface AdditionalParish
{
	parroquia_id: number;
	parroquia_nombre: string;
	rol: ParishRole;
	principal: number;
}

export interface BackupLogEntry
{
	fecha: string;
	usuario: string;
	accion: 'exporto' | 'restauro' | 'exporto_excel';
	archivo: string;
}

export interface Parish
{
	id: number;
	nombre: string;
	ubicacion: string | null;
	activa: number;
}

export interface Minister
{
	id?: number;
	client_id?: string;
	parroquia_id?: number;
	titulo: string | null;
	nombre: string;
	apellido_paterno: string;
	apellido_materno: string;
	activo?: number;
	version?: number;
	created_at?: string;
	updated_at?: string;
	parroquia?: Parish;
}

export interface PersonChange
{
	id?: number;
	client_id?: string;
	persona_id?: number;
	sacramento_id?: number | null;
	usuario_id?: number;
	campo_cambio: 'nombres' | 'apellido_paterno' | 'apellido_materno';
	valor_anterior?: string | null;
	valor_nuevo: string | null;
	fecha_cambio?: string;
	estado?: CorrectionState;
	revisado_por_usuario_id?: number | null;
	revisado_en?: string | null;
}


export interface Person
{
	id?: number;
	client_id?: string;
	parroquia_id?: number;
	dni: string | null;
	nombres: string;
	apellido_paterno: string;
	apellido_materno: string;
	fecha_nacimiento: string | null;
	fecha_aproximada: string | null;
	lugar_nacimiento: string | null;
	padre: string | null;
	madre: string | null;
	version?: number;
	created_at?: string;
	updated_at?: string;
	cambios: PersonChange[];
}

export interface Sacrament
{
	id?: number;
	client_id?: string;
	tipo: SacramentType;
	parroquia_id?: number;
	ministro_id: number | null;
	libro: string;
	folio: string;
	numero: string;
	fecha_emision: string | null; // la fecha de la partida: puede faltar en las partidas antiguas
	fecha_evento: string | null;
	anotaciones: string | null;
	estado?: 'vigente' | 'anulado';
	anulado_por_usuario_id?: number | null;
	anulado_en?: string | null;
	motivo_anulacion?: string | null;
	version?: number;
	created_at?: string;
	updated_at?: string;
	parroquia?: Parish;
	ministro?: Minister | null;
	solicitudes?: ChangeRequest[];
}

export interface ChangeRequest
{
	id: number;
	parte: RecordPart;
	campo: string;
	tipo: RequestType;
	valor_anterior: string | null;
	valor_nuevo: string | null;
	texto_anterior: string | null;
	texto_nuevo: string | null;
	estado: RequestState;
	motivo: string | null;
	solicitado_por: string;
	creado_en: string;
	revisado_por: string | null;
	revisado_en: string | null;
}

export interface HistoryEntry
{
	id: number;
	evento: HistoryEvent;
	motivo: string | null;
	fecha: string;
	usuario: string;
	campos: { parte: RecordPart; campo: string; texto_anterior: string | null; texto_nuevo: string | null }[];
}

export interface Baptism
{
	sacramento: Sacrament;
	persona: Person;
	padrino_1: string | null;
	padrino_2: string | null;
}

export type Confirmation = Baptism;


export interface Marriage
{
	sacramento: Sacrament;
	conyuge_1: Person;
	conyuge_2: Person;
	lugar: string | null;
	testigo_1: string | null;
	testigo_2: string | null;
	testigo_3: string | null;
	testigo_4: string | null;
	conyuge_1_bautismo_parroquia: string | null;
	conyuge_1_bautismo_fecha: string | null;
	conyuge_2_bautismo_parroquia: string | null;
	conyuge_2_bautismo_fecha: string | null;
}

export type SacramentRecord = Baptism | Marriage;

// Search Filters

export type NameColumn = 'nombres' | 'apellido_paterno' | 'apellido_materno';

// Las partidas también se ordenan por libro (y dentro de él por folio y registro).
export type SortColumn = NameColumn | 'libro';

// Un filtro con operador, como en el sistema anterior: "=" el valor exacto, "desde" y "hasta" incluyen
// el valor, y "entre" usa los dos (valor y hasta).
export type RangeOperator = '=' | 'desde' | 'hasta' | 'entre';

export interface RangeFilter
{
	operador: RangeOperator;
	valor: string;
	hasta?: string;
}

export interface SearchFilters
{
	nombres?: string;
	apellido_paterno?: string;
	apellido_materno?: string;
	texto?: string;
	parroquias?: number[];
	libro?: RangeFilter;
	folio?: RangeFilter;
	numero?: RangeFilter;
	fecha_evento?: RangeFilter;
	fecha_nacimiento?: RangeFilter;
	fecha_cambio?: RangeFilter;
	celebrante?: string;
	padre?: string;
	madre?: string;
	dni?: string;
	padrino?: string;
	estado?: 'vigente' | 'anulado';
	con_anotaciones?: boolean;
	orden?: SortColumn;
	direccion?: 'asc' | 'desc';
	pagina?: number;
	parroquia_id?: number;
}

export interface SearchPage<T>
{
	resultados: T[];
	total_paginas: number;
}

export type ModificationKind = 'partidas' | 'ministros' | 'cuentas' | 'pc';

export interface ModificationFilters
{
	desde?: string;
	hasta?: string;
	usuario?: string;
	tipo?: ModificationKind;
	pagina?: number;
	parroquia_id?: number;
}

export interface Modification
{
	fecha: string;
	usuario: string;
	tipo: ModificationKind;
	accion: string;
	sobre: string;
	detalle: string | null;
	sacramento_id: number | null;
}

export interface ConflictDifference
{
	dato: string;
	servidor: string;
	local: string;
}

export interface ConflictDetail
{
	diferencias: ConflictDifference[];
	cambiado_por: string | null;
	cambiado_en: string | null;
	sacramento_id: number | null;
}

export interface ModificationPage extends SearchPage<Modification>
{
	usuarios: string[];
}

export type DuplicateQuery = Pick<Person, 'dni' | 'nombres' | 'apellido_paterno' | 'apellido_materno' | 'fecha_nacimiento' | 'padre' | 'madre'> & { para: string };

export interface DuplicateMatch
{
	sacramento_id: number;
	para: string;
	nivel: 'alta' | 'posible';
	porcentaje: number;
	coincide: string[];
	nombre_completo: string;
	parroquia_nombre: string;
	libro: string;
	folio: string;
	numero: string;
}

export type IndexName = Pick<Person, 'nombres' | 'apellido_paterno' | 'apellido_materno'>;

export type IndexEntry = IndexName & Pick<Sacrament, 'libro' | 'folio' | 'numero'> & { conyuge?: IndexName };

export interface OwnAccount {
  username: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
}

export interface OwnAccountChanges {
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  password_actual: string;
  password: string;
}
