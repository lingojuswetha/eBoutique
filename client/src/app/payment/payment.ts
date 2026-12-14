import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class Payment implements OnInit {
  orderData: any = null;
  pendingPayment: any = null;
  method: 'UPI' | 'Card' | 'NetBanking' = 'UPI';
  upiId = '';
  cardNumber = '';
  expiry = '';
  cvv = '';
  bankName = 'SBI';
  errorMessage = '';
  paymentSuccess = false;

  constructor(private router: Router) {}

  ngOnInit() {
    const apptPay = localStorage.getItem('eboutiquePendingPayment');
    const orderPay = localStorage.getItem('eboutiquePendingOrder');

    if (apptPay) {
      this.pendingPayment = JSON.parse(apptPay);
      this.orderData = {
        orderId: this.pendingPayment.refId,
        total: this.pendingPayment.total
      };
    } else if (orderPay) {
      this.orderData = JSON.parse(orderPay);
    } else {
      this.router.navigate(['/home']);
    }
  }

  confirmPayment() {
    this.errorMessage = '';
    if (this.method === 'UPI' && !this.upiId.includes('@')) {
      this.errorMessage = 'Please enter a valid UPI ID (e.g. name@upi).';
      return;
    }
    if (this.method === 'Card' && (this.cardNumber.length < 12 || !this.expiry || !this.cvv)) {
      this.errorMessage = 'Please enter valid card details.';
      return;
    }

    if (this.pendingPayment && this.pendingPayment.purpose === 'appointment') {
      // Save Confirmed Appointment after ₹99 Online Payment
      const confirmedAppt = {
        ...this.pendingPayment.payload,
        paymentStatus: `Paid ₹99 Online (${this.method}) ✅`,
        status: 'Upcoming ✅'
      };
      const appts = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
      appts.unshift(confirmedAppt);
      localStorage.setItem('eboutiqueAppointments', JSON.stringify(appts));
      localStorage.removeItem('eboutiquePendingPayment');
    } else {
      // Save Confirmed Order after Online Payment
      const finalOrder = {
        ...this.orderData,
        paymentMode: `Online (${this.method})`,
        paymentStatus: 'Paid Online ✅',
        status: 'Order Placed ✅'
      };
      const existingOrders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
      existingOrders.unshift(finalOrder);
      localStorage.setItem('eboutiqueOrders', JSON.stringify(existingOrders));

      // Mark appointment ₹99 credit used if applied
      if (this.orderData.creditedApptId) {
        const appts = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]').map((a: any) =>
          a.apptId === this.orderData.creditedApptId ? { ...a, creditUsed: true, status: 'Done ✅' } : a
        );
        localStorage.setItem('eboutiqueAppointments', JSON.stringify(appts));
      }

      localStorage.removeItem('eboutiquePendingOrder');
      localStorage.removeItem('eboutiqueCart');
    }

    this.paymentSuccess = true;
    setTimeout(() => {
      this.router.navigate(['/orders']);
    }, 2500);
  }
}