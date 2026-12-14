import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {
  allOrders: any[] = [];
  appointments: any[] = [];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.allOrders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
    this.appointments = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
  }

  get activeOrders() {
    return this.allOrders.filter(o => !o.status.includes('Cancelled'));
  }

  cancelOrder(orderId: string) {
    const confirmCancel = confirm('Are you sure you want to cancel this order?');
    if (!confirmCancel) return;

    this.allOrders = this.allOrders.map(ord => {
      if (ord.orderId === orderId) {
        return {
          ...ord,
          status: 'Order Cancelled ❌',
          cancelledDate: new Date().toLocaleDateString('en-IN')
        };
      }
      return ord;
    });

    localStorage.setItem('eboutiqueOrders', JSON.stringify(this.allOrders));
    alert(`Order ${orderId} has been cancelled.`);
  }
}