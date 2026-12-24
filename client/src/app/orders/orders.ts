import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {
  orders: any[] = [];
  appointments: any[] = [];
  activeTab: 'orders' | 'appointments' = 'orders';
  expandedTrackIds: { [key: string]: boolean } = {};

  cancellingOrder: any = null;
  cancelReasonChoice = 'Changed my mind / Ordered by mistake';
  customCancelNote = '';

  cancelReasonsList = [
    'Changed my mind / Ordered by mistake',
    'Need to modify measurements or design',
    'Delivery time is too long',
    'Other reason'
  ];

  // Exact Home Delivery Stages (Including 4-5 Transit Locations)
  homeDeliverySteps = [
    'Order Placed',
    'Fabric Purchased',
    'Started Stitching',
    'Completed Stitching',
    'Dispatched: Boutique Center, Banjara Hills',
    'In Transit: Begumpet Sorting Hub',
    'In Transit: Secunderabad Regional Hub',
    'Arrived: Local Delivery Station',
    'Out for Delivery',
    'Delivered'
  ];

  // Exact Store Pickup Stages
  storePickupSteps = [
    'Order Placed',
    'Fabric Purchased',
    'Started Stitching',
    'Completed Stitching',
    'Ready for Store Pickup',
    'Picked Up'
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.orders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
      this.appointments = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
    }
  }

  toggleTrack(orderId: string) {
    this.expandedTrackIds[orderId] = !this.expandedTrackIds[orderId];
  }

  getStepsForOrder(order: any): string[] {
    const mode = (order.deliveryMode || '').toLowerCase();
    return mode.includes('store') || mode.includes('pickup')
      ? this.storePickupSteps
      : this.homeDeliverySteps;
  }

  getStepIndex(order: any): number {
    const steps = this.getStepsForOrder(order);
    const st = (order.status || '').replace('✅', '').trim().toLowerCase();
    const idx = steps.findIndex(s => s.toLowerCase() === st);
    return idx === -1 ? 0 : idx;
  }

  isCancelled(status: string): boolean {
    return (status || '').toLowerCase().includes('cancel');
  }

  openCancelModal(order: any) {
    this.cancellingOrder = order;
    this.cancelReasonChoice = this.cancelReasonsList[0];
    this.customCancelNote = '';
  }

  closeCancelModal() {
    this.cancellingOrder = null;
  }

  confirmCancelOrder() {
    if (!this.cancellingOrder) return;
    const finalReason =
      this.cancelReasonChoice === 'Other reason' && this.customCancelNote.trim()
        ? this.customCancelNote.trim()
        : this.cancelReasonChoice;

    this.cancellingOrder.status = 'Cancelled';
    this.cancellingOrder.cancelledBy = 'Customer';
    this.cancellingOrder.cancelReason = finalReason;
    localStorage.setItem('eboutiqueOrders', JSON.stringify(this.orders));
    this.cancellingOrder = null;
  }

  cancelAppointment(appt: any) {
    const reason = prompt('Reason for cancelling appointment:', 'Schedule change');
    if (reason === null) return;
    appt.status = 'Cancelled by Customer';
    appt.cancelReason = reason.trim() || 'Cancelled by Customer';
    localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.appointments));
  }
}