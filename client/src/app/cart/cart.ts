import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {
  cartItems: any[] = [];

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.cartItems = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    }
  }

  get totalAmount(): number {
    return this.cartItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  }

  get mandatoryFabricAdvanceTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + (Number(item.fabricAdvance) || 0), 0);
  }

  editItem(index: number) {
    localStorage.setItem(
      'eboutiqueEditCartItem',
      JSON.stringify({ index, item: this.cartItems[index] })
    );
    this.router.navigate(['/home']);
  }

  removeItem(index: number) {
    this.cartItems.splice(index, 1);
    localStorage.setItem('eboutiqueCart', JSON.stringify(this.cartItems));
  }

  proceedToPayment() {
    if (this.cartItems.length === 0) return;
    this.router.navigate(['/payment']);
  }
}