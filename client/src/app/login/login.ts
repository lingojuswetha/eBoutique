import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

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

  constructor(private router: Router) {}

  loginUser() {
    const savedData = localStorage.getItem('eboutiqueUser');

    // Check against newly registered user on current port
    if (savedData) {
      const registeredUser = JSON.parse(savedData);
      const isUserMatch =
        registeredUser.email === this.user.email ||
        registeredUser.phone === this.user.email;

      if (!isUserMatch) {
        this.isError = true;
        this.message = 'User not found! Please Register first.';
        return;
      }

      if (registeredUser.password !== this.user.password) {
        this.isError = true;
        this.message = 'Wrong password! Please enter correct password.';
        return;
      }

      this.isError = false;
      localStorage.setItem('currentUserName', registeredUser.fullName);
      this.message = 'Login successful! Opening Home Page...';

      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 1500);
      return;
    }

    // Default Demo Account if user hasn't registered on this port yet
    if (this.user.email === 'swetha@gmail.com' && this.user.password === '123456') {
      this.isError = false;
      localStorage.setItem('currentUserName', 'Swetha');
      this.message = 'Login successful! Opening Home Page...';
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 1500);
    } else {
      this.isError = true;
      this.message = 'No account found on this port! Please click "Register Here" first.';
    }
  }
}