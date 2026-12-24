import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css'
})
export class Wishlist implements OnInit {
  wishlistItems: any[] = [];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.wishlistItems = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
    }
  }

  moveToCart(item: any, index: number) {
    const cart = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    cart.push(item);
    localStorage.setItem('eboutiqueCart', JSON.stringify(cart));
    this.removeFromWishlist(index);
    alert(`${item.name} moved to Cart!`);
  }

  removeFromWishlist(index: number) {
    this.wishlistItems.splice(index, 1);
    localStorage.setItem('eboutiqueWishlist', JSON.stringify(this.wishlistItems));
  }
}