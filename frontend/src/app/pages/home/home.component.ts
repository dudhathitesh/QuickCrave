import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Hero Section -->
    <div class="hero-premium">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <h1 class="hero-title">Handcrafted<br><span class="highlight">QuickCrave</span></h1>
        <p class="hero-subtitle">Experience the magic of authentic sourdough, delicate pastries, and custom-designed cakes baked fresh every sunrise.</p>
        <div class="hero-actions">
          <a routerLink="/products" class="btn-main">Explore Menu</a>
        </div>
      </div>
      <div class="scroll-indicator">
        <span>Scroll</span>
        <div class="line"></div>
      </div>
    </div>

    <!-- Featured Section -->
    <section class="featured-showcase">
      <div class="section-container">
        <header class="section-header">
          <span class="tag">Chef's Selection</span>
          <h2 class="display-title">Our Featured Treats</h2>
          <div class="divider"></div>
        </header>

        <div class="featured-grid">
           <div *ngFor="let product of featuredProducts" class="bakery-card">
              <div class="card-media">
                <img [src]="product.imageUrl" alt="{{product.name}}">
                <div class="card-overlay">
                  <span class="badge" *ngIf="product.stock > 0">In Stock</span>
                  <span class="badge out" *ngIf="product.stock === 0">Sold Out</span>
                </div>
              </div>
              <div class="card-info">
                <p class="card-category">{{product.category}}</p>
                <h3 class="card-name">{{product.name}}</h3>
                <div class="card-footer">
                  <div class="card-price-bundle">
                    <span class="card-price-old" *ngIf="product.originalPrice > 0">
                      {{product.originalPrice | currency}}
                    </span>
                    <span class="card-price">{{product.price | currency}}</span>
                  </div>
                  <div class="card-btns">
                    <a [routerLink]="['/products', product._id]" class="btn-circular secondary" title="View Details">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </a>
                    <button class="btn-circular" (click)="addToCart(product, $event)" [class.success]="addedProductIds.has(product._id)" [title]="addedProductIds.has(product._id) ? 'Added to Cart' : 'Add to Cart'">
                      <svg *ngIf="!addedProductIds.has(product._id)" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                        <path d="M3 6h18"></path>
                        <path d="M16 10a4 4 0 0 1-8 0"></path>
                      </svg>
                      <svg *ngIf="addedProductIds.has(product._id)" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
           </div>
        </div>

        <div class="view-all-wrapper" *ngIf="featuredProducts.length > 0">
          <a routerLink="/products" class="btn-underline">View Full Menu</a>
        </div>
      </div>
    </section>

    <!-- Excellence Section -->
    <section class="excellence">
      <div class="exc-grid">
        <div class="exc-card">
          <div class="icon">🌾</div>
          <h3>Organic Flour</h3>
          <p>We use only the finest locally sourced, stone-ground organic grains.</p>
        </div>
        <div class="exc-card">
          <div class="icon">🌿</div>
          <h3>Natural Leaven</h3>
          <p>Our sourdough is fermented for 24 hours using a 50-year-old starter.</p>
        </div>
        <div class="exc-card">
          <div class="icon">🥧</div>
          <h3>Hand-Rolled</h3>
          <p>Every croissant and pastry is laminated by hand with premium butter.</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host {
      --gold: #b19155;
      --dark: #2d1f16;
      --cream: #fcfbf9;
      --text-muted: #6d5a4f;
      display: block;
    }

    /* Hero Section */
    .hero-premium {
      height: 95vh;
      background: url('D:/QuickCrave/backend/upload/home.jpg') center/cover;
      position: relative;
      display: flex;
      align-items: center;
      padding: 0 8%;
      color: white;
      overflow: hidden;
    }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.2));
    }
    .hero-content {
      position: relative;
      z-index: 10;
      max-width: 700px;
    }
    .badge {
      background: white;
      padding: 6px 14px;
      border-radius: 99px;
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--dark);
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    .hero-badge {
      background: var(--gold);
      padding: 6px 16px;
      border-radius: 99px;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      display: inline-block;
      margin-bottom: 24px;
      animation: fadeInDown 0.8s backwards;
    }
    .hero-title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(3.5rem, 8vw, 6rem);
      line-height: 1.05;
      margin-bottom: 24px;
      animation: fadeInLeft 1s 0.2s backwards;
    }
    .hero-title .highlight {
      color: var(--gold);
      font-style: italic;
    }
    .hero-subtitle {
      font-size: 1.25rem;
      max-width: 500px;
      margin-bottom: 40px;
      opacity: 0.9;
      line-height: 1.6;
      animation: fadeInLeft 1s 0.4s backwards;
    }
    .hero-actions {
      display: flex;
      gap: 20px;
      animation: fadeInUp 1s 0.6s backwards;
    }
    .btn-main {
      background: var(--gold);
      color: white;
      padding: 18px 40px;
      border-radius: 12px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.3s;
    }
    .btn-main:hover {
      background: #c5a66a;
      transform: translateY(-5px);
      box-shadow: 0 10px 20px rgba(0,0,0,0.2);
    }
    .btn-ghost {
      border: 1px solid rgba(255,255,255,0.3);
      color: white;
      padding: 18px 40px;
      border-radius: 12px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.3s;
    }
    .btn-ghost:hover {
      background: white;
      color: var(--dark);
    }

    /* Scroll Indicator */
    .scroll-indicator {
      position: absolute;
      bottom: 40px;
      right: 8%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
      opacity: 0.6;
    }
    .scroll-indicator .line {
      width: 1px;
      height: 60px;
      background: white;
      position: relative;
      overflow: hidden;
    }
    .scroll-indicator .line::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 30%;
      background: var(--gold);
      animation: scrollLine 2s infinite;
    }

    /* Featured Showcase */
    .featured-showcase {
      padding: 120px 20px;
      background: var(--cream);
    }
    .section-container {
      max-width: 1280px;
      margin: 0 auto;
    }
    .section-header {
      text-align: center;
      margin-bottom: 80px;
    }
    .tag {
      color: var(--gold);
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 2px;
      font-size: 0.9rem;
    }
    .display-title {
      font-family: 'Playfair Display', serif;
      font-size: 3.5rem;
      color: var(--dark);
      margin: 10px 0 20px;
    }
    .divider {
      width: 80px;
      height: 4px;
      background: var(--gold);
      margin: 0 auto;
    }

    .featured-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 400px));
      gap: 40px;
      justify-content: center;
    }

    /* Bakery Card */
    .bakery-card {
      background: white;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid rgba(0,0,0,0.03);
      max-width: 400px;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    .bakery-card:hover {
      transform: translateY(-15px);
      box-shadow: 0 30px 60px rgba(0,0,0,0.1);
    }
    .card-media {
      height: 380px;
      position: relative;
      overflow: hidden;
    }
    .card-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 1s;
    }
    .bakery-card:hover .card-media img {
      transform: scale(1.1);
    }
    .card-overlay {
      position: absolute;
      top: 20px;
      left: 20px;
    }
    .badge.out {
      background: #fdf2f2;
      color: #9b1c1c;
    }
    .card-info {
      padding: 30px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .card-category {
      color: var(--gold);
      font-weight: 700;
      font-size: 0.85rem;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    .card-name {
      font-family: 'Playfair Display', serif;
      font-size: 1.6rem;
      color: var(--dark);
      margin-bottom: 20px;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 25px;
    }
    .card-price-bundle { display: flex; flex-direction: column; }
    .card-price {
      font-weight: 800;
      color: var(--gold);
      font-size: 1.3rem;
    }
    .card-price-old {
      font-size: 0.85rem;
      text-decoration: line-through;
      color: #94a3b8;
      font-weight: 600;
    }
    .card-btns {
      display: flex;
      gap: 12px;
    }
    .btn-circular {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: var(--dark);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s;
      border: none;
      cursor: pointer;
    }
    .btn-circular.secondary {
      background: #f5f2ef;
      color: var(--text-muted);
    }
    .btn-circular:hover {
      background: var(--gold);
      color: white;
      transform: rotate(-15deg);
    }
    .btn-circular.success {
      background: #16a34a;
      color: white;
    }

    .view-all-wrapper {
      text-align: center;
      margin-top: 60px;
    }
    .btn-underline {
      font-weight: 800;
      color: var(--dark);
      text-decoration: none;
      border-bottom: 2px solid var(--gold);
      padding-bottom: 5px;
      transition: all 0.3s;
    }
    .btn-underline:hover {
      color: var(--gold);
    }

    /* Excellence Grid */
    .excellence {
      background: var(--dark);
      color: white;
      padding: 100px 20px;
    }
    .exc-grid {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 30px;
    }
    .exc-card {
      padding: 40px;
      text-align: center;
      border: 1px solid rgba(255,255,255,0.05);
      border-radius: 24px;
      transition: all 0.3s;
    }
    .exc-card:hover {
      transform: scale(1.05);
      border-color: var(--gold);
      background: rgba(177,145,85,0.1);
    }
    .exc-card .icon {
      font-size: 3rem;
      margin-bottom: 20px;
    }
    .exc-card h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1.8rem;
      margin-bottom: 15px;
    }
    .exc-card p {
      opacity: 0.7;
      line-height: 1.6;
    }

    @keyframes fadeInLeft {
      from { opacity: 0; transform: translateX(-30px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeInDown {
      from { opacity: 0; transform: translateY(-30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes scrollLine {
      from { top: -100%; }
      to { top: 100%; }
    }
  `]
})
export class HomeComponent implements OnInit {
  featuredProducts: any[] = [];
  addedProductIds = new Set<string>();

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) { }

  ngOnInit() {
    this.productService.getFeaturedProducts().subscribe({
      next: (products) => {
        this.featuredProducts = (products as any).slice(0, 3);
      },
      error: (err) => {
        console.error('Failed to load featured products', err);
        if (this.featuredProducts.length === 0) {
          this.featuredProducts = [
            { _id: '1', name: 'Artisan Sourdough', price: 12, originalPrice: 18, imageUrl: 'https://images.unsplash.com/photo-1585478259715-876a6a81fc08?q=80&w=2071&auto=format&fit=crop', category: 'Bread', stock: 5 },
            { _id: '2', name: 'Pistachio Croissant', price: 6.5, originalPrice: 9, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=2072&auto=format&fit=crop', category: 'Pastry', stock: 12 },
            { _id: '3', name: 'Velvet Rose Cake', price: 45, originalPrice: 55, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1989&auto=format&fit=crop', category: 'Cake', stock: 2 }
          ];
        }
      }
    });
  }

  addToCart(product: any, event: Event) {
    event.stopPropagation();
    this.cartService.addToCart(product);
    this.addedProductIds.add(product._id);
    setTimeout(() => this.addedProductIds.delete(product._id), 2000);
  }
}
