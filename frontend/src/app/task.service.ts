import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  assignee: string;
  room: string;
  recurrence: 'NONE' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  dueDate: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}
export interface Resident { id: number; name: string; email: string; houseId: number | null; houseName: string | null; admin: boolean; inviteCode: string | null; inviteCodeExpiresAt: string | null; }
export interface House { id: number; name: string; inviteCode: string | null; inviteCodeExpiresAt: string | null; admin: boolean; memberCount: number; }
export interface GroceryItem { id: number; name: string; quantity: string; addedBy: string; category: string; purchased: boolean; purchasedBy: string | null; createdAt: string; }
export interface Expense { id: number; title: string; amount: number; paidBy: string; expenseDate: string; createdAt: string; }
interface CsrfToken { headerName: string; token: string; }
export interface PasswordResetNotice { message: string; }

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly api = '/api/tasks';
  private readonly options = { withCredentials: true };

  list(): Observable<Task[]> { return this.http.get<Task[]>(this.api, this.options); }
  create(task: Pick<Task, 'title' | 'assignee' | 'room' | 'recurrence' | 'dueDate'>): Observable<Task> {
    return this.http.post<Task>(this.api, task, this.options);
  }
  complete(id: number, completed: boolean): Observable<Task> {
    return this.http.patch<Task>(`${this.api}/${id}/complete`, { completed }, this.options);
  }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.api}/${id}`, this.options); }

  groceries(): Observable<GroceryItem[]> { return this.http.get<GroceryItem[]>('/api/groceries', this.options); }
  addGrocery(item: Pick<GroceryItem, 'name'|'quantity'|'category'>): Observable<GroceryItem> { return this.http.post<GroceryItem>('/api/groceries', item, this.options); }
  purchaseGrocery(id: number, purchased: boolean): Observable<GroceryItem> { return this.http.patch<GroceryItem>(`/api/groceries/${id}/purchased`, { purchased }, this.options); }
  deleteGrocery(id: number): Observable<void> { return this.http.delete<void>(`/api/groceries/${id}`, this.options); }
  clearPurchasedGroceries(): Observable<void> { return this.http.delete<void>('/api/groceries/purchased', this.options); }

  expenses(): Observable<Expense[]> { return this.http.get<Expense[]>('/api/expenses', this.options); }
  addExpense(expense: Pick<Expense, 'title'|'amount'|'paidBy'|'expenseDate'>): Observable<Expense> { return this.http.post<Expense>('/api/expenses', expense, this.options); }
  deleteExpense(id: number): Observable<void> { return this.http.delete<void>(`/api/expenses/${id}`, this.options); }
  residents(): Observable<Resident[]> { return this.http.get<Resident[]>('/api/houses/members', this.options); }
  createHouse(name: string): Observable<House> { return this.http.post<House>('/api/houses', {name}, this.options); }
  joinHouse(inviteCode: string): Observable<House> { return this.http.post<House>('/api/houses/join', {inviteCode}, this.options); }
  renameHouse(name: string): Observable<House> { return this.http.patch<House>('/api/houses/current', {name}, this.options); }
  rotateInviteCode(): Observable<House> { return this.http.post<House>('/api/houses/current/invite/rotate', {}, this.options); }
  leaveHouse(): Observable<void> { return this.http.post<void>('/api/houses/current/leave', {}, this.options); }
  me(): Observable<Resident> { return this.http.get<Resident>('/api/auth/me', this.options); }
  csrf(): Observable<CsrfToken> { return this.http.get<CsrfToken>('/api/auth/csrf', this.options); }
  updateProfile(name: string): Observable<Resident> { return this.http.patch<Resident>('/api/auth/profile', {name}, this.options); }
  login(credentials: {email:string;password:string}): Observable<Resident> {
    return this.csrf().pipe(switchMap(token =>
      this.http.post<Resident>('/api/auth/login', credentials, this.authOptions(token))));
  }
  register(credentials: {name:string;email:string;password:string}): Observable<Resident> {
    return this.csrf().pipe(switchMap(token =>
      this.http.post<Resident>('/api/auth/register', credentials, this.authOptions(token))));
  }
  changePassword(credentials: {currentPassword:string;newPassword:string}): Observable<void> { return this.http.patch<void>('/api/auth/password', credentials, this.options); }
  requestPasswordReset(email: string): Observable<PasswordResetNotice> {
    return this.csrf().pipe(switchMap(token =>
      this.http.post<PasswordResetNotice>('/api/auth/password-reset/request', {email}, this.authOptions(token))));
  }
  confirmPasswordReset(request: {token:string;newPassword:string}): Observable<void> {
    return this.csrf().pipe(switchMap(token =>
      this.http.post<void>('/api/auth/password-reset/confirm', request, this.authOptions(token))));
  }
  logout(): Observable<void> {
    return this.csrf().pipe(switchMap(token =>
      this.http.post<void>('/api/auth/logout', {}, this.authOptions(token))));
  }

  private authOptions(token: CsrfToken) {
    return {
      ...this.options,
      headers: { [token.headerName]: token.token }
    };
  }
}
