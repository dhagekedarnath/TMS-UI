import { Component, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { Ticketservices } from './services/ticketservices';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrls: ['./app.css'] // corrected to plural form
})
export class App {

  protected readonly title = signal('TicketManagementUI');
  isLoggedIn = signal(false);
  loggedInEmail = signal('');
  role = signal('');

  constructor(private router: Router, private ticketService: Ticketservices) {
    debugger
    this.router.events.subscribe(() => {
      this.isLoggedIn.set(!!localStorage.getItem('token'));
      const token = localStorage.getItem('token');
      const parsedToken = JSON.parse(localStorage.getItem('user') || '{}');
      const email = parsedToken.email || '';
      this.loggedInEmail.set(email);
      this.role.set(localStorage.getItem('role') || '');
    });
  }

  showNavbar() {
    return this.isLoggedIn() && this.router.url !== '/login-user';
  }

  logout() {
    debugger
    this.ticketService.logOutUser().subscribe(() => {
      this.router.navigate(['/login-user']);
    });
  }
}
