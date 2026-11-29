import type { OwnAccount, OwnAccountChanges, SearchFilters, SearchPage, User } from '../../shared/models';
import type { ParishRole } from '../../shared/sync';
import { localRequest } from '../lib/localClient';

export const UserService = {
  search(filters: SearchFilters): Promise<SearchPage<User>> {
    return localRequest('users.search', filters);
  },

  create(user: User): Promise<{ id: number }> {
    return localRequest('users.create', user);
  },

  update(user: User): Promise<{ success: true }> {
    return localRequest('users.update', user);
  },

  toggleActive(userId: number): Promise<{ success: true }> {
    return localRequest('users.toggleActive', { id: userId });
  },

  me(): Promise<{ principal: boolean; cuenta: OwnAccount }> {
    return localRequest('users.me');
  },

  updateOwn(changes: OwnAccountChanges): Promise<{ success: true }> {
    return localRequest('users.updateOwn', changes);
  },

  makePrincipal(username: string, parishId?: number): Promise<{ success: true }> {
    return localRequest('users.makePrincipal', { username, parroquia_id: parishId });
  },

  setParish(userId: number, parishId: number, rol: ParishRole): Promise<{ success: true }> {
    return localRequest('users.setParish', { id: userId, parroquia_id: parishId, rol });
  },

  removeParish(userId: number, parishId: number): Promise<{ success: true }> {
    return localRequest('users.removeParish', { id: userId, parroquia_id: parishId });
  },
};
