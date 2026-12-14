import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {
  cartItems: any[] = [];
  deliveryType: 'Home Delivery' | 'Store Pickup' = 'Home Delivery';
  paymentMode: 'Cash on Delivery' | 'Online Payment' = 'Cash on Delivery';
  expectedDate = '';
  errorMessage = '';

  // Appointment ₹99 Credit Adjustment
  hasAppointmentCredit = false;
  creditedApptId = '';

  address = {
    fullName: '',
    phone: '',
    altPhone: '',
    state: '',
    district: '',
    mandal: '',
    village: '',
    pincode: '',
    houseNo: '',
    apartment: '',
    street: '',
    landmark: ''
  };

  // All 28 Indian States & 8 Union Territories
  indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
    'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.cartItems = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    this.calculateExpectedDate();
    this.checkAppointmentCredit();
  }

  calculateExpectedDate() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    this.expectedDate = date.toLocaleDateString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  checkAppointmentCredit() {
    const appts = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
    const validAppt = appts.find((a: any) => !a.status?.includes('Cancelled') && !a.creditUsed);
    if (validAppt) {
      this.hasAppointmentCredit = true;
      this.creditedApptId = validAppt.apptId;
    }
  }

  get subTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + Number(item.price), 0);
  }

  get totalAmount(): number {
    const discount = this.hasAppointmentCredit && this.subTotal > 99 ? 99 : 0;
    return this.subTotal - discount;
  }

  removeFromCart(index: number) {
    this.cartItems.splice(index, 1);
    localStorage.setItem('eboutiqueCart', JSON.stringify(this.cartItems));
  }

  moveToWishlist(index: number) {
    const item = this.cartItems[index];
    const wishlist = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
    if (!wishlist.some((w: any) => w.name === item.name)) {
      wishlist.push(item);
      localStorage.setItem('eboutiqueWishlist', JSON.stringify(wishlist));
    }
    this.removeFromCart(index);
    alert(`${item.name} moved to Wishlist ❤️`);
  }

  markAppointmentCreditUsed() {
    if (!this.hasAppointmentCredit) return;
    const appts = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]').map((a: any) => {
      if (a.apptId === this.creditedApptId) {
        return { ...a, creditUsed: true, status: 'Done ✅' };
      }
      return a;
    });
    localStorage.setItem('eboutiqueAppointments', JSON.stringify(appts));
  }

  proceedCheckout() {
    this.errorMessage = '';

    if (this.deliveryType === 'Home Delivery') {
      const a = this.address;
      if (!a.fullName || !a.phone || !a.state || !a.district || !a.mandal ||
          !a.village || !a.pincode || !a.houseNo || !a.street || !a.landmark) {
        this.errorMessage = 'Please fill all required (*) Home Delivery address fields.';
        return;
      }
    }

    const pendingOrder = {
      orderId: 'EB-' + Math.floor(100000 + Math.random() * 900000),
      orderDate: new Date().toLocaleDateString('en-IN'),
      expectedDate: this.expectedDate,
      deliveryType: this.deliveryType,
      address: this.deliveryType === 'Home Delivery' ? this.address : 'Store Pickup - Banjara Hills, Hyderabad',
      paymentMode: this.paymentMode,
      total: this.totalAmount,
      creditedApptId: this.hasAppointmentCredit ? this.creditedApptId : '',
      items: this.cartItems
    };

    if (this.paymentMode === 'Online Payment') {
      localStorage.setItem('eboutiquePendingOrder', JSON.stringify(pendingOrder));
      this.router.navigate(['/payment']);
    } else {
      const finalOrder = {
        ...pendingOrder,
        paymentStatus: 'Cash on Delivery (Pending)',
        status: 'Order Placed ✅'
      };
      const existingOrders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
      existingOrders.unshift(finalOrder);
      localStorage.setItem('eboutiqueOrders', JSON.stringify(existingOrders));

      this.markAppointmentCreditUsed();
      localStorage.removeItem('eboutiqueCart');
      this.cartItems = [];

      alert('Order Placed Successfully via Cash on Delivery! ✅');
      this.router.navigate(['/orders']);
    }
  }
}