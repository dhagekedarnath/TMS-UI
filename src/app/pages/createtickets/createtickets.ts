import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, NgZone, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Ticketinterface } from '../../model/ticketinterface';
import { TicketHistory } from '../../model/ticketHistory';
import { UserDetails } from '../../model/user-details';
import { ToastrService } from 'ngx-toastr';
import { Ticketservices } from '../../services/ticketservices';

declare var $: any;

@Component({
  selector: 'app-createtickets',
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './createtickets.html',
  styleUrl: './createtickets.css',
})
export class Createtickets implements OnInit, OnDestroy {
  taskList = signal<Ticketinterface[] | null>(null);
  ticketHistory = signal<TicketHistory[]>([]);
  taskServices = inject(Ticketservices);

  ticketForm: FormGroup = new FormGroup({});
  ticketAssignForm: FormGroup = new FormGroup({});
  userDetails = signal<UserDetails[] | null>([]);

  private dtInstance: any;
  private dt?: any;

  constructor(
    private fg: FormBuilder,
    private toastr: ToastrService,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    this.closeModel();
    this.setFormState();
    this.closeTicketHistoryModal();
    this.setAssignFormState();
    this.GetAllTickets();
    this.closeTicketAssignModel();

    this.taskServices.GetUserDetails().subscribe({
      next: (data) => this.userDetails.set(Array.isArray(data) ? data : []),
      error: (err) => this.toastr.error('Error fetching user details:', 'Error'),
    });
  }

  openModal() {
    this.ticketForm.reset({
      id: 0,
      title: '',
      description: '',
      priority: 'Low',
      dueDate: '',
      createdBy: '',
      updatedBy: '',
      status: 'Open',
    });

    const modal = document.getElementById('myModel');
    debugger
    if (modal) {
      modal.style.display = 'block';
    }
  }

  openTicketAssignModel() {
    const modal = document.getElementById('ticketAssignModel');
    if (modal) {
      modal.style.display = 'block';
    }
  }

  closeTicketAssignModel() {
    const modal = document.getElementById('ticketAssignModel');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  closeModel() {
    const modal = document.getElementById('myModel');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  GetAllTickets() {
    this.taskServices.GetAllTickets().subscribe({
      next: (data) => {
        const rows = Array.isArray(data) ? data : [];
        this.taskList.set(rows);
        setTimeout(() => this.initDataTable(), 0);
      },
      error: (err) => {
        setTimeout(() => this.initDataTable(), 0);
        this.toastr.error('Error fetching tickets:', 'Error');
      },
    });
  }

  private initDataTable() {
    if (!$.fn?.DataTable) {
      console.warn('DataTable in not loaded');
      return;
    }

    if ($('#tblCreateTickets').length == 0) {
      console.warn('DataTable element not found');
      return;
    }

    if ($.fn.DataTable.isDataTable('#tblCreateTickets')) {
      $('#tblCreateTickets').DataTable().destroy();
    }

    this.dt = $('#tblCreateTickets').DataTable({
      paging: true,
      searching: true,
      ordering: true,
      lengthMenu: [5, 10, 25, 50],
      pageLength: 10,
    });
  }

  setFormState() {
    this.ticketForm = this.fg.group({
      id: [0],
      title: ['', Validators.required],
      description: ['', Validators.required],
      priority: ['Low', Validators.required],
      dueDate: ['', Validators.required],
      status: ['Open', Validators.required],
    });
  }

  setAssignFormState() {
    this.ticketAssignForm = this.fg.group({
      id: [0],
      title: ['', Validators.required],
      description: ['', Validators.required],
      priority: ['Low', Validators.required],
      dueDate: ['', Validators.required],
      email: ['', Validators.required],
      name: ['', Validators.required],
      status: ['Assigned', Validators.required],
      updatedBy: ['', Validators.required],
    });
  }

  formValue: any;

  onSubmit() {
    if (this.ticketForm.invalid) {
      this.toastr.error('Please fill in all required fields');
      return;
    }

    this.formValue = this.ticketForm.value;
    debugger
    if (this.ticketForm.value.id == 0) {
      this.ticketForm.value.createdBy = this.getUserName();

      this.taskServices.CreateTicket(this.formValue).subscribe({
        next: (data) => {
          this.toastr.success('Ticket created successfully', 'Success');
          this.GetAllTickets();
          this.closeModel();
        },
        error: (err) => this.toastr.error('Error creating ticket:', 'Error'),
      });
    } else {
      this.ticketForm.value.updatedBy = this.getUserName();
      this.formValue = this.ticketForm.value;

      this.taskServices.UpdateTicket(this.formValue).subscribe({
        next: (data) => {
          this.toastr.success('Ticket updated successfully', 'Success');
          this.GetAllTickets();
          this.ticketForm.reset();
          this.closeModel();
        },
        error: (err) => this.toastr.error('Error updating ticket:', 'Error'),
      });
    }
  }

  updateTicket(ticket: Ticketinterface) {
    this.openModal();

    let dataForInput: string | null = null;

    if (ticket.dueDate instanceof Date) {
      dataForInput = this.toDateInputValue(ticket.dueDate);
    } else if (typeof ticket.dueDate === 'string') {
      const parsed = this.parseDdMmYyyy(ticket.dueDate) || new Date(ticket.dueDate);

      if (!isNaN((parsed as Date).getTime())) {
        dataForInput = this.toDateInputValue(parsed as Date);
      }
    }

    this.ticketForm.patchValue({
      id: ticket.id ?? 0,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority ?? 'Low',
      dueDate: dataForInput,
      status: ticket.status,
    });
  }

  deleteTicket(id: number) {
    if (confirm('Are you sure you want to delete this ticket?')) {
      this.taskServices.DeleteTicket(id).subscribe({
        next: (data) => {
          this.toastr.success('Ticket deleted successfully', 'Success');
          this.GetAllTickets();
          this.ticketForm.reset();
          this.closeModel();
        },
        error: (err) => this.toastr.error('Error deleting ticket:', 'Error'),
      });
    }
  }

  private toDateInputValue(date: Date): string {
    const pad = (n: number) => (n < 10 ? `0${n}` : n);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  private parseDdMmYyyy(input: string): Date | null {
    if (!input) return null;

    const parts = input.split(/[-\/.]/);
    if (parts.length !== 3) return null;

    const [dd, mm, yyyy] = parts.map(Number);
    const d = new Date(yyyy, mm - 1, dd);

    return d &&
      d.getFullYear() === yyyy &&
      d.getMonth() === mm - 1 &&
      d.getDate() === dd
      ? d
      : null;
  }

  assignTicket(ticket: Ticketinterface) {
    this.openTicketAssignModel();
    let dateForInput: string | null = null;

    if (ticket.dueDate instanceof Date) {
      dateForInput = this.toDateInputValue(ticket.dueDate);
    } else if (typeof ticket.dueDate === 'string') {
      const parsed = this.parseDdMmYyyy(ticket.dueDate) || new Date(ticket.dueDate);

      if (!isNaN((parsed as Date).getTime())) {
        dateForInput = this.toDateInputValue(parsed);
      }
    }

    this.ticketAssignForm.patchValue({
      id: ticket.id ?? 0,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      dueDate: dateForInput,
      email: ticket.email ?? '',
      name: ticket.name ?? '',
      status: 'Assigned',
      updatedBy: this.getUserName(),
    });
    debugger

  }

  getUserName() {
    const user = localStorage.getItem('user');
    const parsedUser = JSON.parse(user ?? '{}');
    return parsedUser?.name || null;
  }

  onTicketAssignSubmit() {
    if (this.ticketAssignForm.invalid) {
      this.toastr.error('Please fill in all required fields', 'Error');
      return;
    }
    debugger
    this.taskServices.UpdateTicket(this.ticketAssignForm.value).subscribe({
      next: (data) => {
        this.toastr.success('Ticket assigned successfully', 'Success');
        this.GetAllTickets();
        this.ticketAssignForm.reset();
        this.closeTicketAssignModel();
      },
      error: (err) => this.toastr.error('Error assigning ticket:', 'Error'),
    });
  }

  onUserChange(event: any) {
    const selectedEmail = event.target.value;
    this.ticketAssignForm.get('email')?.setValue(selectedEmail);
  }

  openTicketHistoryModal() {
    const modal = document.getElementById('ticketHistoryModel');
    if (modal) {
      modal.style.display = 'block';
    }
  }

  closeTicketHistoryModal() {
    const modal = document.getElementById('ticketHistoryModel');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  viewHistory(id: number) {
    this.openTicketHistoryModal();

    this.taskServices.getTicketHistory(id).subscribe({
      next: (data) => {
        this.ticketHistory.set(Array.isArray(data) ? data : []);
      },
      error: (err) => this.toastr.error('Error fetching ticket history:', 'Error'),
    });
  }

  cardTitle(item: any): string {
    const author =
      item?.createdBy && item.createdBy.trim() !== ''
        ? `Created By ${item.createdBy}`
        : `Updated By ${item.updatedBy ?? '-'}`;

    const status = item?.status ?? '-';
    const priority = item?.priority ?? '-';

    return `${author} | Status : ${status} | Priority: ${priority}`;
  }

  statusClass(status: string): string {
    const s = (status || '').toLowerCase();

    if (s.includes('completed')) return 'bg-success';
    if (s.includes('in progress')) return 'bg-info text-dark';
    if (s.includes('assigned')) return 'bg-warning text-dark';
    if (s.includes('open')) return 'bg-secondary';

    return 'bg-dark';
  }

  dotClass(item: any): string {
    return this.statusClass(item.status).replace('bg-', 'tm-dot bg-');
  }
  iconClass(item: any): string {
    const s = (item.staus || '').toLowerCase();
    if (s.includes('completed')) return 'bi bi-check2';
    if (s.includes('in progress')) return 'bi bi-arrow-repeat';
    if (s.includes('assigned')) return 'bi bi-person-check';
    if (s.includes('open')) return 'bi bi-dot';
    return 'bi bi-clock-history';
  }

  ngOnDestroy(): void {
    if (this.dtInstance) {
      this.dtInstance.destroy();
    }
  }
}