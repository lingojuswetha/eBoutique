import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  activeTab: 'orders' | 'appointments' | 'catalog' | 'payments' = 'orders';
  orderFilter = 'ALL';
  cancelledByFilter = 'ALL';
  apptFilter = 'ALL';
  paymentFilter = 'ALL';

  orders: any[] = [];
  appointments: any[] = [];
  catalog: any[] = [];
  expandedAdminTrack: { [key: string]: boolean } = {};

  // Admin Visual Calendar State
  adminCalYear = new Date().getFullYear();
  adminCalMonth = new Date().getMonth();
  adminCalDays: { dateStr: string; dayNum: number | null }[] = [];
  selectedAdminDate = '';

  blockedSlots: { date: string; slot: string; reason: string }[] = [];

  allTimeSlots = [
    { label: '10:30 AM - 11:30 AM', startHour: 10, startMin: 30 },
    { label: '12:00 PM - 01:00 PM', startHour: 12, startMin: 0 },
    { label: '03:00 PM - 04:00 PM', startHour: 15, startMin: 0 },
    { label: '05:00 PM - 06:00 PM', startHour: 17, startMin: 0 },
    { label: '06:30 PM - 07:30 PM', startHour: 18, startMin: 30 }
  ];

  // Exact Home Delivery Stages (with 4-5 Transit Hub Checkpoints)
  homeDeliveryStages = [
    'Order Placed',
    'Fabric Purchased',
    'Started Stitching',
    'Completed Stitching',
    'Dispatched: Boutique Center, Banjara Hills',
    'In Transit: Begumpet Sorting Hub',
    'In Transit: Secunderabad Regional Hub',
    'Arrived: Local Delivery Station',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  // Exact Store Pickup Stages
  storePickupStages = [
    'Order Placed',
    'Fabric Purchased',
    'Started Stitching',
    'Completed Stitching',
    'Ready for Store Pickup',
    'Picked Up',
    'Cancelled'
  ];

  fabricRates: { [key: string]: number } = {
    'Pure Cotton': 280, 'Semi Cotton': 200, 'Rayon': 240,
    'Silk': 650, 'Sattin': 320, 'Net': 300,
    'Organza': 480, 'Jimmichu': 550, 'Jorjet': 380
  };

  dressMeters: { [key: string]: number } = {
    'Blouse': 1.0, 'Short Kurti': 2.0, 'Long Kurti': 2.75,
    'Half Saree': 5.5, 'Baby Frock': 2.0, 'Frock': 3.5,
    'Anarkhali': 4.5, 'Lehenga': 5.0, 'Skirt': 3.0, 'Pant': 2.25, 'Palazzo': 2.5
  };

  fabricKeys = Object.keys(this.fabricRates);
  dressKeys = Object.keys(this.dressMeters);

  newDesign = {
    name: '', category: 'Kurti Designs', partType: '', type: 'Long Kurti',
    fabric: 'Silk', color: 'Rani Pink', price: 1800, stockStatus: 'In Stock',
    customTag: '', description: '',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500'
  };

  stockOptions = ['In Stock', 'Low Stock (Few Meters Left)', 'Out of Stock', 'New Arrival ✨', 'Bestseller 🔥'];

  constructor(private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit() {
    this.buildAdminCalendar();
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllData();
    }
  }

  loadAllData() {
    const rawOrders = JSON.parse(localStorage.getItem('eboutiqueOrders') || '[]');
    this.orders = rawOrders.map((o: any) => {
      const amt = this.parseAmount(o.totalAmount ?? o.total ?? o.amount);
      const fabricAdv = this.parseAmount(
        o.fabricAdvancePaid ??
        (o.items || []).reduce((s: number, it: any) => s + this.parseAmount(it.fabricAdvance), 0)
      );
      const isCancelled = (o.status || '').toLowerCase().includes('cancel');
      return {
        ...o,
        totalAmount: amt,
        fabricAdvancePaid: fabricAdv,
        status: isCancelled ? 'Cancelled' : (o.status || 'Order Placed'),
        cancelledBy: isCancelled ? (o.cancelledBy || 'Customer') : undefined
      };
    });

    this.appointments = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
    this.blockedSlots = JSON.parse(localStorage.getItem('eboutiqueBlockedSlots') || '[]');

    const savedRates = localStorage.getItem('eboutiqueFabricRates');
    if (savedRates) this.fabricRates = JSON.parse(savedRates);

    const savedMeters = localStorage.getItem('eboutiqueDressMeters');
    if (savedMeters) this.dressMeters = JSON.parse(savedMeters);

    const savedCatalog = localStorage.getItem('eboutiqueCustomCatalog');
    if (savedCatalog) this.catalog = JSON.parse(savedCatalog);
  }

  parseAmount(val: any): number {
    if (typeof val === 'number' && !isNaN(val)) return val;
    if (typeof val === 'string') {
      const cleaned = Number(val.replace(/[^0-9.]/g, ''));
      return isNaN(cleaned) ? 0 : cleaned;
    }
    return 0;
  }

  // --- VISUAL CALENDAR (ADMIN: FUTURE SLOTS ONLY BLOCKABLE, BOOKED = BLUE, PAST/BLOCKED = GREY) ---
  get adminMonthLabel(): string {
    return new Date(this.adminCalYear, this.adminCalMonth, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric'
    });
  }

  buildAdminCalendar() {
    const firstDay = new Date(this.adminCalYear, this.adminCalMonth, 1).getDay();
    const totalDays = new Date(this.adminCalYear, this.adminCalMonth + 1, 0).getDate();
    const cells: { dateStr: string; dayNum: number | null }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ dateStr: '', dayNum: null });
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(this.adminCalMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ dateStr: `${this.adminCalYear}-${mm}-${dd}`, dayNum: d });
    }
    this.adminCalDays = cells;
  }

  changeAdminMonth(delta: number) {
    const next = new Date(this.adminCalYear, this.adminCalMonth + delta, 1);
    this.adminCalYear = next.getFullYear();
    this.adminCalMonth = next.getMonth();
    this.buildAdminCalendar();
  }

  getTodayDateStr(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  isAdminPastDate(dateStr: string): boolean {
    return !dateStr || dateStr < this.getTodayDateStr();
  }

  // Only upcoming slots on today or future dates can be blocked
  isAdminPastOrCurrentSlot(dateStr: string, slotObj: { label: string; startHour: number; startMin: number }): boolean {
    if (this.isAdminPastDate(dateStr)) return true;
    if (dateStr !== this.getTodayDateStr()) return false;
    const now = new Date();
    const st = new Date();
    st.setHours(slotObj.startHour, slotObj.startMin, 0, 0);
    return now >= st;
  }

  isDateCustomerBooked(dateStr: string): boolean {
    if (!dateStr) return false;
    return this.appointments.some(
      a => a.date === dateStr && !(a.status || '').toLowerCase().includes('cancel')
    );
  }

  isSlotCustomerBooked(dateStr: string, slotLabel: string): boolean {
    if (!dateStr) return false;
    return this.appointments.some(
      a => a.date === dateStr && a.slot === slotLabel && !(a.status || '').toLowerCase().includes('cancel')
    );
  }

  isAdminBlockedSlot(dateStr: string, slotLabel: string): boolean {
    if (!dateStr) return false;
    return this.blockedSlots.some(b => b.date === dateStr && (b.slot === 'ALL_DAY' || b.slot === slotLabel));
  }

  isDateFullyGreyedAdmin(dateStr: string): boolean {
    if (!dateStr) return true;
    if (this.isAdminPastDate(dateStr)) return true;
    if (this.isDateCustomerBooked(dateStr)) return false;
    return this.allTimeSlots.every(
      s => this.isAdminPastOrCurrentSlot(dateStr, s) || this.isAdminBlockedSlot(dateStr, s.label)
    );
  }

  selectAdminCalDate(dateStr: string) {
    if (!dateStr || this.isAdminPastDate(dateStr)) return;
    this.selectedAdminDate = dateStr;
  }

  toggleBlockNextSlot(slotObj: { label: string; startHour: number; startMin: number }) {
    if (!this.selectedAdminDate || this.isAdminPastOrCurrentSlot(this.selectedAdminDate, slotObj)) {
      alert('Already completed slots cannot be changed.');
      return;
    }
    if (this.isSlotCustomerBooked(this.selectedAdminDate, slotObj.label)) {
      alert('This slot is booked by a customer (Blue).');
      return;
    }

    const existingIdx = this.blockedSlots.findIndex(
      b => b.date === this.selectedAdminDate && b.slot === slotObj.label
    );
    if (existingIdx > -1) {
      this.blockedSlots.splice(existingIdx, 1);
    } else {
      this.blockedSlots.unshift({
        date: this.selectedAdminDate,
        slot: slotObj.label,
        reason: 'Boutique Busy'
      });
    }
    localStorage.setItem('eboutiqueBlockedSlots', JSON.stringify(this.blockedSlots));
  }

  // --- TRACKING & REVENUE ---
  isStorePickup(order: any): boolean {
    const m = (order.deliveryMode || '').toLowerCase();
    return m.includes('store') || m.includes('pickup');
  }

  getStagesForOrder(order: any): string[] {
    return this.isStorePickup(order) ? this.storePickupStages : this.homeDeliveryStages;
  }

  toggleAdminTrack(orderId: string) {
    this.expandedAdminTrack[orderId] = !this.expandedAdminTrack[orderId];
  }

  getOrderCollectedRevenue(o: any): number {
    const total = this.parseAmount(o.totalAmount);
    const fabricAdv = this.parseAmount(o.fabricAdvancePaid);
    const isCancelled = (o.status || '').toLowerCase().includes('cancel');
    const isCashMode = (o.paymentMode || '').toLowerCase().includes('cash') ||
                       (o.paymentMode || '').toLowerCase().includes('cod');

    if (isCancelled) return fabricAdv;
    if (!isCashMode) return total;

    if (this.isStorePickup(o)) {
      return o.storeCashReceived ? total : fabricAdv;
    } else {
      return (o.status || '').toLowerCase() === 'delivered' ? total : fabricAdv;
    }
  }

  get totalRevenue(): number {
    const ordersCollected = this.orders.reduce((sum, o) => sum + this.getOrderCollectedRevenue(o), 0);
    const apptCollected = this.appointments
      .filter(a => !(a.status || '').toLowerCase().includes('cancel'))
      .reduce((sum, a) => sum + this.parseAmount(a.fee ?? 99), 0);
    return ordersCollected + apptCollected;
  }

  get stitchingCount() {
    return this.orders.filter(o =>
      ['Order Placed', 'Fabric Purchased', 'Started Stitching', 'Completed Stitching'].includes(o.status)
    ).length;
  }

  get pickupReadyCount() {
    return this.orders.filter(o => o.status === 'Ready for Store Pickup').length;
  }

  get inTransitCount() {
    return this.orders.filter(o =>
      (o.status || '').includes('Transit') ||
      (o.status || '').includes('Dispatched') ||
      (o.status || '').includes('Arrived') ||
      o.status === 'Out for Delivery'
    ).length;
  }

  get deliveredCount() {
    return this.orders.filter(o => o.status === 'Delivered' || o.status === 'Picked Up').length;
  }

  get cancelledCount() {
    return this.orders.filter(o => (o.status || '').toLowerCase().includes('cancel')).length;
  }

  get filteredOrders() {
    if (this.orderFilter === 'ALL') return this.orders;
    if (this.orderFilter === 'STITCHING') {
      return this.orders.filter(o =>
        ['Order Placed', 'Fabric Purchased', 'Started Stitching', 'Completed Stitching'].includes(o.status)
      );
    }
    if (this.orderFilter === 'CANCELLED') {
      const allC = this.orders.filter(o => (o.status || '').toLowerCase().includes('cancel'));
      if (this.cancelledByFilter === 'OWNER') return allC.filter(o => (o.cancelledBy || '').toLowerCase() === 'owner');
      if (this.cancelledByFilter === 'CUSTOMER') return allC.filter(o => (o.cancelledBy || 'customer').toLowerCase() === 'customer');
      return allC;
    }
    return this.orders.filter(o => o.status === this.orderFilter);
  }

  get filteredAppointments() {
    if (this.apptFilter === 'ALL') return this.appointments;
    if (this.apptFilter === 'READY') return this.appointments.filter(a => (a.status || '').includes('Upcoming'));
    if (this.apptFilter === 'COMPLETED') return this.appointments.filter(a => (a.status || '').includes('Done') || (a.status || '').includes('Completed'));
    if (this.apptFilter === 'CANCELLED') return this.appointments.filter(a => (a.status || '').toLowerCase().includes('cancel'));
    return this.appointments;
  }

  get paymentLedger() {
    const orderRows = this.orders.map(o => ({
      refId: '#' + o.orderId,
      customerName: o.customerName || 'Customer',
      category: `Outfit Order (${o.deliveryMode || 'Delivery'})`,
      date: o.orderDate || 'Recent',
      paymentMode: o.paymentMode || 'Online',
      upiId: o.upiId || ((o.paymentMode || '').toLowerCase().includes('upi') ? 'Verified UPI Txn' : '—'),
      amount: this.getOrderCollectedRevenue(o),
      totalBill: o.totalAmount,
      status: this.getOrderCollectedRevenue(o) >= o.totalAmount ? 'Fully Collected ✅' : `Advance Collected (₹${o.totalAmount - this.getOrderCollectedRevenue(o)} Pending)`
    }));

    const apptRows = this.appointments.map(a => ({
      refId: a.apptId,
      customerName: a.customerName || 'Customer',
      category: 'Appointment (' + a.type + ')',
      date: a.date + ' • ' + a.slot,
      paymentMode: a.paymentMode || 'Online UPI',
      upiId: a.upiId || 'UPI / Online',
      amount: (a.status || '').toLowerCase().includes('cancel') ? 0 : this.parseAmount(a.fee ?? 99),
      totalBill: this.parseAmount(a.fee ?? 99),
      status: a.status
    }));

    const combined = [...orderRows, ...apptRows];
    if (this.paymentFilter === 'ALL') return combined;
    if (this.paymentFilter === 'ONLINE') return combined.filter(p => !p.paymentMode.toLowerCase().includes('cash'));
    if (this.paymentFilter === 'UPI') return combined.filter(p => p.paymentMode.toLowerCase().includes('upi'));
    if (this.paymentFilter === 'CASH') return combined.filter(p => p.paymentMode.toLowerCase().includes('cash'));
    return combined;
  }

  isCustomerCancelledOrder(order: any): boolean {
    return (order.status || '').toLowerCase().includes('cancel') &&
           (order.cancelledBy || 'Customer').toLowerCase() === 'customer';
  }

  isCustomerCancelledAppt(appt: any): boolean {
    return (appt.status || '').toLowerCase().includes('cancelled by customer');
  }

  updateOrderStatus(order: any, newStatus: string) {
    if (this.isCustomerCancelledOrder(order)) return;
    if (newStatus === 'Cancelled') {
      const reason = prompt('Reason for cancelling this order:', 'Fabric / Tailor slot unavailable');
      if (reason === null) return;
      order.status = 'Cancelled';
      order.cancelledBy = 'Owner';
      order.cancelReason = reason.trim() || 'Cancelled by Owner';
    } else {
      order.status = newStatus;
      delete order.cancelledBy;
      delete order.cancelReason;
    }
    localStorage.setItem('eboutiqueOrders', JSON.stringify(this.orders));
  }

  toggleStoreCashReceived(order: any) {
    order.storeCashReceived = !order.storeCashReceived;
    if (order.storeCashReceived && order.status === 'Ready for Store Pickup') {
      order.status = 'Picked Up';
    }
    localStorage.setItem('eboutiqueOrders', JSON.stringify(this.orders));
  }

  approveApptCredit(order: any) {
    if (order.apptCreditApproved) return;
    const currentTotal = this.parseAmount(order.totalAmount);
    if (currentTotal > 99) {
      order.originalAmount = currentTotal;
      order.totalAmount = currentTotal - 99;
      order.apptCreditAdjusted = 99;
      order.apptCreditApproved = true;
      localStorage.setItem('eboutiqueOrders', JSON.stringify(this.orders));
    }
  }

  updateApptStatus(appt: any, status: string) {
    if (this.isCustomerCancelledAppt(appt)) return;
    if (status === 'Cancelled by Owner') {
      const reason = prompt('Reason for cancelling appointment:', 'Designer unavailable');
      if (reason === null) return;
      appt.status = 'Cancelled by Owner';
      appt.cancelReason = reason.trim() || 'Cancelled by Owner';
    } else {
      appt.status = status;
    }
    localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.appointments));
  }

  onImageSelected(event: any, targetItem?: any) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (targetItem) {
        targetItem.image = reader.result as string;
        this.updateCatalogItem(targetItem);
      } else {
        this.newDesign.image = reader.result as string;
      }
    };
    reader.readAsDataURL(file);
  }

  saveRatesAndMeters() {
    localStorage.setItem('eboutiqueFabricRates', JSON.stringify(this.fabricRates));
    localStorage.setItem('eboutiqueDressMeters', JSON.stringify(this.dressMeters));
    alert('Saved fabric rates & hidden dress meter rules ✅');
  }

  addDesignItem() {
    if (!this.newDesign.name.trim()) return;
    if (this.newDesign.category === 'Front Neck Designs') this.newDesign.partType = 'Front';
    else if (this.newDesign.category === 'Back Neck Designs') this.newDesign.partType = 'Back';
    else if (this.newDesign.category === 'Hand Designs') this.newDesign.partType = 'Hand';
    else if (this.newDesign.category === 'Bottom Designs') this.newDesign.partType = 'Bottom';
    else if (this.newDesign.category === 'Blouse Designs') this.newDesign.partType = 'Blouse';
    else if (this.newDesign.category === 'Skirt Designs') this.newDesign.partType = 'Skirt';
    else if (this.newDesign.category === 'Chunni Designs') this.newDesign.partType = 'Chunni';
    else this.newDesign.partType = 'Front';

    this.catalog.unshift({ ...this.newDesign });
    localStorage.setItem('eboutiqueCustomCatalog', JSON.stringify(this.catalog));
    this.newDesign.name = '';
    this.newDesign.description = '';
  }

  updateCatalogItem(item: any) {
    localStorage.setItem('eboutiqueCustomCatalog', JSON.stringify(this.catalog));
  }

  removeDesignItem(index: number) {
    if (confirm('Remove this model?')) {
      this.catalog.splice(index, 1);
      localStorage.setItem('eboutiqueCustomCatalog', JSON.stringify(this.catalog));
    }
  }

  logout() {
    localStorage.removeItem('currentUserName');
    this.router.navigate(['/']);
  }
}