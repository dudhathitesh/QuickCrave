import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="menu-page">
      <!-- Page Header -->
      <header class="menu-header">
        <div class="header-inner">
          <span class="sub">Artisanal Excellence</span>
          <h1>Our Signature Collection</h1>
          <p>Discover our range of handcrafted delicacies, baked with passion and premium ingredients.</p>
        </div>
      </header>

      <!-- Category Navigation -->
      <nav class="category-nav">
        <div class="container">
          <div class="nav-content">
            <div class="nav-links">
              <a (click)="selectCategory('all')" [class.active]="activeCategory === 'all'">All Items</a>
              <a *ngFor="let cat of categories" (click)="selectCategory(cat)" [class.active]="activeCategory === cat">
                {{cat}}
              </a>
            </div>

            <!-- Controls UI -->
            <div class="nav-controls">
              <!-- Search Bar -->
              <div class="search-bar">
                <div class="search-input-wrapper">
                  <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                  <input type="text" 
                         [(ngModel)]="searchQuery" 
                         (input)="onFilterChange()" 
                         placeholder="Search items..." 
                         class="search-input">
                </div>
              </div>

              <!-- Price Filter -->
              <div class="price-filter">
                <div class="filter-group">
                  <span class="filter-label">Max Price:</span>
                  <input type="range" 
                         [(ngModel)]="maxPrice" 
                         (change)="onFilterChange()" 
                         min="0" 
                         max="2000" 
                         step="50"
                         class="price-range">
                  <span class="price-value">Up to {{maxPrice | currency:'INR':'symbol'}}</span>
                  <span class="items-found" *ngIf="!loading">({{totalItemsCount}} items)</span>
                </div>
                <button class="btn-clear" (click)="clearFilters()" *ngIf="maxPrice < 2000 || searchQuery">Clear</button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <div class="container">
        <div class="products-wrapper">
          <!-- Loading Spinner -->
          <div class="loading-overlay" *ngIf="loading">
            <div class="bakery-spinner"></div>
            <p>Gathering fresh ingredients...</p>
          </div>

          <!-- Empty State -->
          <div class="empty-menu" *ngIf="!loading && products.length === 0">
            <div class="icon">🥨</div>
            <h3>Our ovens are cooling down</h3>
            <p>We're currently preparing fresh batches. Come back soon!</p>
            </div>

            <a routerLink="/" class="btn-return">Explore Collections</a>
          <!-- Grouped Grid -->
          <div *ngFor="let group of filteredGroups" class="category-section" [id]="'cat-' + group.category">
              <div class="section-header" *ngIf="activeCategory !== 'all'">
                <h2>{{group.category}}</h2>
                <span class="item-count">{{group.items.length}} items available</span>
              </div>

            <div class="studio-grid" *ngIf="group.items.length > 0">
              <div *ngFor="let product of group.items" class="product-card-studio">
                <div class="card-visual" [routerLink]="['/products', product._id]">
                  <img [src]="product.imageUrl" alt="{{product.name}}">
                  <div class="visual-badges">
                    <span class="badge-sale" *ngIf="product.originalPrice > product.price">Sale</span>
                  </div>
                </div>
                
                <div class="card-details">
                  <div class="brand-name">QuickCrave</div>
                  <h3 class="product-name" [routerLink]="['/products', product._id]">{{product.name}}</h3>
                  
                  <div class="rating-row" *ngIf="product.numReviews >= 0">
                    <div class="stars">
                      <span *ngFor="let s of [1,2,3,4,5]" class="star" [class.filled]="product.rating >= s">★</span>
                    </div>
                    <span class="review-count">({{product.numReviews || 0}}) Reviews</span>
                  </div>

                  <div class="price-row">
                    <span class="price-old" *ngIf="product.originalPrice > 0">
                      {{product.originalPrice | currency}}
                    </span>
                    <span class="price-current">{{product.price | currency}}</span>
                  </div>

                  <button class="btn-add-quick" [disabled]="product.stock <= 0" (click)="addToCart(product, $event)">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                    </svg>
                    {{ product.stock <= 0 ? 'Out of Stock' : (addedProductIds.has(product._id) ? 'Added!' : 'Order Now') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Empty Category Message -->
            <div class="empty-category-msg" *ngIf="group.items.length === 0">
               <div class="msg-content">
                  <span class="icon">🧁</span>
                  <p>No <strong>{{group.category}}</strong> available yet. Fresh batches coming soon!</p>
               </div>
            </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: #b19155;
      --dark: #1a120b;
      --cream: #ffffff;
      --text: #2d1f16;
      --muted: #888888;
      display: block;
      background: var(--cream);
      min-height: 100vh;
      font-family: 'Inter', sans-serif;
    }

    .container {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0 40px;
    }

    /* Header */
    .menu-header {
      background: var(--dark);
      padding: 140px 20px 100px;
      color: white;
      text-align: center;
    }
    .header-inner h1 {
      font-family: 'Playfair Display', serif;
      font-size: 4rem;
      margin: 10px 0 20px;
      letter-spacing: -1px;
    }
    .header-inner .sub {
      color: var(--gold);
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 3px;
      font-size: 0.8rem;
    }

    /* Category Nav */
    .category-nav {
      background: white;
      padding: 15px 0;
      border-bottom: 1px solid #f0f0f0;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;
    }
    .nav-links {
      display: flex;
      gap: 30px;
    }
    .nav-links a {
      font-weight: 700;
      color: var(--muted);
      cursor: pointer;
      font-size: 0.95rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      padding-bottom: 5px;
    }
    .nav-links a:hover {
      color: var(--dark);
      transform: translateY(-2px);
    }
    .nav-links a::after {
      content: '';
      position: absolute;
      bottom: -10px;
      left: 0;
      width: 0;
      height: 2px;
      background: var(--dark);
      transition: width 0.3s ease;
    }
    .nav-links a:hover::after,
    .nav-links a.active::after {
      width: 100%;
    }
    .nav-links a.active { color: var(--dark); }

    /* Price Filter */
    .nav-controls {
      display: flex;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }
    .search-bar {
      position: relative;
    }
    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 15px;
      color: var(--muted);
      pointer-events: none;
    }
    .search-input {
      padding: 10px 15px 10px 45px;
      border-radius: 50px;
      border: 1px solid #eee;
      background: #f9f9f9;
      font-size: 0.9rem;
      width: 250px;
      transition: all 0.3s;
      outline: none;
    }
    .search-input:focus {
      border-color: var(--gold);
      background: white;
      box-shadow: 0 5px 15px rgba(177, 145, 85, 0.1);
      width: 300px;
    }
    .price-filter {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 10px 20px;
      background: #f9f9f9;
      border-radius: 50px;
      border: 1px solid #eee;
    }
    .filter-group {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .filter-label {
      font-weight: 700;
      font-size: 0.85rem;
      color: var(--dark);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .price-range {
      width: 150px;
      accent-color: var(--gold);
      cursor: pointer;
    }
    .price-value {
      font-weight: 800;
      color: var(--gold);
      font-size: 0.95rem;
      min-width: 100px;
    }
    .items-found {
      font-size: 0.8rem;
      color: var(--muted);
      font-weight: 600;
      background: #eee;
      padding: 2px 8px;
      border-radius: 4px;
    }
    .btn-clear {
      background: var(--dark);
      color: white;
      border: none;
      padding: 6px 15px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.3s;
    }
    .btn-clear:hover { opacity: 0.9; }

    /* Category Section */
    .category-section {
      padding: 80px 0 20px;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 40px;
      border-bottom: 2px solid #f9f9f9;
      padding-bottom: 20px;
    }
    .section-header h2 {
      font-family: 'Playfair Display', serif;
      font-size: 2.5rem;
      color: var(--dark);
      margin: 0;
    }
    .item-count { color: var(--muted); font-weight: 500; }

    /* Studio Grid */
    .studio-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 40px;
    }

    /* Product Card Studio */
    .product-card-studio {
      background: white;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      height: 100%;
      border: 1px solid transparent;
      border-radius: 8px;
    }
    .product-card-studio:hover {
      transform: translateY(-8px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
    }
    .card-visual {
      height: 320px;
      background: #fdfdfd;
      border-radius: 6px;
      overflow: hidden;
      position: relative;
      cursor: pointer;
    }
    .card-visual img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s;
    }
    .product-card-studio:hover .card-visual img { transform: scale(1.05); }

    .visual-badges {
      position: absolute;
      bottom: 15px;
      left: 15px;
      right: 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .badge-sale {
      background: #4a3427;
      color: white;
      padding: 6px 14px;
      border-radius: 99px;
      font-size: 0.7rem;
      font-weight: 800;
    }
    .badge-web {
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 6px 12px;
      border-radius: 4px;
      font-size: 0.65rem;
      font-weight: 700;
    }

    .card-details { 
      padding: 20px 0;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .brand-name {
      color: var(--muted);
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    .product-name {
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--dark);
      margin: 0 0 12px;
      line-height: 1.4;
      cursor: pointer;
    }
    .rating-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 15px;
    }
    .stars { color: #facc15; font-size: 0.8rem; }
    .review-count { color: var(--muted); font-size: 0.85rem; font-weight: 500; }

    .price-row {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 20px;
      margin-top: auto;
      padding-top: 20px;
    }
    .price-old { color: #999; text-decoration: line-through; font-size: 0.95rem; }
    .price-current { color: var(--dark); font-weight: 800; font-size: 1.4rem; }

    .btn-add-quick {
      width: 100%;
      background: transparent;
      border: 1px solid var(--dark);
      padding: 12px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .btn-add-quick:hover { background: var(--dark); color: white; }
    .btn-add-quick.success { background: #16a34a; border-color: #16a34a; color: white; }

    /* Loading/Empty */
    .loading-overlay {
      padding: 100px 0;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }
    .loading-overlay p {
      color: var(--muted);
      font-weight: 500;
      font-style: italic;
    }
    .bakery-spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(177, 145, 85, 0.1);
      border-top-color: var(--gold);
      border-radius: 50%;
      animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .empty-category-msg {
      background: #fdfdfd;
      border: 1.5px dashed #eee;
      border-radius: 12px;
      padding: 60px 20px;
      text-align: center;
      margin-top: 10px;
    }
    .empty-category-msg .msg-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
    }
    .empty-category-msg .icon { font-size: 2.5rem; }
    .empty-category-msg p { color: #888; font-size: 1.1rem; margin: 0; }
    .empty-category-msg strong { color: var(--dark); }

    @media (max-width: 768px) {
      .container { padding: 0 20px; }
      .header-inner h1 { font-size: 2.5rem; }
      .nav-links { overflow-x: auto; justify-content: flex-start; padding: 10px; }
      .category-nav { padding: 15px 0; }
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: any[] = [];
  groupedProducts: { category: string, items: any[] }[] = [];
  categories: string[] = [];
  loading = true;
  addedProductIds = new Set<string>();
  activeCategory = 'all';
  
  // Filtering properties
  maxPrice: number = 2000;
  searchQuery: string = '';
  get totalItemsCount(): number {
    if (this.activeCategory === 'all') {
      return this.products.length;
    }
    const group = this.groupedProducts.find(g => g.category === this.activeCategory);
    return group ? group.items.length : 0;
  }

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {
  }

  ngOnInit() {
    this.productService.getCategories().subscribe({
      next: (response: any) => {
        console.log('Categories received:', response);
        if (response && response.length > 0) {
          this.categories = response.map((c: any) => c.name);
          this.initCategories();
        }
        this.loadProducts();
      },
      error: (err) => {
        console.error('Category load error:', err);
        this.loadProducts();
      }
    });
  }

  onFilterChange() {
    console.log('Filters changed. Max Price:', this.maxPrice);
    this.loadProducts();
  }

  clearFilters() {
    this.maxPrice = 2000;
    this.searchQuery = '';
    this.loadProducts();
  }

  async loadProducts() {
    this.loading = true;
    try {
      // Load all pages to get complete product list
      let allProducts: any[] = [];
      let currentPage = 1;
      let hasMorePages = true;
      
      while (hasMorePages) {
        // Pass searchQuery and maxPrice to the service
        const response = await this.productService.getProducts(currentPage, 20, this.searchQuery, 0, this.maxPrice).toPromise() as any;
        console.log(`Page ${currentPage} response with query "${this.searchQuery}" and maxPrice ${this.maxPrice}:`, response);
        
        if (response && response.products && response.products.length > 0) {
          allProducts = [...allProducts, ...response.products];
          
          if (currentPage >= response.totalPages) {
            hasMorePages = false;
          } else {
            currentPage++;
          }
        } else {
          hasMorePages = false;
        }
      }
      
      this.products = allProducts.map(product => ({
        ...product,
        imageUrl: product.imageUrl && product.imageUrl.startsWith('/upload')
          ? `http://localhost:8000${product.imageUrl}`
          : product.imageUrl
      }));
      console.log('Total products loaded:', this.products.length);
      console.log('Product categories:', [...new Set(this.products.map(p => p.category))]);
      this.groupProducts();
      this.loading = false;
      
    } catch (error) {
      console.error('Menu load error:', error);
      this.loading = false;
    }
  }

  initCategories() {
    this.groupedProducts = this.categories.map(cat => ({
      category: cat,
      items: []
    }));
  }

  groupProducts() {
    console.log('Grouping products:', this.products);
    console.log('Available categories:', this.categories);
    
    // Extract categories from actual products only
    const productCategories = [...new Set(this.products.map(p => p.category))];
    console.log('Product categories from data:', productCategories);
    
    // Use only categories that have actual products
    this.categories = productCategories;
    
    const groups: { [key: string]: any[] } = {};

    // Initialize groups only for categories that have products
    this.categories.forEach(cat => groups[cat] = []);

    // Fill groups with actual products
    this.products.forEach(p => {
      if (!groups[p.category]) {
        groups[p.category] = [];
        this.categories.push(p.category);
      }
      groups[p.category].push(p);
    });

    this.categories = Object.keys(groups);
    this.groupedProducts = this.categories.map(cat => ({
      category: cat,
      items: groups[cat]
    }));
    
    console.log('Final grouped products:', this.groupedProducts);
  }

  get filteredGroups() {
    console.log('Getting filtered groups for category:', this.activeCategory);
    console.log('Available products:', this.products.length);
    console.log('Available grouped products:', this.groupedProducts);
    
    if (this.activeCategory === 'all') {
      // Show all products as one single flat collection
      return [{ category: 'all', items: this.products }];
    }
    // Show only the specific category slice
    const filtered = this.groupedProducts.filter(g => g.category === this.activeCategory);
    console.log('Filtered result:', filtered);
    return filtered;
  }

  selectCategory(cat: string) {
    this.activeCategory = cat;
    window.scrollTo({ top: 400, behavior: 'instant' });
  }

  // Handle Cart
  addToCart(product: any, event: Event) {
    event.stopPropagation();
    this.cartService.addToCart(product);

    // UI feedback
    const btn = event.currentTarget as HTMLElement;
    btn.classList.add('success');
    this.addedProductIds.add(product._id);

    setTimeout(() => {
      btn.classList.remove('success');
      this.addedProductIds.delete(product._id);
    }, 2000);
  }
}

