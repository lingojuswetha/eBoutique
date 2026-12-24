import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  user = {
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  };

  message = '';
  isError = false;

  constructor(private router: Router, private http: HttpClient) {}

  registerUser() {
    if (!this.user.fullName || !this.user.email || !this.user.password) {
      this.isError = true;
      this.message = 'Please fill in all required fields!';
      return;
    }

    if (this.user.password !== this.user.confirmPassword) {
      this.isError = true;
      this.message = 'Passwords do not match!';
      return;
    }

    const payload = {
      full_name: this.user.fullName,
      email: this.user.email,
      phone: this.user.phone,
      password: this.user.password
    };

    this.http.post<any>('http://127.0.0.1:5000/api/register', payload).subscribe({
      next: (res) => {
        this.isError = false;
        this.message = res.message || 'Successfully Registered!';
        localStorage.setItem('currentUserName', this.user.fullName);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.isError = true;
        this.message = err.error?.error || 'Registration failed. Please try again.';
      }
    });
  }
}