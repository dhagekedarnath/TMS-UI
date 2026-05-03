import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Ticketinterface } from '../../model/ticketinterface';
import { Ticketservices } from '../../services/ticketservices';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonModule, DatePipe } from '@angular/common';
import { email } from '@angular/forms/signals';

@Component({
  selector: 'app-assingedtickets',
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './assingedtickets.html',
  styleUrl: './assingedtickets.css',
})
export class Assingedtickets implements OnInit, OnDestroy {

  ticketByEmailId = signal<Ticketinterface[]>([]);
  totalAssignedTickets = signal(0);
  private taskServices = inject(Ticketservices);
  ticketViewForm: FormGroup = new FormGroup({});
  private dtInstace: any;
  private dt?: any;
  constructor(private fb: FormBuilder, private toastr: ToastrService) {

  }
  ngOnInit(): void {
    this.setViewFormState();
    this.GetTicketByEmailId();
  }
  ngOnDestroy(): void {
    if (this.dtInstace) {
      this.dtInstace.destory();
    }
  }
  GetTicketByEmailId(): void {
    const token = localStorage.getItem("user");
    const parsedToekn = JSON.parse(token || '{}');
    const email = parsedToekn.email ?? null;

    this.taskServices.GetTicketByEmailId(email).subscribe({
      next: (data) => {
        const rows = Array.isArray(data) ? data : [];
        this.ticketByEmailId.set(rows);
        setTimeout(() => this.initDataTable(), 0);
        this.totalAssignedTickets.set(rows.filter((ticket) => ticket.status === 'Assigned').length);
      },
      error: () => {
        this.ticketByEmailId.set([]);
        setTimeout(() => this.initDataTable(), 0);
        this.totalAssignedTickets.set(0);
        this.toastr.error("Failed to load tickets. Please try again later.", 'Error');
      },
    });
  }
  private initDataTable() {
    if (!$.fn?.DataTable) {
      console.warn("DataTable is not loaded");
      return;
    }
    if ($('#myTicketsTable').length == 0) {
      console.warn("Table #myTicketsTable not found");
      return;
    }

    if ($.fn.DataTable.isDataTable('#myTicketsTable')) {
      $('#myTicketsTable').DataTable().destroy();
    }

    this.dt = $('#myTicketsTable').DataTable({
      paging: true,
      searching: true,
      ordering: true,
      lengthMenu: [10, 15, 25, 50],
      pageLength: 10,
    });
  }
  closeTicketViewModal() {
    const modal = document.getElementById('ticketViewModal');
    if (modal) {
      modal.style.display = 'none';
    }
  }
  onTicketViewSubmit() {
    debugger
    if (this.ticketViewForm.invalid) {
      this.toastr.error("Please fill all the required fields!", 'Error');
      return;
    }
    this.taskServices.UpdateTicket(this.ticketViewForm.value).subscribe(() => {
      this.toastr.success("Ticket status updated successfully!", 'Success');
      this.GetTicketByEmailId();
      this.ticketViewForm.reset();
      this.closeTicketViewModal();
    });
  }

  setViewFormState() {
    this.ticketViewForm = this.fb.group({
      id: [0],
      title: ['', Validators.required],
      description: ['', Validators.required],
      dueDate: ['', Validators.required],
      name: ['', Validators.required],
      email: ['', Validators.required],
      status: ['', Validators.required],
      updatedBy: [''],
    })
  }
  onOpenModal() {
    this.ticketViewForm.reset({
      id: 0,
      title: '',
      description: '',
      dueDate: '',
      name: '',
      email: '',
      updatedBy: '',
      status: 'Completed',
    });
    const modal = document.getElementById('ticketViewModal');
    if (modal) {
      modal.style.display = 'block';
    }
  }
  viewTicket(ticket: Ticketinterface): void {
    debugger
    this.onOpenModal();
    let dateForInput: string | null = null;
    if (ticket.dueDate instanceof Date) {
      dateForInput = this.toDateIputValue(ticket.dueDate);
    } else if (typeof ticket.dueDate === 'string') {
      const parsed = this.parsedDdMmYyyy(ticket.dueDate) || new Date(ticket.dueDate);
      if (!isNaN((parsed as Date).getTime())) {
        dateForInput = this.toDateIputValue(parsed as Date);
      }
    }
    const token = localStorage.getItem('user');
    const parsedToken = JSON.parse(token || '{}');
    const name = parsedToken.name ?? null;
    this.ticketViewForm.patchValue({
      id: ticket.id ?? 0,
      title: ticket.title,
      description: ticket.description,
      dueDate: dateForInput,
      name: ticket.name,
      email: ticket.email,
      updatedBy: this.getUserName(),
      status: ticket.status,
    });

  }
  private getUserName() {
    const token = localStorage.getItem('user');
    const parsedToken = JSON.parse(token || '{}');
    return parsedToken.name ?? 'Unknown User';
  }

  private toDateIputValue(date: Date): string {
    const pad = (n: number) => (n < 10 ? `0${n}` : n);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  }
  private parsedDdMmYyyy(input: string): Date | null {
    if (!input) return null;
    const parts = input.split(/[-/.]/);
    if (parts.length !== 3) return null;
    const [dd, mm, yyyy] = parts.map(Number);
    const d = new Date(yyyy, mm - 1, dd);
    return d && d.getFullYear() === yyyy && d.getMonth() === mm - 1 && d.getDate() === dd ? d : null;

  }

}
