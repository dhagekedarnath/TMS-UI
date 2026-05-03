import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UserDetails } from '../model/user-details';
import { Ticketinterface } from '../model/ticketinterface';

@Injectable({
  providedIn: 'root',
})
export class Ticketservices {

  private baseUrl = 'https://localhost:7050/';
  private http = inject(HttpClient);
  logInUser(email: string, password: string) {
    debugger
    return this.http.post(`${this.baseUrl}User/Login`, { email, password }, { withCredentials: true });

  }

  refreshToken() {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.post(`${this.baseUrl}User/RefreshToken`, {}, { headers, withCredentials: true });
  }

  logOutUser() {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');

    return this.http.post(`${this.baseUrl}User/logout`, {}, { headers, withCredentials: true });
  }
  getAllUsers() {
    return this.http.get(`${this.baseUrl}User/GetAllUsers`);
  }
  CreateUser(user: UserDetails) {
    debugger
    return this.http.post(`${this.baseUrl}User/CreateUser`, user);
  }
  UpdateUser(user: UserDetails) {
    debugger
    return this.http.put(`${this.baseUrl}User/UpdateUser/${user.userId}`, user);
  }
  DeleteUser(id: number) {
    return this.http.delete(`${this.baseUrl}User/DeleteUser/${id}`);
  }

  GetAllTickets() {
    return this.http.get<Ticketinterface[]>(`${this.baseUrl}TicketManagement/GetAllTickets`);
  }

  CreateTicket(ticket: Ticketinterface) {
    return this.http.post(`${this.baseUrl}TicketManagement/CreateTicket`, ticket);
  }

  UpdateTicket(ticket: Ticketinterface) {

    return this.http.put(`${this.baseUrl}TicketManagement/UpdateTicket/${ticket.id}`, ticket);
  }

  DeleteTicket(id: number) {

    return this.http.delete(`${this.baseUrl}TicketManagement/DeleteTicket/${id}`);
  }

  GetTicketByEmailId(email: string) {
    return this.http.get<Ticketinterface[]>(`${this.baseUrl}TicketManagement/GetTicketByEmailId?email=${email}`);
  }

  GetUserDetails() {
    return this.http.get<UserDetails[]>(`${this.baseUrl}TicketManagement/GetUserDetails`);
  }

  getTicketHistory(id: number) {
    return this.http.get<any[]>(`${this.baseUrl}TicketManagement/GetTicketHistoryByTicketId/${id}`);
  }

  GetChatBotResponseAsync(sql: string, param: any[]) {
    return this.http.post<any>(`${this.baseUrl}ChatBot/ExecuteSql`, { sql, param });
  }
}
