import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface TrackingStep {
  title: string;
  desc: string;
  dateText: string;
  done: boolean;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {
  activeTab: 'orders' | 'appointments' = 'orders';
  allOrders: any[] = [];
  appointments: any[] = [];

  selectedOrder: any = null;
  trackingSteps: TrackingStep[] = [];

  cancelTarget: { type: 'order' | 'appointment'; id: string } | null = null;
  selectedCancelReason = '';
  customCancelReason = '';

  cancelReasons = [
    'Ordered by mistake',
    'Want to change dress size / measurements',
    'Want to change fabric or colour',
    'Delivery / Pickup date is too late',
    'Rescheduling / Personal emergency'
  ];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.allOrders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
    const rawAppts = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');

    // Automatically mark past-date upcoming appointments as "Missed / Expired ⏰"
    const todayStr = new Date().toISOString().split('T')[0];
    this.appointments = rawAppts.map((ap: any, idx: number) => {
      if (!ap.apptId) ap.apptId = 'APT-' + (1000 + idx);
      if (!ap.status) ap.status = 'Upcoming ✅';

      if (ap.status.includes('Upcoming') && ap.date && ap.date < todayStr) {
        return { ...ap, status: 'Missed / Expired ⏰' };
      }
      return ap;
    });

    localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.appointments));
  }

  // ORDERS FILTERS: Active vs History (Only Delivered & Cancelled)
  get activeOrders() {
    return this.allOrders.filter(
      o => !o.status.includes('Delivered') && !o.status.includes('Cancelled')
    );
  }

  get orderHistory() {
    return this.allOrders.filter(
      o => o.status.includes('Delivered') || o.status.includes('Cancelled')
    );
  }

  // APPOINTMENTS FILTERS: Active vs History (Done, Cancelled, Missed/Expired)
  get activeAppointments() {
    return this.appointments.filter(
      a => !a.status.includes('Done') && !a.status.includes('Cancelled') && !a.status.includes('Missed')
    );
  }

  get appointmentHistory() {
    return this.appointments.filter(
      a => a.status.includes('Done') || a.status.includes('Cancelled') || a.status.includes('Missed')
    );
  }

  // Move Order to Delivered -> Goes to Order History
  markOrderDelivered(orderId: string) {
    this.allOrders = this.allOrders.map(ord => {
      if (ord.orderId === orderId) {
        return {
          ...ord,
          status: 'Delivered ✅',
          deliveredDate: new Date().toLocaleDateString('en-IN')
        };
      }
      return ord;
    });
    localStorage.setItem('eboutiqueOrders', JSON.stringify(this.allOrders));
    alert(`Order ${orderId} marked as Delivered and moved to Order History!`);
  }

  // Move Appointment to Done -> Goes to Appointment History
  markAppointmentDone(apptId: string) {
    this.appointments = this.appointments.map(ap => {
      if (ap.apptId === apptId) {
        return { ...ap, status: 'Done ✅' };
      }
      return ap;
    });
    localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.appointments));
    alert('Appointment marked as Done and moved to Appointment History!');
  }

  private addDaysLabel(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  openOrderDetails(order: any) {
    this.selectedOrder = order;
    const isDelivered = order.status.includes('Delivered');

    const commonSteps: TrackingStep[] = [
      { title: 'Order Placed ✅', desc: 'Your boutique order and measurements are confirmed.', dateText: `Completed on ${order.orderDate}`, done: true },
      { title: 'Fabric Purchased 🧵', desc: 'Selected cloth and matching lining materials sourced.', dateText: `Completed on ${this.addDaysLabel(1)}`, done: true },
      { title: 'Stitching Started ✂️', desc: 'Master tailor started cutting and stitching your outfit.', dateText: `Completed on ${this.addDaysLabel(2)}`, done: true },
      { title: 'Stitching Completed 👗', desc: 'Final fitting check, embroidery & finishing completed.', dateText: `Completed on ${this.addDaysLabel(4)}`, done: isDelivered },
      { title: 'Packed 📦', desc: 'Steam ironed and safely packed in boutique garment bag.', dateText: `Completed on ${this.addDaysLabel(5)}`, done: isDelivered }
    ];

    if (order.deliveryType === 'Store Pickup') {
      this.trackingSteps = [
        ...commonSteps,
        {
          title: 'Ready for Store Pickup 🏪',
          desc: 'Available at eBoutique Studio, Banjara Hills, Hyderabad.',
          dateText: isDelivered ? `Picked up on ${order.deliveredDate}` : `Ready by ${order.expectedDate}`,
          done: isDelivered
        }
      ];
    } else {
      const destCity = order.address?.village || order.address?.district || 'Your City';
      this.trackingSteps = [
        ...commonSteps,
        { title: 'Shipped from Boutique 🚚', desc: 'Handed over to eBoutique Express Courier.', dateText: `Date: ${this.addDaysLabel(5)}`, done: isDelivered },
        { title: 'Arrived at Hyderabad Central Hub 📍', desc: 'Package scanned at main dispatch facility.', dateText: `Date: ${this.addDaysLabel(6)}`, done: isDelivered },
        { title: `Reached ${order.address?.district || 'Regional'} Sorting Hub 🛣️`, desc: 'In transit towards your destination district.', dateText: `Date: ${this.addDaysLabel(6)}`, done: isDelivered },
        { title: `Arrived at ${destCity} Local Delivery Center 🏢`, desc: 'Package reached your nearest delivery station.', dateText: `Date: ${order.expectedDate}`, done: isDelivered },
        { title: 'Out for Delivery 🛵', desc: 'Delivery executive is on the way to your address.', dateText: `Date: ${order.expectedDate}`, done: isDelivered },
        {
          title: `Delivered on ${order.deliveredDate || order.expectedDate} 🎉`,
          desc: `Delivered to ${order.address?.fullName || 'Customer'}.`,
          dateText: isDelivered ? `Delivered on ${order.deliveredDate}` : `Expected Delivery: ${order.expectedDate}`,
          done: isDelivered
        }
      ];
    }
  }

  openCancelModal(type: 'order' | 'appointment', id: string) {
    this.cancelTarget = { type, id };
    this.selectedCancelReason = '';
    this.customCancelReason = '';
  }

  confirmCancel() {
    if (!this.cancelTarget) return;
    const finalReason = this.selectedCancelReason === 'Other' ? this.customCancelReason.trim() : this.selectedCancelReason;
    if (!finalReason) {
      alert('Please select or write a reason for cancellation.');
      return;
    }

    if (this.cancelTarget.type === 'order') {
      this.allOrders = this.allOrders.map(ord =>
        ord.orderId === this.cancelTarget?.id
          ? { ...ord, status: 'Order Cancelled ❌', cancelledDate: new Date().toLocaleDateString('en-IN'), cancelReason: finalReason }
          : ord
      );
      localStorage.setItem('eboutiqueOrders', JSON.stringify(this.allOrders));
    } else {
      this.appointments = this.appointments.map(ap =>
        ap.apptId === this.cancelTarget?.id
          ? { ...ap, status: 'Cancelled ❌', cancelReason: finalReason }
          : ap
      );
      localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.appointments));
    }

    this.cancelTarget = null;
    alert('Cancelled and moved to History!');
  }
}