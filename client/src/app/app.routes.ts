import { Routes } from '@angular/router';
import { Landing } from './landing/landing';
import { Login } from './login/login';
import { Register } from './register/register';
import { ForgotPassword } from './forgot-password/forgot-password';
import { Home } from './home/home';
import { Wishlist } from './wishlist/wishlist';
import { Orders } from './orders/orders';
import { Cart } from './cart/cart';
import { Payment } from './payment/payment';
import { Admin } from './admin/admin';

export const routes: Routes = [
  { path: '', component: Landing },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'home', component: Home },
  { path: 'wishlist', component: Wishlist },
  { path: 'orders', component: Orders },
  { path: 'cart', component: Cart },
  { path: 'payment', component: Payment },
  { path: 'admin', component: Admin },
  { path: '**', redirectTo: '' }
];