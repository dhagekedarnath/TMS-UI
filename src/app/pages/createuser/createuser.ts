import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { Ticketservices } from '../../services/ticketservices';
import { single } from 'rxjs';
import { UserDetails } from '../../model/user-details';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-createuser',
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './createuser.html',
  styleUrl: './createuser.css',
})
export class Createuser implements OnInit {

  ticketServices = inject(Ticketservices);
  getAllUsers = signal<UserDetails[] | null>(null);
  userForm: FormGroup = new FormGroup({});
  constructor(private toaster: ToastrService, private fb: FormBuilder) {

  }
  ngOnInit(): void {
    this.closeModel();
    this.getAllUsersList();
    this.setAssignFormState();
  }
  setAssignFormState() {
    this.userForm = this.fb.group({
      userId: [0],
      role: ['', Validators.required],
      name: ['', Validators.required],
      email: ['', Validators.required],
      password: ['', Validators.required],
      isDeleted: [false],
    })
  }
  openModal() {
    this.userForm.reset({
      userId: 0,
      role: '',
      name: '',
      email: '',
      password: '',
      isDeleted: [false],
    })
    const modal = document.getElementById('myModal');
    if (modal) modal.style.display = 'block';
  }

  updateUser(user: UserDetails) {
    this.openModal();
    this.userForm.patchValue({
      userId: user.userId ?? 0,
      name: user.name,
      email: user.email,
      password: user.password,
      role: user.role,
      isDeleted: user.isDeleted,
    });
  }

  deleteUser(id: number) {
    if (confirm("Are you sure you want to delete this user?")) {
      this.ticketServices.DeleteUser(id).subscribe((date) => {
        this.toaster.success("User deleted successfully!", 'Success');
        this.getAllUsers();
        this.userForm.reset();
        this.closeModel();
      })
    }
  }
  getAllUsersList() {
    this.ticketServices.getAllUsers().subscribe({
      next: (data) => {
        this.getAllUsers.set(Array.isArray(data) ? data : []);
        console.log('Feached use details', data)
      },
      error: (error) => this.toaster.error("Failed to fetch user detials", 'Error'),
    });
  }
  closeModel() {
    const modal = document.getElementById('myModal');
    if (modal) modal.style.display = 'none';
  }
  formValue: any;
  onSubmit() {
    debugger
    if (this.userForm.invalid) {
      this.toaster.error('Please fill all the requied fields');
      return;
    }
    this.formValue = this.userForm.value;
    if (this.userForm.value.userId == 0) {
      this.ticketServices.CreateUser(this.formValue).subscribe(
        (data) => {
          this.toaster.success('user created successfully!', 'Success');
          this.getAllUsersList();
          this.userForm.reset();
          this.closeModel();
        },
        (error) => {
          this.toaster.error('Faild to create user', 'Error')
        },
      );
    } else {
      this.ticketServices.UpdateUser(this.formValue).subscribe(
        (data) => {
          this.toaster.success('user updated successfully!', 'Success');
          this.getAllUsersList();
          this.userForm.reset();
          this.closeModel();
        },
        (error) => {
          this.toaster.error('Faild to update user', 'Error')
        },
      );
    }
  }
}
