import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  user = {
    email: '',
    password: ''
  };

  message = '';
  isError = false;

  constructor(private router: Router, private http: HttpClient) {}

  loginUser() {
    if (!this.user.email || !this.user.password) {
      this.isError = true;
      this.message = 'Please enter your email/phone and password.';
      return;
    }

    const payload = {
      identifier: this.user.email.trim(),
      password: this.user.password
    };

    this.http.post<any>('http://127.0.0.1:5000/api/login', payload).subscribe({
      next: (res) => {
        const loggedUser = res.user;
        this.isError = false;
        localStorage.setItem('currentUserName', loggedUser.full_name);
        localStorage.setItem('currentUserRole', loggedUser.role);
        localStorage.setItem('currentUser', JSON.stringify(loggedUser));

        if (loggedUser.role === 'admin') {
          this.message = `Welcome ${loggedUser.full_name}! Opening Admin Dashboard...`;
          setTimeout(() => {
            this.router.navigate(['/admin']);
          }, 1000);
        } else {
          this.message = 'Login successful! Opening Home Page...';
          setTimeout(() => {
            this.router.navigate(['/home']);
          }, 1200);
        }
      },
      error: (err) => {
        this.isError = true;
        this.message = err.error?.error || 'Invalid email/phone or password.';
      }
    });
  }
}