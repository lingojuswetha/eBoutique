import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  userName = 'User';
  currentUserFull = 'Customer';
  searchQuery = '';
  studioMode: 'browse' | 'mixmatch' = 'browse';

  // 3 Exact Outfit Modes:
  // 'saree' -> Front, Back, Hand (3 dots)
  // 'kurthi' -> Front, Back, Hand, Bottom (4 dots)
  // 'halfsaree' -> Blouse, Skirt, Chunni (3 dots)
  mixModelType: 'saree' | 'kurthi' | 'halfsaree' = 'saree';

  selectedProduct: any = null;
  activeGalleryImg = '';

  activeHotspot = 'Front';
  partSearchQuery = '';
  selectedOutfitParts: { [key: string]: any } = {
    Front: null,
    Back: null,
    Hand: null,
    Bottom: null,
    Blouse: null,
    Skirt: null,
    Chunni: null
  };

  replacePrompt: { slot: string; newItem: any } | null = null;
  editingCartIndex: number | null = null;

  selectedDress = 'Blouse';
  selectedFabric = 'Silk';
  selectedColor = 'Rani Pink';
  sizeMode: 'standard' | 'custom' = 'standard';
  selectedStandardSize = '34 / M (Bust 34", Waist 28")';

  measurements: { [key: string]: number } = {
    bust: 34,
    waist: 28,
    hip: 37,
    length: 42
  };

  indianSizeChart = [
    { label: '24 / XXS (Bust 24", Waist 20", Hip 27")', bust: 24, waist: 20, hip: 27 },
    { label: '26 / XXS (Bust 26", Waist 22", Hip 29")', bust: 26, waist: 22, hip: 29 },
    { label: '28 / XS (Bust 28", Waist 24", Hip 31")', bust: 28, waist: 24, hip: 31 },
    { label: '30 / S (Bust 30", Waist 26", Hip 33")', bust: 30, waist: 26, hip: 33 },
    { label: '32 / S-M (Bust 32", Waist 27", Hip 35")', bust: 32, waist: 27, hip: 35 },
    { label: '34 / M (Bust 34", Waist 28", Hip 37")', bust: 34, waist: 28, hip: 37 },
    { label: '36 / L (Bust 36", Waist 30", Hip 39")', bust: 36, waist: 30, hip: 39 },
    { label: '38 / XL (Bust 38", Waist 32", Hip 41")', bust: 38, waist: 32, hip: 41 },
    { label: '40 / XXL (Bust 40", Waist 34", Hip 43")', bust: 40, waist: 34, hip: 43 },
    { label: '42 / 3XL (Bust 42", Waist 36", Hip 45")', bust: 42, waist: 36, hip: 45 },
    { label: '44 / 4XL (Bust 44", Waist 38", Hip 47")', bust: 44, waist: 38, hip: 47 },
    { label: '46 / 5XL (Bust 46", Waist 40", Hip 49")', bust: 46, waist: 40, hip: 49 }
  ];
  blouseSizeChart = [
    { label: '24 / XXS (Bust 24", Waist 20")', bust: 24, waist: 20 },
    { label: '26 / XXS (Bust 26", Waist 22")', bust: 26, waist: 22 },
    { label: '28 / XS (Bust 28", Waist 24")', bust: 28, waist: 24 },
    { label: '30 / S (Bust 30", Waist 26")', bust: 30, waist: 26 },
    { label: '32 / S-M (Bust 32", Waist 27")', bust: 32, waist: 27 },
    { label: '34 / M (Bust 34", Waist 28")', bust: 34, waist: 28 },
    { label: '36 / L (Bust 36", Waist 30")', bust: 36, waist: 30 },
    { label: '38 / XL (Bust 38", Waist 32")', bust: 38, waist: 32 },
    { label: '40 / XXL (Bust 40", Waist 34")', bust: 40, waist: 34 },
    { label: '42 / 3XL (Bust 42", Waist 36")', bust: 42, waist: 36 },
    { label: '44 / 4XL (Bust 44", Waist 38")', bust: 44, waist: 38 },
    { label: '46 / 5XL (Bust 46", Waist 40")', bust: 46, waist: 40 }
  ];  
  babyFrockSizeChart = [
    { label: '0 - 2 Months', ageGroup: 'Months' },
    { label: '2 - 4 Months', ageGroup: 'Months' },
    { label: '4 - 6 Months', ageGroup: 'Months' },
    { label: '6 - 8 Months', ageGroup: 'Months' },
    { label: '8 - 10 Months', ageGroup: 'Months' },
    { label: '10 - 12 Months', ageGroup: 'Months' },
    { label: '1 - 2 Years', ageGroup: 'Years' },
    { label: '2 - 3 Years', ageGroup: 'Years' },
    { label: '3 - 4 Years', ageGroup: 'Years' },
    { label: '4 - 5 Years', ageGroup: 'Years' },
    { label: '5 - 6 Years', ageGroup: 'Years' },
    { label: '6 - 7 Years', ageGroup: 'Years' },
    { label: '7 - 8 Years', ageGroup: 'Years' },
    { label: '8 - 9 Years', ageGroup: 'Years' },
    { label: '9 - 10 Years', ageGroup: 'Years' },
    { label: '10 - 11 Years', ageGroup: 'Years' },
    { label: '11 - 12 Years', ageGroup: 'Years' },
    { label: '12 - 13 Years', ageGroup: 'Years' },
    { label: '13 - 14 Years', ageGroup: 'Years' }
  ];

  dressTypes = ['Blouse', 'Short Kurti', 'Long Kurti', 'Half Saree', 'Baby Frock', 'Frock', 'Anarkhali', 'Lehenga', 'Skirt', 'Pant', 'Palazzo'];
  colors = ['Rani Pink', 'Maroon', 'Bottle Green', 'Navy Blue', 'Mustard Gold', 'Peach', 'Lavender', 'Black', 'Ivory White'];

  fabricRates: { [key: string]: number } = {
    'Pure Cotton': 280, 'Semi Cotton': 200, 'Rayon': 240,
    'Silk': 650, 'Sattin': 320, 'Net': 300,
    'Organza': 480, 'Jimmichu': 550, 'Jorjet': 380
  };

  private dressMeters: { [key: string]: number } = {
    'Blouse': 1.0, 'Short Kurti': 2.0, 'Long Kurti': 2.75,
    'Half Saree': 5.5, 'Baby Frock': 2.0, 'Frock': 3.5,
    'Anarkhali': 4.5, 'Lehenga': 5.0, 'Skirt': 3.0, 'Pant': 2.25, 'Palazzo': 2.5
  };

  baseStitchingFee: { [key: string]: number } = {
    'Blouse': 750, 'Short Kurti': 650, 'Long Kurti': 850,
    'Half Saree': 1900, 'Baby Frock': 700, 'Frock': 1100,
    'Anarkhali': 1400, 'Lehenga': 1800, 'Skirt': 800, 'Pant': 600, 'Palazzo': 650
  };

  catalog: any[] = [];
  wishlist: any[] = [];
  cart: any[] = [];

  // Visual Calendar State
  showApptModal = false;
  calYear = new Date().getFullYear();
  calMonth = new Date().getMonth();
  calendarDays: { dateStr: string; dayNum: number | null }[] = [];

  apptForm = {
    type: 'In-Store Measurement & Styling',
    date: '',
    slot: '',
    notes: '',
    paymentMode: 'Online UPI'
  };

  allTimeSlots = [
    { label: '10:30 AM - 11:30 AM', startHour: 10, startMin: 30 },
    { label: '12:00 PM - 01:00 PM', startHour: 12, startMin: 0 },
    { label: '03:00 PM - 04:00 PM', startHour: 15, startMin: 0 },
    { label: '05:00 PM - 06:00 PM', startHour: 17, startMin: 0 },
    { label: '06:30 PM - 07:30 PM', startHour: 18, startMin: 30 }
  ];

  bookedAppointments: any[] = [];
  blockedSlots: any[] = [];

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.buildCalendar();
    if (isPlatformBrowser(this.platformId)) {
      const savedName = localStorage.getItem('currentUserName');
      if (savedName) {
        this.currentUserFull = savedName;
        this.userName = savedName.split(' ')[0];
      }

      const savedRates = localStorage.getItem('eboutiqueFabricRates');
      if (savedRates) this.fabricRates = JSON.parse(savedRates);

      const savedMeters = localStorage.getItem('eboutiqueDressMeters');
      if (savedMeters) this.dressMeters = JSON.parse(savedMeters);

      this.bookedAppointments = JSON.parse(localStorage.getItem('eboutiqueAppointments') || '[]');
      this.blockedSlots = JSON.parse(localStorage.getItem('eboutiqueBlockedSlots') || '[]');
      this.wishlist = JSON.parse(localStorage.getItem('eboutiqueWishlist') || '[]');
      this.cart = JSON.parse(localStorage.getItem('eboutiqueCart') || '[]');

      const savedCatalog = localStorage.getItem('eboutiqueCustomCatalog');
      if (savedCatalog) {
        this.catalog = JSON.parse(savedCatalog);
      } else {
        this.catalog = [
          { name: 'Sweetheart Front Neck', category: 'Front Neck Designs', partType: 'Front', type: 'Blouse', fabric: 'Silk', color: 'Rani Pink', price: 250, stockStatus: 'In Stock', description: 'Sweetheart front neckline with contrast piping', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500' },
          { name: 'Deep Pot Back Neck', category: 'Back Neck Designs', partType: 'Back', type: 'Blouse', fabric: 'Silk', color: 'Gold', price: 400, stockStatus: 'In Stock', description: 'Matka shape back cut with handcrafted latkans', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500' },
          { name: 'Royal Puff Sleeve Design', category: 'Hand Designs', partType: 'Hand', type: 'Blouse', fabric: 'Silk', color: 'Bottle Green', price: 350, stockStatus: 'In Stock', description: 'Elbow puff sleeves with zari border', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500' },
          { name: 'Cigarette Ankle Pant', category: 'Bottom Designs', partType: 'Bottom', type: 'Pant', fabric: 'Pure Cotton', color: 'Black', price: 600, stockStatus: 'In Stock', description: 'Tailored slim-fit ankle pant with side slit', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500' },
          { name: 'Wide-Leg Pleated Palazzo', category: 'Bottom Designs', partType: 'Bottom', type: 'Palazzo', fabric: 'Rayon', color: 'Ivory White', price: 650, stockStatus: 'In Stock', description: 'Flowy wide-leg palazzo with elasticated waist', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500' },
          { name: 'Maggam Bridal Blouse', category: 'Blouse Designs', partType: 'Blouse', type: 'Blouse', fabric: 'Silk', color: 'Maroon', price: 1400, stockStatus: 'In Stock', description: 'Heavy zardosi & maggam work half-saree blouse', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500' },
          { name: 'Banarasi Pattu Skirt', category: 'Skirt Designs', partType: 'Skirt', type: 'Skirt', fabric: 'Silk', color: 'Bottle Green', price: 1850, stockStatus: 'In Stock', description: 'Traditional Kanjeevaram border pleated half-saree skirt', image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500' },
          { name: 'Organza Zari Border Chunni', category: 'Chunni Designs', partType: 'Chunni', type: 'Half Saree', fabric: 'Organza', color: 'Gold', price: 750, stockStatus: 'In Stock', description: 'Sheer tissue organza voni / chunni with scalloped border', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500' }
        ];
      }

      const editDraftRaw = localStorage.getItem('eboutiqueEditCartItem');
      if (editDraftRaw) {
        const draft = JSON.parse(editDraftRaw);
        this.editingCartIndex = draft.index;
        const item = draft.item;
        if (item.type) this.selectedDress = item.type;
        if (item.fabric) this.selectedFabric = item.fabric;
        if (item.color) this.selectedColor = item.color;
        if (item.sizeMode) this.sizeMode = item.sizeMode;
        if (item.selectedStandardSize) this.selectedStandardSize = item.selectedStandardSize;
        if (item.measurements) this.measurements = { ...item.measurements };
        if (item.selectedOutfitParts) this.selectedOutfitParts = { ...item.selectedOutfitParts };
        this.studioMode = 'mixmatch';
        localStorage.removeItem('eboutiqueEditCartItem');
      }
    }
  }

  // Switch between Saree Blouse (3 dots), Kurthi & Pant (4 dots), Half Saree (3 dots)
  switchMixModel(type: 'saree' | 'kurthi' | 'halfsaree') {
    this.mixModelType = type;
    Object.keys(this.selectedOutfitParts).forEach(k => (this.selectedOutfitParts[k] = null));

    if (type === 'saree') {
      this.selectedDress = 'Blouse';
      this.activeHotspot = 'Front';
    } else if (type === 'kurthi') {
      this.selectedDress = 'Long Kurti';
      this.activeHotspot = 'Front';
    } else {
      this.selectedDress = 'Half Saree';
      this.activeHotspot = 'Blouse';
    }
  }

  get activePartKeys(): string[] {
    if (this.mixModelType === 'saree') return ['Front', 'Back', 'Hand'];
    if (this.mixModelType === 'kurthi') return ['Front', 'Back', 'Hand', 'Bottom'];
    return ['Blouse', 'Skirt', 'Chunni'];
  }

  get fabricList(): string[] {
    return Object.keys(this.fabricRates);
  }

  get mandatoryFabricCost(): number {
    const rate = this.fabricRates[this.selectedFabric] || 300;
    const meters = this.dressMeters[this.selectedDress] || 2.0;
    return Math.round(rate * meters);
  }

  get partsAddonCost(): number {
    return Object.values(this.selectedOutfitParts).reduce(
      (sum, part: any) => sum + (part ? Number(part.price || 0) : 0),
      0
    );
  }

  get totalCustomPrice(): number {
    const stitch = this.baseStitchingFee[this.selectedDress] || 800;
    return this.mandatoryFabricCost + stitch + this.partsAddonCost;
  }

  private normalizeSearch(text: string): string {
    return text
      .toLowerCase()
      .replace(/sleeves?|sleeve\s*designs?|hands?/g, 'hand')
      .replace(/pants?|trousers?|palazzos?|bottoms?/g, 'bottom')
      .replace(/dupattas?|vonis?|chunnis?/g, 'chunni')
      .replace(/lehengas?|skirts?/g, 'skirt')
      .trim();
  }

  get filteredCatalog() {
    if (!this.searchQuery.trim()) return this.catalog;
    const normQ = this.normalizeSearch(this.searchQuery);
    return this.catalog.filter(item => {
      const hay = this.normalizeSearch(
        `${item.name} ${item.category} ${item.partType || ''} ${item.type} ${item.fabric} ${item.description || ''}`
      );
      return hay.includes(normQ);
    });
  }

  get mixMatchParts() {
    if (this.partSearchQuery.trim()) {
      const normQ = this.normalizeSearch(this.partSearchQuery);
      return this.catalog.filter(item => {
        const hay = this.normalizeSearch(
          `${item.name} ${item.category} ${item.partType || ''} ${item.type} ${item.fabric}`
        );
        return hay.includes(normQ);
      });
    }
    return this.catalog.filter(item => item.partType === this.activeHotspot);
  }

  selectHotspot(part: string) {
    this.activeHotspot = part;
    this.partSearchQuery = '';
  }

  requestAddPart(item: any) {
    if ((item.stockStatus || '').includes('Out')) {
      alert('Sorry, this design is currently Out of Stock.');
      return;
    }
    const slotKey = item.partType || this.activeHotspot;
    if (this.selectedOutfitParts[slotKey] && this.selectedOutfitParts[slotKey].name !== item.name) {
      this.replacePrompt = { slot: slotKey, newItem: item };
      return;
    }
    this.selectedOutfitParts[slotKey] = item;
  }

  confirmReplacePart() {
    if (!this.replacePrompt) return;
    this.selectedOutfitParts[this.replacePrompt.slot] = this.replacePrompt.newItem;
    this.replacePrompt = null;
  }

  cancelReplacePart() {
    this.replacePrompt = null;
  }

  deselectPart(part: string) {
    this.selectedOutfitParts[part] = null;
  }

  openProductDetail(item: any) {
    const imgs = item.gallery && item.gallery.length >= 3
      ? item.gallery
      : [
          item.image,
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500',
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500',
          'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500'
        ];
    this.selectedProduct = { ...item, gallery: imgs };
    this.activeGalleryImg = imgs[0];
  }

  closeProductDetail() {
    this.selectedProduct = null;
  }

  get similarProducts() {
    if (!this.selectedProduct) return [];
    return this.catalog.filter(
      item =>
        item.name !== this.selectedProduct.name &&
        (item.type === this.selectedProduct.type || item.category === this.selectedProduct.category)
    );
  }

  toggleWishlist(item: any) {
    const idx = this.wishlist.findIndex(w => w.name === item.name);
    if (idx > -1) this.wishlist.splice(idx, 1);
    else this.wishlist.push(item);
    localStorage.setItem('eboutiqueWishlist', JSON.stringify(this.wishlist));
  }

  isWishlisted(item: any): boolean {
    return this.wishlist.some(w => w.name === item.name);
  }
onDressTypeChange() {
  if (this.selectedDress === 'Baby Frock') {
    this.selectedStandardSize = '0 - 2 Months';
  } else if (this.selectedDress === 'Blouse') {
    this.selectedStandardSize = '34 / M (Bust 34", Waist 28")';
  } else {
    this.selectedStandardSize = '34 / M (Bust 34", Waist 28", Hip 37")';
  }
}
get currentSizeOptions(): any[] {
    if (this.selectedDress === 'Baby Frock') return this.babyFrockSizeChart;
    if (this.selectedDress === 'Blouse') return this.blouseSizeChart;
    return this.indianSizeChart;
  }
 onStandardSizeChange() {
  if (this.selectedDress === 'Blouse') {
    const found = this.blouseSizeChart.find(s => s.label === this.selectedStandardSize);
    if (found) {
      this.measurements['bust'] = found.bust;
      this.measurements['waist'] = found.waist;
    }
    return;
  }

  const found = this.indianSizeChart.find(s => s.label === this.selectedStandardSize);
  if (found) {
    this.measurements['bust'] = found.bust;
    this.measurements['waist'] = found.waist;
    this.measurements['hip'] = found.hip;
  }
}
  get showBustField(): boolean {
    return !['Skirt', 'Pant', 'Palazzo'].includes(this.selectedDress);
  }

  get showHipField(): boolean {
    return ![
      'Blouse',
      'Short Kurti',
      'Long Kurti',
      'Half Saree',
      'Anarkhali',
      'Frock',
      'Lehenga',
      'Skirt'
    ].includes(this.selectedDress);
  }
  saveCustomOutfitToCart() {
    const chosenParts = Object.entries(this.selectedOutfitParts)
      .filter(([_, val]) => val !== null)
      .map(([k, val]: [string, any]) => `${k}: ${val.name}`)
      .join(' | ');

   const customParts: string[] = [];
    if (this.showBustField) customParts.push(`Bust ${this.measurements['bust']}"`);
    customParts.push(`Waist ${this.measurements['waist']}"`);
    if (this.showHipField) customParts.push(`Hip ${this.measurements['hip']}"`);
    customParts.push(`Length ${this.measurements['length']}"`);
    
    const sizeSummary =
      this.sizeMode === 'standard'
        ? `Fixed Size: ${this.selectedStandardSize}`
        : `Custom: ${customParts.join(', ')}`;
    const cartEntry = {
      name: `Custom ${this.selectedDress}`,
      type: this.selectedDress,
      fabric: this.selectedFabric,
      color: this.selectedColor,
      price: this.totalCustomPrice,
      fabricAdvance: this.mandatoryFabricCost,
      sizeMode: this.sizeMode,
      selectedStandardSize: this.selectedStandardSize,
      measurements: { ...this.measurements },
      selectedOutfitParts: { ...this.selectedOutfitParts },
      customDetails: `${sizeSummary}${chosenParts ? ' • Parts: ' + chosenParts : ''} • Mandatory Fabric Advance: ₹${this.mandatoryFabricCost}`
    };

    if (this.editingCartIndex !== null && this.cart[this.editingCartIndex]) {
      this.cart[this.editingCartIndex] = cartEntry;
      this.editingCartIndex = null;
      localStorage.setItem('eboutiqueCart', JSON.stringify(this.cart));
      alert('Updated your custom outfit in Cart ✅');
      this.router.navigate(['/cart']);
    } else {
      this.cart.push(cartEntry);
      localStorage.setItem('eboutiqueCart', JSON.stringify(this.cart));
      alert(`Added Custom ${this.selectedDress} (₹${this.totalCustomPrice}) to Cart!`);
    }
  }

  // --- STRICT VISUAL CALENDAR (PAST BLOCKED, OWN BOOKED BLUE, OTHERS/OWNER BLOCKED GREY) ---
  get monthYearLabel(): string {
    return new Date(this.calYear, this.calMonth, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric'
    });
  }

  buildCalendar() {
    const firstDay = new Date(this.calYear, this.calMonth, 1).getDay();
    const totalDays = new Date(this.calYear, this.calMonth + 1, 0).getDate();
    const cells: { dateStr: string; dayNum: number | null }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ dateStr: '', dayNum: null });
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(this.calMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ dateStr: `${this.calYear}-${mm}-${dd}`, dayNum: d });
    }
    this.calendarDays = cells;
  }

  changeMonth(delta: number) {
    const next = new Date(this.calYear, this.calMonth + delta, 1);
    this.calYear = next.getFullYear();
    this.calMonth = next.getMonth();
    this.buildCalendar();
  }

  private getTodayStr(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  isPastDate(dateStr: string): boolean {
    return !dateStr || dateStr < this.getTodayStr();
  }

  isPastSlotToday(dateStr: string, slotObj: { label: string; startHour: number; startMin: number }): boolean {
    if (dateStr !== this.getTodayStr()) return false;
    const now = new Date();
    const slotTime = new Date();
    slotTime.setHours(slotObj.startHour, slotObj.startMin, 0, 0);
    return now >= slotTime;
  }

  // Client's OWN active booked date -> Blue Circle
  isClientOwnBookedDate(dateStr: string): boolean {
    if (!dateStr) return false;
    return this.bookedAppointments.some(
      a =>
        a.date === dateStr &&
        (a.customerName || '').toLowerCase() === this.currentUserFull.toLowerCase() &&
        !(a.status || '').toLowerCase().includes('cancel')
    );
  }

  // Client's OWN active booked slot -> Blue Text
  isClientOwnBookedSlot(dateStr: string, slotLabel: string): boolean {
    if (!dateStr) return false;
    return this.bookedAppointments.some(
      a =>
        a.date === dateStr &&
        a.slot === slotLabel &&
        (a.customerName || '').toLowerCase() === this.currentUserFull.toLowerCase() &&
        !(a.status || '').toLowerCase().includes('cancel')
    );
  }

  // Greyed out on Client Calendar: Past date, Owner full-day block, or ALL slots taken/blocked
  isDateGreyedOut(dateStr: string): boolean {
    if (!dateStr) return true;
    if (this.isPastDate(dateStr)) return true;
    if (this.isClientOwnBookedDate(dateStr)) return false;
    if (this.blockedSlots.some(b => b.date === dateStr && b.slot === 'ALL_DAY')) return true;
    return this.allTimeSlots.every(s => this.isSlotGreyedOut(dateStr, s));
  }

  // Greyed out on Client Slots: Past time today, Owner blocked slot, or Booked by ANY other client
  isSlotGreyedOut(dateStr: string, slotObj: { label: string; startHour: number; startMin: number }): boolean {
    if (!dateStr) return true;
    if (this.isPastDate(dateStr) || this.isPastSlotToday(dateStr, slotObj)) return true;
    if (this.isClientOwnBookedSlot(dateStr, slotObj.label)) return false;

    const ownerBlocked = this.blockedSlots.some(
      b => b.date === dateStr && (b.slot === 'ALL_DAY' || b.slot === slotObj.label)
    );
    if (ownerBlocked) return true;

    return this.bookedAppointments.some(
      a =>
        a.date === dateStr &&
        a.slot === slotObj.label &&
        !(a.status || '').toLowerCase().includes('cancel')
    );
  }

  selectCalendarDate(dateStr: string) {
    if (!dateStr || this.isPastDate(dateStr)) return;
    if (this.isDateGreyedOut(dateStr) && !this.isClientOwnBookedDate(dateStr)) return;
    this.apptForm.date = dateStr;
    this.apptForm.slot = '';
  }

  confirmAppointment() {
    if (!this.apptForm.date || !this.apptForm.slot) {
      alert('Please select an available future date and time slot.');
      return;
    }
    const slotObj = this.allTimeSlots.find(s => s.label === this.apptForm.slot);
    if (!slotObj || this.isSlotGreyedOut(this.apptForm.date, slotObj)) {
      alert('This slot has already passed or is unavailable.');
      return;
    }

    const newAppt = {
      apptId: 'APT-' + Math.floor(1000 + Math.random() * 9000),
      customerName: this.currentUserFull,
      type: this.apptForm.type,
      date: this.apptForm.date,
      slot: this.apptForm.slot,
      notes: this.apptForm.notes,
      fee: 99,
      paymentMode: this.apptForm.paymentMode,
      paymentStatus: 'Paid ₹99',
      status: 'Upcoming ✅'
    };

    this.bookedAppointments.unshift(newAppt);
    localStorage.setItem('eboutiqueAppointments', JSON.stringify(this.bookedAppointments));
    localStorage.setItem('activeAppointmentCredit', JSON.stringify(newAppt));

    this.apptForm.slot = '';
    alert(`Appointment ${newAppt.apptId} booked! Your date & slot now appear in Blue.`);
  }

  logout() {
    localStorage.removeItem('currentUserName');
    this.router.navigate(['/']);
  }
}