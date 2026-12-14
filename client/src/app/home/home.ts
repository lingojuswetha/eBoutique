import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

interface MeasurementField {
  key: string;
  label: string;
  iconUrl: string;
  section?: string;
  placeholder?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  firstName = 'User';
  searchText = '';
  selectedDress = '';
  selectedCloth = '';
  selectedColour = '';

  showAppointmentModal = false;
  appointment = {
    type: 'In-Store Boutique Visit',
    date: '',
    slot: '10:30 AM - 12:00 PM',
    notes: '',
    paymentMode: 'Online Payment'
  };

  wishlistCount = 0;
  cartCount = 0;

  measurements: { [key: string]: number | null } = {};
  activeMeasurements: MeasurementField[] = [];

  // Updated Dress Options ('Palazzo' instead of 'Palazzo Set')
  dressOptions = [
    'Lehenga', 'Baby Frock', 'Frock', 'Long Kurti', 'Short Kurti',
    'Blouse', 'Anarkali', 'Skirt', 'Pant', 'Half Saree (Langa Voni)',
    'Gown', 'Sharara Suit', 'Palazzo'
  ];

  clothOptions = [
    'Pure Cotton', 'Semi Cotton', 'Rayon', 'Silk', 'Satin',
    'Net', 'Organza', 'Jimmy Choo', 'Georgette', 'Banarasi Silk',
    'Chiffon', 'Velvet', 'Linen', 'Kalamkari Cotton', 'Crepe'
  ];

  colourOptions = [
    'White', 'Half White', 'Red', 'Rose Red', 'Pink', 'Baby Pink',
    'Rani Pink', 'Green', 'Parrot Green', 'Rama Green', 'Dark Green',
    'Bottle Green', 'Black', 'Grey', 'Blue', 'Royal Blue', 'Navy Blue',
    'Sky Blue', 'Yellow', 'Mustard Yellow', 'Maroon', 'Lavender',
    'Peach', 'Gold', 'Wine'
  ];

  private makeIcon(text: string): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50">
      <rect width="50" height="50" fill="#fce4ec"/>
      <path d="M15 10 L35 10 L40 20 L33 23 L33 42 L17 42 L17 23 L10 20 Z" fill="none" stroke="#880e4f" stroke-width="2"/>
      <line x1="12" y1="28" x2="38" y2="28" stroke="#d81b60" stroke-width="2" stroke-dasharray="3,2"/>
      <text x="25" y="48" font-size="8" font-family="Arial" fill="#880e4f" text-anchor="middle" font-weight="bold">${text}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  dresses = [
    { name: 'Bridal Silk Lehenga', type: 'Lehenga', fabric: 'Silk', color: 'Rani Pink', price: 4500, image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500' },
    { name: 'Pastel Organza Anarkali', type: 'Anarkali', fabric: 'Organza', color: 'Baby Pink', price: 3200, image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500' },
    { name: 'Designer Maggam Blouse', type: 'Blouse', fabric: 'Silk', color: 'Bottle Green', price: 1800, image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500' },
    { name: 'Floral Georgette Long Kurti', type: 'Long Kurti', fabric: 'Georgette', color: 'Yellow', price: 1450, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500' },
    { name: 'Jimmy Choo Party Gown', type: 'Gown', fabric: 'Jimmy Choo', color: 'Wine', price: 3800, image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500' },
    { name: 'Pure Cotton Casual Kurti', type: 'Short Kurti', fabric: 'Pure Cotton', color: 'Rama Green', price: 950, image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500' }
  ];

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const storedName = localStorage.getItem('currentUserName');
      if (storedName && storedName.trim() !== '') {
        this.firstName = storedName.trim().split(' ')[0];
      }
      this.updateCounts();
    }
  }

  updateCounts() {
    if (!isPlatformBrowser(this.platformId)) return;
    const w = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
    const c = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    this.wishlistCount = w.length;
    this.cartCount = c.length;
  }

  get filteredDresses() {
    return this.dresses.filter(d => {
      const matchesSearch = !this.searchText ||
        d.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
        d.type.toLowerCase().includes(this.searchText.toLowerCase()) ||
        d.fabric.toLowerCase().includes(this.searchText.toLowerCase());
      const matchesType = !this.selectedDress || d.type === this.selectedDress;
      return matchesSearch && matchesType;
    });
  }

  onDressChange() {
    this.measurements = {};
    const dress = this.selectedDress;

    if (dress === 'Lehenga' || dress === 'Skirt') {
      this.activeMeasurements = [
        { key: 'height', label: `${dress} Height (Inches)`, iconUrl: this.makeIcon('HEIGHT') },
        { key: 'waist', label: 'Waist Round (Inches)', iconUrl: this.makeIcon('WAIST') }
      ];
    } else if (dress === 'Pant') {
      this.activeMeasurements = [
        { key: 'waist', label: 'Waist Size (Inches)', iconUrl: this.makeIcon('WAIST') },
        { key: 'height', label: 'Pant Height (Inches)', iconUrl: this.makeIcon('HEIGHT') }
      ];
    } else if (dress === 'Palazzo') {
      this.activeMeasurements = [
        { key: 'waistLoose', label: 'Waist Loose (Inches)', iconUrl: this.makeIcon('W-LOOSE') },
        { key: 'height', label: 'Palazzo Height (Inches)', iconUrl: this.makeIcon('HEIGHT') }
      ];
    } else if (dress === 'Blouse') {
      this.activeMeasurements = [
        { key: 'yokeHeight', label: 'Yoke Part Height', iconUrl: this.makeIcon('YOKE') },
        { key: 'waistHeight', label: 'Waist Height', iconUrl: this.makeIcon('WAIST') },
        { key: 'armHole', label: 'Arm Hole Round', iconUrl: this.makeIcon('ARM') },
        { key: 'handLength', label: 'Hand Length', iconUrl: this.makeIcon('H-LEN') },
        { key: 'handLoose', label: 'Hand Loose', iconUrl: this.makeIcon('H-LOOSE') },
        { key: 'bust', label: 'Bust Size', iconUrl: this.makeIcon('BUST') },
        { key: 'neckWidth', label: 'Neck Width', iconUrl: this.makeIcon('N-WID') },
        { key: 'neckDeep', label: 'Neck Deep', iconUrl: this.makeIcon('N-DEEP') }
      ];
    } else if (dress === 'Half Saree (Langa Voni)') {
      // Set default editable Voni length to 2.65 meters
      this.measurements['voniLength'] = 2.65;

      this.activeMeasurements = [
        // Blouse Section
        { section: '1. Blouse Measurements (Inches)', key: 'yokeHeight', label: 'Yoke Part Height', iconUrl: this.makeIcon('YOKE') },
        { key: 'waistHeight', label: 'Waist Height', iconUrl: this.makeIcon('WAIST') },
        { key: 'armHole', label: 'Arm Hole Round', iconUrl: this.makeIcon('ARM') },
        { key: 'handLength', label: 'Hand Length', iconUrl: this.makeIcon('H-LEN') },
        { key: 'handLoose', label: 'Hand Loose', iconUrl: this.makeIcon('H-LOOSE') },
        { key: 'bust', label: 'Bust Size', iconUrl: this.makeIcon('BUST') },
        { key: 'neckWidth', label: 'Neck Width', iconUrl: this.makeIcon('N-WID') },
        { key: 'neckDeep', label: 'Neck Deep', iconUrl: this.makeIcon('N-DEEP') },
        // Skirt Section
        { section: '2. Skirt (Langa) Measurements (Inches)', key: 'skirtHeight', label: 'Skirt Height', iconUrl: this.makeIcon('HEIGHT') },
        { key: 'skirtWaist', label: 'Skirt Waist Round', iconUrl: this.makeIcon('WAIST') },
        // Voni (Dupatta) Section
        { section: '3. Voni / Dupatta Length (Meters)', key: 'voniLength', label: 'Voni Length (Meters - Editable)', iconUrl: this.makeIcon('2.65M'), placeholder: '2.65' }
      ];
    } else if (dress === 'Long Kurti' || dress === 'Short Kurti') {
      this.activeMeasurements = [
        { key: 'length', label: 'Kurti Length', iconUrl: this.makeIcon('LENGTH') },
        { key: 'loose', label: 'Body Loose', iconUrl: this.makeIcon('LOOSE') },
        { key: 'handLength', label: 'Hand Length', iconUrl: this.makeIcon('H-LEN') },
        { key: 'handLoose', label: 'Hand Loose', iconUrl: this.makeIcon('H-LOOSE') }
      ];
    } else if (dress === 'Anarkali' || dress === 'Gown') {
      this.activeMeasurements = [
        { key: 'fullHeight', label: 'Full Height', iconUrl: this.makeIcon('HEIGHT') },
        { key: 'yokeHeight', label: 'Yoke Part Height', iconUrl: this.makeIcon('YOKE') },
        { key: 'bustLoose', label: 'Bust Loose', iconUrl: this.makeIcon('B-LOOSE') },
        { key: 'waistLoose', label: 'Waist Loose', iconUrl: this.makeIcon('W-LOOSE') },
        { key: 'handLength', label: 'Hand Length', iconUrl: this.makeIcon('H-LEN') },
        { key: 'handLoose', label: 'Hand Loose', iconUrl: this.makeIcon('H-LOOSE') }
      ];
    } else if (dress === 'Sharara Suit') {
      this.activeMeasurements = [
        // Top Section
        { section: '1. Top Measurements (Inches)', key: 'topHeight', label: 'Top Height', iconUrl: this.makeIcon('T-HGT') },
        { key: 'handLength', label: 'Hand Length', iconUrl: this.makeIcon('H-LEN') },
        { key: 'handLoose', label: 'Hand Loose', iconUrl: this.makeIcon('H-LOOSE') },
        { key: 'bustLoose', label: 'Bust Loose', iconUrl: this.makeIcon('B-LOOSE') },
        { key: 'waistLoose', label: 'Waist Loose', iconUrl: this.makeIcon('W-LOOSE') },
        // Bottom Section
        { section: '2. Bottom (Sharara) Measurements (Inches)', key: 'bottomWaistLoose', label: 'Bottom Waist Loose', iconUrl: this.makeIcon('B-WAIST') },
        { key: 'bottomHeight', label: 'Bottom Height', iconUrl: this.makeIcon('B-HGT') }
      ];
    } else if (dress === 'Frock' || dress === 'Baby Frock') {
      this.activeMeasurements = [
        { key: 'height', label: 'Frock Length', iconUrl: this.makeIcon('LENGTH') },
        { key: 'chest', label: 'Chest Round', iconUrl: this.makeIcon('CHEST') },
        { key: 'waist', label: 'Waist Round', iconUrl: this.makeIcon('WAIST') }
      ];
    } else {
      this.activeMeasurements = [];
    }
  }

  quickSelectDress(item: any) {
    this.selectedDress = item.type;
    this.selectedCloth = item.fabric;
    this.selectedColour = item.color;
    this.onDressChange();
  }

  addToWishlist(item: any) {
    const wishlist = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
    if (!wishlist.some((w: any) => w.name === item.name)) {
      wishlist.push(item);
      localStorage.setItem('eboutiqueWishlist', JSON.stringify(wishlist));
      this.updateCounts();
      alert(`${item.name} added to Wishlist ❤️`);
    } else {
      alert('Already in your Wishlist!');
    }
  }

  addToCart(item: any) {
    const cart = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    cart.push({ ...item, customDetails: 'Standard Design' });
    localStorage.setItem('eboutiqueCart', JSON.stringify(cart));
    this.updateCounts();
    alert(`${item.name} added to Cart 🛍️`);
  }

  addCustomOrderToCart() {
    const cart = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');
    cart.push({
      name: `Custom ${this.selectedDress}`,
      type: this.selectedDress,
      fabric: this.selectedCloth || 'Selected Fabric',
      color: this.selectedColour || 'Selected Color',
      price: 2500,
      image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500',
      customDetails: JSON.stringify(this.measurements)
    });
    localStorage.setItem('eboutiqueCart', JSON.stringify(cart));
    this.updateCounts();
    alert(`Custom ${this.selectedDress} added to your Cart 🛍️!`);
  }

  proceedAppointmentBooking() {
    if (!this.appointment.date) {
      alert('Please select an appointment date!');
      return;
    }

    const newAppt = {
      apptId: 'APT-' + Math.floor(10000 + Math.random() * 90000),
      ...this.appointment,
      fee: 99,
      status: 'Upcoming ✅',
      creditUsed: false
    };

    if (this.appointment.paymentMode === 'Online Payment') {
      localStorage.setItem('eboutiquePendingPayment', JSON.stringify({
        purpose: 'appointment',
        title: `Boutique Appointment (${newAppt.type})`,
        refId: newAppt.apptId,
        total: 99,
        payload: newAppt
      }));
      this.showAppointmentModal = false;
      this.router.navigate(['/payment']);
    } else {
      const existing = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
      existing.unshift({ ...newAppt, paymentStatus: 'Cash (₹99 Pending at Store)' });
      localStorage.setItem('eboutiqueAppointments', JSON.stringify(existing));
      this.showAppointmentModal = false;
      alert(`Appointment Booked! ID: ${newAppt.apptId}\nPay ₹99 Cash at store. ₹99 will be adjusted when you place an order.`);
    }
  }

  logout() {
    localStorage.removeItem('currentUserName');
    this.router.navigate(['/']);
  }
}