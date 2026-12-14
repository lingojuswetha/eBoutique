
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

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

  constructor(private router: Router) {}

 registerUser() {
    if (this.user.password !== this.user.confirmPassword) {
      this.message = 'Passwords do not match!';
      return;
    }

    localStorage.setItem('eboutiqueUser', JSON.stringify(this.user));
    localStorage.setItem('currentUserName', this.user.fullName);

    this.message = 'Successfully Registered!';
    setTimeout(() => {
      this.router.navigate(['/home']);
    }, 2000);
  }
}
