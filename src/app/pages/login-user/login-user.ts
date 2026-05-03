import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule,Validators  } from '@angular/forms';
import { Ticketservices } from '../../services/ticketservices';
import {  Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr'
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-user',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-user.html',
  styleUrls: ['./login-user.css'],
})
export class LoginUser implements OnInit {
  loginFrom:FormGroup=new FormGroup({});
  taskServices=inject(Ticketservices);
  constructor( private fb:FormBuilder, private router:Router, private toaster: ToastrService) {}

  ngOnInit(): void {
    this.setFormsState();
  }
  Login()
  {
    debugger
    if(this.loginFrom.invalid)
    {
      this.toaster.error('Username and password are required','Error');
    return;
    }
    this.taskServices.logInUser(this.loginFrom.value.email,this.loginFrom.value.password).subscribe({
      next:(response:any)=>{
        if(response !=null){
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response));
        localStorage.setItem('role', response.role);
        this.toaster.success('Login successful','Success');
        if(response.role === 'Manager'){
          this.router.navigate(['/dashboard']);
        }else{
          this.router.navigate(['/assigned-tickets']);
        }
      }
      else{
        this.toaster.error('Invalid email or password Login Failed', 'Error');
      }
        
      },
      error:(error)=>{
        this.toaster.error('Login Failed', 'Error');
      }
    })
    
  }
  setFormsState(){
    this.loginFrom=this.fb.group({
      email:['', Validators.required],
      password:['', Validators.required]
    })
  }
}
