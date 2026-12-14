import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css'
})
export class Wishlist implements OnInit {
  items: any[] = [];

  ngOnInit() {
    this.items = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
  }

  removeItem(index: number) {
    this.items.splice(index, 1);
    localStorage.setItem('eboutiqueWishlist', JSON.stringify(this.items));
  }

  moveToCart(index: number) {
    const item = this.items[index];
    const cart = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    cart.push(item);
    localStorage.setItem('eboutiqueCart', JSON.stringify(cart));
    this.removeItem(index);
    alert(`${item.name} moved to Cart 🛍️`);
  }
}