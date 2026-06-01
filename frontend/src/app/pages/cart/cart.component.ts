import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService, CartItem } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="cart-container">
      <header class="cart-header">
        <h1>Your Shopping Cart</h1>
        <p class="subtitle" *ngIf="cartItems.length > 0">You have {{itemCount}} delightful items waiting for you.</p>
      </header>

      <div class="cart-content">
        <!-- Empty State -->
        <div class="empty-cart" *ngIf="cartItems.length === 0">
          <div class="empty-icon">🥯</div>
          <h2>Your cart is empty</h2>
          <p>Treat yourself today! Explore our freshly baked collections.</p>
          <a routerLink="/products" class="btn-primary">Browse Restaurant</a>
        </div>

        <!-- Items List -->
        <div class="cart-main" *ngIf="cartItems.length > 0">
          <div class="items-grid">
            <div *ngFor="let item of cartItems" class="cart-item-card">
              <div class="item-visual">
                <img [src]="item.product.imageUrl" [alt]="item.product.name">
              </div>
              <div class="item-details">
                <div class="item-info">
                  <span class="category">{{item.product.category}}</span>
                  <h3>{{item.product.name}}</h3>
                </div>
                <div class="item-pricing">
                  <span class="unit-price">{{item.product.price | currency}} each</span>
                  <div class="quantity-controls">
                    <button (click)="updateQty(item.product._id, item.quantity - 1)" class="qty-btn">-</button>
                    <span class="qty-value">{{item.quantity}}</span>
                    <button (click)="updateQty(item.product._id, item.quantity + 1)" class="qty-btn">+</button>
                  </div>
                </div>
              </div>
              <div class="item-actions">
                <span class="item-total">{{item.product.price * item.quantity | currency}}</span>
                <button (click)="remove(item.product._id)" class="btn-remove" title="Remove Item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Summary Column -->
          <aside class="cart-summary">
            <div class="summary-card">
              <h3>Order Summary</h3>
              <div class="summary-row">
                <span>Subtotal</span>
                <span>{{total | currency}}</span>
              </div>
              <div class="summary-row">
                <span>Delivery</span>
                <span class="free">FREE</span>
              </div>
              <div class="summary-total">
                <span>Total</span>
                <span class="amount">{{total | currency}}</span>
              </div>
              <button class="btn-checkout" routerLink="/checkout">
                Checkout Now
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
              <p class="secure-label">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                Secure SSL Checkout
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: #b19155;
      --dark: #2d1f16;
      --cream: #fcfbf9;
      --border: rgba(45,31,22,0.08);
      display: block;
      background: var(--cream);
      min-height: 100vh;
      padding-top: 80px;
    }

    .cart-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .cart-header {
      margin-bottom: 40px;
      text-align: center;
    }

    .cart-header h1 {
      font-family: 'Playfair Display', serif;
      font-size: 3rem;
      margin-bottom: 10px;
      color: var(--dark);
    }

    .subtitle {
      color: #6d5a4f;
      font-weight: 500;
      font-size: 1.1rem;
    }

    /* Empty State */
    .empty-cart {
      text-align: center;
      padding: 100px 0;
      background: white;
      border-radius: 30px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.02);
    }
    .empty-icon { font-size: 5rem; margin-bottom: 20px; }
    .empty-cart h2 { font-family: 'Playfair Display', serif; font-size: 2.2rem; margin-bottom: 15px; }
    .empty-cart p { color: #6d5a4f; margin-bottom: 30px; }
    .btn-primary {
      display: inline-block;
      background: var(--dark);
      color: white;
      padding: 16px 40px;
      border-radius: 99px;
      text-decoration: none;
      font-weight: 700;
      transition: all 0.3s;
    }
    .btn-primary:hover { background: var(--gold); transform: translateY(-3px); }

    /* Items Layout */
    .cart-main {
      display: grid;
      grid-template-columns: 1.8fr 1fr;
      gap: 40px;
      align-items: start;
    }

    .items-grid {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .cart-item-card {
      background: white;
      border-radius: 20px;
      padding: 20px;
      display: grid;
      grid-template-columns: 120px 1fr auto;
      gap: 25px;
      align-items: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.02);
      border: 1px solid var(--border);
      transition: border-color 0.3s;
    }
    .cart-item-card:hover { border-color: var(--gold); }

    .item-visual {
      height: 120px;
      border-radius: 14px;
      overflow: hidden;
      background: #f5f2ef;
    }
    .item-visual img { width: 100%; height: 100%; object-fit: cover; }

    .item-info .category {
      color: var(--gold);
      font-weight: 700;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .item-info h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      margin: 2px 0 0;
      color: var(--dark);
    }

    .item-pricing {
      margin-top: 15px;
      display: flex;
      align-items: center;
      gap: 30px;
    }
    .unit-price { color: #6d5a4f; font-size: 0.9rem; font-weight: 500; }

    .quantity-controls {
      display: flex;
      align-items: center;
      background: #fcfbf9;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }
    .qty-btn {
      background: none;
      border: none;
      padding: 8px 12px;
      cursor: pointer;
      font-weight: 700;
      color: var(--dark);
      transition: all 0.2s;
    }
    .qty-btn:hover { background: #f5f2ef; color: var(--gold); }
    .qty-value { padding: 0 15px; font-weight: 800; font-size: 0.9rem; color: var(--dark); }

    .item-actions {
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 15px;
      align-items: flex-end;
    }
    .item-total { font-weight: 800; font-size: 1.3rem; color: var(--dark); }
    .btn-remove {
      background: none;
      border: none;
      color: #ef4444;
      cursor: pointer;
      opacity: 0.6;
      transition: all 0.2s;
    }
    .btn-remove:hover { opacity: 1; transform: scale(1.1); }

    /* Summary Sidebar */
    .summary-card {
      background: white;
      border-radius: 24px;
      padding: 30px;
      border: 1px solid var(--border);
      position: sticky;
      top: 120px;
    }
    .summary-card h3 { font-family: 'Playfair Display', serif; font-size: 1.8rem; margin-bottom: 25px; }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      font-weight: 500;
      color: #6d5a4f;
    }
    .summary-row .free { color: #16a34a; font-weight: 700; }
    .summary-total {
      display: flex;
      justify-content: space-between;
      margin-top: 25px;
      padding-top: 25px;
      border-top: 2px dashed var(--border);
      font-size: 1.3rem;
      font-weight: 800;
      color: var(--dark);
      margin-bottom: 30px;
    }
    .btn-checkout {
      width: 100%;
      background: var(--dark);
      color: white;
      padding: 20px;
      border-radius: 14px;
      font-weight: 700;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .btn-checkout:hover { background: var(--gold); transform: translateY(-3px); box-shadow: 0 10px 20px rgba(177,145,85,0.2); }
    .secure-label {
      text-align: center;
      margin-top: 20px;
      color: #94a3b8;
      font-size: 0.8rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    @media (max-width: 968px) {
      .cart-main { grid-template-columns: 1fr; }
      .cart-summary { order: -1; }
    }
    @media (max-width: 640px) {
      .cart-item-card { grid-template-columns: 1fr; text-align: center; }
      .item-visual { width: 100%; height: 200px; }
      .item-pricing { justify-content: center; }
      .item-actions { align-items: center; border-top: 1px solid var(--border); padding-top: 15px; }
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  total = 0;
  itemCount = 0;

  constructor(private cartService: CartService) { }

  ngOnInit() {
    this.cartService.getCartItems().subscribe(items => {
      this.cartItems = items;
      this.total = this.cartService.getTotalAmount();
      this.itemCount = this.cartService.getItemCount();
    });
  }

  updateQty(productId: string, qty: number) {
    this.cartService.updateQuantity(productId, qty);
  }

  remove(productId: string) {
    this.cartService.removeFromCart(productId);
  }
}
