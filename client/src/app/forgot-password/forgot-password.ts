import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {
  resetData = { contact: '', newPassword: '', confirmPassword: '' };
  message = '';

  constructor(private router: Router) {}

  resetPassword() {
    if (this.resetData.newPassword !== this.resetData.confirmPassword) {
      this.message = 'Passwords do not match!';
      return;
    }
    const savedData = localStorage.getItem('eboutiqueUser');
    if (savedData) {
      const userObj = JSON.parse(savedData);
      userObj.password = this.resetData.newPassword;
      localStorage.setItem('eboutiqueUser', JSON.stringify(userObj));
    }
    this.message = 'Password updated! Redirecting to Login...';
    setTimeout(() => this.router.navigate(['/login']), 2000);
  }
}