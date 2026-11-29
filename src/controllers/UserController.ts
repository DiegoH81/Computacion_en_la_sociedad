import type { OwnAccount, OwnAccountChanges, SearchFilters, User } from '../../shared/models';
import type { ParishRole } from '../../shared/sync';
import { UserService } from '../services/UserService';
import { AuthService, type Parish } from '../services/AuthService';
import { toErrorResult } from '../lib/workerAccess';
import { useSessionStore } from '../store/sessionStore';
import { password_error } from '../../shared/users';

export interface SearchResult {
  success: boolean;
  users?: User[];
  totalPages?: number;
  errorMessage?: string;
}

export interface MutationResult {
  success: boolean;
  errorMessage?: string;
}

export interface ParishesResult {
  success: boolean;
  parishes?: Parish[];
  errorMessage?: string;
}

function validateName(user: User): string | null {
  if (!user.nombre.trim() || !user.apellido_paterno.trim()) {
    return 'Nombre y apellido paterno son requeridos.';
  }
  return null;
}

function validatePassword(password: string, confirmPassword: string, mode: 'create' | 'edit'): string | null {
  if (mode === 'edit' && !password) {
    return confirmPassword ? 'Las contraseñas no coinciden.' : null;
  }
  const reason = password_error(password);
  if (reason) {
    return reason;
  }
  if (password !== confirmPassword) {
    return 'Las contraseñas no coinciden.';
  }
  return null;
}

function validateParish(user: User): string | null {
  if (user.rol === 'admin_general') return null;
  if (useSessionStore.getState().rol !== 'admin_general') return null;
  return user.parroquia_id === null ? 'Debe seleccionar una parroquia.' : null;
}

function trimNames(user: User): User {
  return {
    ...user,
    nombre: user.nombre.trim(),
    apellido_paterno: user.apellido_paterno.trim(),
    apellido_materno: user.apellido_materno.trim(),
  };
}

export async function searchUsers(filters: SearchFilters): Promise<SearchResult> {
  try {
    const page = await UserService.search(filters);
    return { success: true, users: page.resultados, totalPages: page.total_paginas };
  } catch (error) {
    return toErrorResult(error, 'Error al buscar usuarios.');
  }
}

export async function loadParishes(): Promise<ParishesResult> {
  try {
    const response = await AuthService.getParishes();
    return { success: true, parishes: response.parroquias };
  } catch (error) {
    return toErrorResult(error, 'No se pudieron cargar las parroquias.');
  }
}

export async function createUser(user: User, confirmPassword: string): Promise<MutationResult> {
  const nameError = validateName(user);
  if (nameError) return { success: false, errorMessage: nameError };

  if (!user.username.trim()) {
    return { success: false, errorMessage: 'El nombre de usuario es requerido.' };
  }

  const parishError = validateParish(user);
  if (parishError) return { success: false, errorMessage: parishError };

  const passwordError = validatePassword(user.password ?? '', confirmPassword, 'create');
  if (passwordError) return { success: false, errorMessage: passwordError };

  try {
    const body: User = { ...trimNames(user), username: user.username.trim() };
    delete body.parroquia_nueva;
    if (body.rol === 'admin_general') body.parroquia_id = null;

    await UserService.create(body);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al crear el usuario.');
  }
}

export async function updateUser(user: User, confirmPassword: string): Promise<MutationResult> {
  const nameError = validateName(user);
  if (nameError) return { success: false, errorMessage: nameError };

  const passwordError = validatePassword(user.password ?? '', confirmPassword, 'edit');
  if (passwordError) return { success: false, errorMessage: passwordError };

  if ((user.id ?? 0) < 0 && !user.username.trim()) {
    return { success: false, errorMessage: 'El nombre de usuario es requerido.' };
  }

  try {
    const body = { ...trimNames(user), username: user.username.trim() };
    if (!body.password) delete body.password;

    await UserService.update(body);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al editar el usuario.');
  }
}

export async function loadOwnAccount(): Promise<{ success: boolean; account?: OwnAccount; errorMessage?: string }> {
  try {
    const response = await UserService.me();
    return { success: true, account: response.cuenta };
  } catch (error) {
    return toErrorResult(error, 'No se pudo cargar su cuenta.');
  }
}

export async function updateOwnAccount(changes: OwnAccountChanges, confirmPassword: string): Promise<MutationResult> {
  if (!changes.nombre.trim() || !changes.apellido_paterno.trim()) {
    return { success: false, errorMessage: 'Nombre y apellido paterno son requeridos.' };
  }
  if (!changes.password_actual) {
    return { success: false, errorMessage: 'Escriba su contraseña actual.' };
  }

  const passwordError = validatePassword(changes.password, confirmPassword, 'edit');
  if (passwordError) return { success: false, errorMessage: passwordError };

  try {
    await UserService.updateOwn(changes);
    const parts = [changes.nombre, changes.apellido_paterno, changes.apellido_materno];
    useSessionStore.setState({ usuarioNombre: parts.map((part) => part.trim()).filter(Boolean).join(' ') });
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al guardar su cuenta.');
  }
}

export async function loadIsPrincipal(): Promise<boolean> {
  try {
    const response = await UserService.me();
    return response.principal;
  } catch {
    return false;
  }
}

export async function makePrincipal(username: string, parishId?: number): Promise<MutationResult> {
  try {
    await UserService.makePrincipal(username, parishId);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al pasar la marca de administrador principal.');
  }
}

export async function setUserParish(userId: number, parishId: number, rol: ParishRole): Promise<MutationResult> {
  try {
    await UserService.setParish(userId, parishId, rol);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al guardar la parroquia de la cuenta.');
  }
}

export async function removeUserParish(userId: number, parishId: number): Promise<MutationResult> {
  try {
    await UserService.removeParish(userId, parishId);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al quitar la parroquia de la cuenta.');
  }
}

export async function toggleUserActive(userId: number): Promise<MutationResult> {
  try {
    await UserService.toggleActive(userId);
    return { success: true };
  } catch (error) {
    return toErrorResult(error, 'Error al cambiar el estado del usuario.');
  }
}
