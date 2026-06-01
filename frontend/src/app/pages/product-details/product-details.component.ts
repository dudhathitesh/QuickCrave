import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { finalize, timeout, catchError, of } from 'rxjs';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div *ngIf="loading" class="loading-state">
      <!-- Loading state removed for immediate feel -->
    </div>

    <div *ngIf="!loading && !product" class="error-state">
      <h2>Oops! Sweets not found.</h2>
      <p>The treat you're looking for seems to have been whisked away.</p>
      <a routerLink="/products" class="p-btn-dark-sm">Back to Menu</a>
    </div>

    <div *ngIf="product && !loading" class="p-page-v2">
      <div class="p-main-grid">
        <!-- Visual Gallery -->
        <div class="p-gallery">
          <div class="p-image-frame">
            <img [src]="product.imageUrl" [alt]="product.name">
          </div>
        </div>

        <!-- Purchase Interaction -->
        <div class="p-interaction">
          <h1 class="p-title-display">{{product.name}}</h1>
          
          <div class="p-stars-summary" *ngIf="product.numReviews > 0">
            <div class="star-rating">
              <span *ngFor="let s of [1,2,3,4,5]" [class.filled]="product.rating >= s">★</span>
            </div>
            <span class="p-stars-count">{{product.numReviews}} Reviews</span>
          </div>

          <div class="p-price-stack">
             <span class="p-old-price" *ngIf="product.originalPrice > 0">{{product.originalPrice | currency}}</span>
             <span class="p-new-price">{{product.price | currency}}</span>
             <span class="p-sale-pill" *ngIf="product.originalPrice > product.price">Sale</span>
          </div>
          
          <div class="p-inventory-badge" [class.out-of-stock]="product.stock <= 0">
            <span class="stock-dot"></span>
            <span *ngIf="product.stock > 0">Stock Available</span>
            <span *ngIf="product.stock <= 0"><strong>Currently Out of Stock</strong></span>
          </div>

          <!-- Description Section -->
          <div class="p-description-box">
             <h3 class="p-section-label">Description</h3>
             <p class="p-main-description">{{product.description}}</p>
          </div>

          <!-- Quantity Selector -->
          <div class="p-option-group" *ngIf="product.stock > 0">
            <label class="p-label-sm">Quantity</label>
            <div class="p-qty-box">
              <button (click)="updateQty(-1)">−</button>
              <input type="number" [(ngModel)]="quantity" readonly>
              <button (click)="updateQty(1)">+</button>
            </div>
          </div>

          <!-- CTA Buttons -->
          <div class="p-action-stack">
            <button class="p-btn-outline" [disabled]="product.stock <= 0" (click)="addToCart()">
              {{ product.stock <= 0 ? 'Not Available' : 'Add to Basket' }}
            </button>
            <button class="p-btn-primary" [disabled]="product.stock <= 0" (click)="addToCart()">
              <span>{{ product.stock <= 0 ? 'OUT OF STOCK' : 'ORDER NOW' }}</span>
              <div class="p-pay-logos" *ngIf="product.stock > 0">
                <i class="fab fa-cc-visa"></i>
                <i class="fab fa-cc-mastercard"></i>
                <span class="p-chevron">›</span>
              </div>
            </button>
          </div>

          <!-- NEW: Disclaimer & Share (Added below Product Info) -->
          <div class="extra-actions-container">
            <div class="disclaimer-note" [class.open]="showDisclaimer" (click)="showDisclaimer = !showDisclaimer">
              <div class="disclaimer-trigger">
                <div class="trigger-left">
                  <span class="star-outline">☆</span>
                  <span class="text-label">Disclaimer Note:-</span>
                </div>
                <span class="chevron" [class.rotate]="showDisclaimer">∨</span>
              </div>
              <div class="disclaimer-content" *ngIf="showDisclaimer">
                <p>This Image Is Only For Reference Purpose. There Might Be A Little Color Variation In The Image And Original Product Due To Photographic Lighting Sources Or Your Monitor Settings. ( Exchange Policy Available ) " half Price sale Item Not eligible For Exchange "</p>
              </div>
            </div>

            <button class="share-btn" (click)="shareProduct()">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              Share
            </button>
          </div>
        </div>
      </div>

      <!-- Reviews Section -->
      <section class="reviews-section">
        <div class="reviews-header">
          <div class="reviews-summary-box">
             <h2>Customer Reviews</h2>
             <div class="overall-rating-row">
                <!-- Left: Overall Rating -->
                <div class="rating-col-left">
                  <div class="big-rating-box">
                    <div class="star-row-flex">
                      <div class="star-rating big">
                        <span *ngFor="let s of [1,2,3,4,5]" [class.filled]="product.rating >= s">★</span>
                      </div>
                      <span class="rating-number">{{ (product.numReviews > 0 ? (product.rating | number:'1.2-2') : '0.00') }} out of 5</span>
                    </div>
                    <div class="verified-row">
                      <span>Based on {{product.numReviews || 0}} reviews</span>
                      <span class="verified-badge">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Center: Distribution Bars -->
                <div class="rating-col-center">
                  <div class="rating-bars-container">
                    <div *ngFor="let s of [5,4,3,2,1]" class="rating-bar-row">
                      <div class="star-label">
                        <span *ngFor="let star of [1,2,3,4,5]" class="mini-star" [class.filled]="star <= s">★</span>
                      </div>
                      <div class="bar-bg">
                        <div class="bar-fill" [style.width.%]="getRatingPercent(s)"></div>
                      </div>
                      <span class="count-label">{{ getRatingCount(s) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Right: Action Button -->
                <div class="rating-col-right">
                  <button class="btn-write-premium" (click)="toggleReviewForm()">
                    {{ showReviewForm ? 'Cancel review' : 'Write a review' }}
                  </button>
                </div>
             </div>

             <div *ngIf="product.numReviews === 0 && !showReviewForm" class="no-reviews-v2">
               <p>No reviews yet. Be the first to review this treat!</p>
             </div>
          </div>
        </div>

        <!-- REFINED REVIEW FORM -->
        <div class="review-form-container-v2" *ngIf="showReviewForm">
          <ng-container *ngIf="authService.isAuthenticated(); else loginToReview">
            <header class="form-v2-header">
              <h3>Write a review</h3>
            </header>
            
            <form (ngSubmit)="submitReview()" #reviewForm="ngForm" class="form-v2-body">
              <div class="v2-form-group center-text">
                <label class="v2-label-title">Rating</label>
                <div class="v2-star-input">
                  <span *ngFor="let s of [1,2,3,4,5]" 
                        (click)="newReview.rating = s"
                        [class.filled]="newReview.rating >= s">☆</span>
                </div>
              </div>

              <div class="v2-form-group">
                <label class="v2-label-title">Review Title (100)</label>
                <input type="text" name="title" [(ngModel)]="newReview.title" placeholder="Give your review a title" required>
              </div>

              <div class="v2-form-group">
                <label class="v2-label-title">Review content</label>
                <textarea name="comment" [(ngModel)]="newReview.comment" placeholder="Start writing here..." required></textarea>
              </div>

              <div class="v2-form-group center-text">
                <label class="v2-label-title">Picture/Video (optional)</label>
                <div class="v2-upload-box">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                </div>
              </div>

              <div class="v2-form-group">
                <label class="v2-label-title">Display name (displayed publicly like <span>John Smith</span> ∨ )</label>
                <input type="text" name="name" [(ngModel)]="newReview.name" placeholder="Display name" required>
              </div>

              <div class="v2-form-group">
                <label class="v2-label-title">Email address</label>
                <input type="email" name="email" [(ngModel)]="newReview.email" placeholder="Your email address" required>
              </div>

              <p class="v2-privacy-note">
                How we use your data: We'll only contact you about the review you left, and only if necessary. By submitting your review, you agree to Judge.me's <a href="javascript:void(0)">terms</a>, <a href="javascript:void(0)">privacy</a> and <a href="javascript:void(0)">content</a> policies.
              </p>

              <div class="v2-form-actions">
                <button type="button" class="v2-btn-cancel" (click)="toggleReviewForm()">Cancel review</button>
                <button type="submit" class="v2-btn-submit" [disabled]="!reviewForm.valid || newReview.rating === 0">Submit Review</button>
              </div>
            </form>
          </ng-container>
          <ng-template #loginToReview>
            <div class="login-prompt-v2">
               <p>Please <a routerLink="/login">login</a> to share your experience with this treat.</p>
               <button class="v2-btn-cancel" (click)="toggleReviewForm()">Dismiss</button>
            </div>
          </ng-template>
        </div>

        <!-- Reviews List -->
        <div class="reviews-list-container" *ngIf="product.numReviews > 0">
          <div class="reviews-list-header">
            <div class="sort-dropdown">
              <span>Most Recent</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 9l6 6 6-6"></path>
              </svg>
            </div>
          </div>

          <div class="reviews-list">
            <div *ngFor="let review of paginatedReviews" class="review-item-v3">
              <div class="review-meta">
                <div class="star-rating sm">
                  <span *ngFor="let s of [1,2,3,4,5]" [class.filled]="review.rating >= s">★</span>
                </div>
                
                <div class="author-row">
                  <div class="author-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#666">
                       <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                       <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <div class="avatar-check">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="white">
                        <path d="M20 6L9 17l-5-5"></path>
                      </svg>
                    </div>
                  </div>
                  <span class="author-name">{{review.name}}</span>
                  <span class="verified-tag">Verified</span>
                </div>
              </div>

              <div class="review-content-v3">
                <h4 class="review-title-v3">{{review.title}}</h4>
                <p class="review-comment-v3">{{review.comment}}</p>
              </div>

              <div class="review-date-v3">
                {{review.createdAt | date:'MM/dd/yyyy'}}
              </div>
            </div>
          </div>

          <!-- Pagination UI -->
          <div class="pagination-footer" *ngIf="totalPages > 1">
            <div class="pages-row">
              <button (click)="setPage(currentPage - 1)" [disabled]="currentPage === 1" class="page-arrow">‹</button>
              <button *ngFor="let p of pageNumbers" 
                      (click)="setPage(p)" 
                      [class.active]="currentPage === p" 
                      class="page-num">{{p}}</button>
              <button (click)="setPage(currentPage + 1)" [disabled]="currentPage === totalPages" class="page-arrow">›</button>
              <button (click)="setPage(totalPages)" [disabled]="currentPage === totalPages" class="page-arrow-last">»</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Lowest Price Recommendation Section -->
      <section class="lowest-price-section" *ngIf="lowestPriceProducts.length > 0">
        <h2 class="recommendation-title">Lowest Price For Limited Stock</h2>
        <div class="recommendation-grid">
          <div *ngFor="let lp of lowestPriceProducts" class="lp-card">
            <div class="lp-visual" [routerLink]="['/products', lp._id]">
              <img [src]="lp.imageUrl" [alt]="lp.name">
              <span class="lp-sale-badge">Sale</span>
              <div class="lp-overlay" *ngIf="lp.originalPrice > lp.price">
                <span>{{lp.imageUrl.includes('walusha') ? 'www.walusha.in' : ''}}</span>
              </div>
            </div>
            <div class="lp-details">
              <h3 class="lp-name" [routerLink]="['/products', lp._id]">{{lp.name}}</h3>
              <div class="lp-rating">
                <div class="mini-stars">
                  <span *ngFor="let s of [1,2,3,4,5]" class="m-star" [class.filled]="lp.rating >= s">★</span>
                </div>
                <span class="m-review-count">{{lp.numReviews || 12}} reviews</span>
              </div>
              <div class="lp-prices">
                <span class="lp-price-original" *ngIf="lp.originalPrice > 0">Rs. {{lp.originalPrice | number:'1.2-2'}}</span>
                <span class="lp-price-current">Rs. {{lp.price | number:'1.2-2'}}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="view-all-container">
          <button class="btn-view-all" routerLink="/products">View all</button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .p-page-v2 { max-width: 1200px; margin: 0 auto; padding: 140px 20px 60px; font-family: inherit; color: #333; }
    .p-main-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; margin-bottom: 80px; }
    .p-image-frame { border: 1px solid #f0f0f0; background: #fff; }
    .p-image-frame img { width: 100%; display: block; }
    .p-title-display { font-size: 32px; font-weight: 700; color: #2d1f16; margin-bottom: 10px; }
    
    .p-stars-summary { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
    .star-rating { color: #ddd; font-size: 18px; }
    .star-rating.big { font-size: 24px; }
    .star-rating .filled { color: #5c3b2e; }
    .p-stars-count { font-size: 13px; color: #666; }

    .p-price-stack { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .p-old-price { color: #999; text-decoration: line-through; font-size: 16px; }
    .p-new-price { color: #2d1f16; font-weight: 700; font-size: 24px; }
    .p-sale-pill { background: #5c3b2e; color: #fff; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; }

    .p-inventory-badge { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #10b981; font-weight: 500; margin-bottom: 25px; background: #f0fdf4; padding: 10px 15px; border-radius: 8px; width: fit-content; }
    .stock-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; animation: pulse 2s infinite; }
    @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }

    .p-inventory-badge.out-of-stock {
      background: #fff5f5;
      color: #e53e3e;
      border-color: #feb2b2;
    }
    .p-inventory-badge.out-of-stock .stock-dot {
      background: #e53e3e;
      box-shadow: 0 0 8px rgba(229, 62, 62, 0.4);
    }
    .p-btn-primary:disabled, .p-btn-outline:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      filter: grayscale(0.5);
    }

    .p-description-box { margin: 30px 0; border-top: 1px solid #eee; padding-top: 25px; }
    .p-section-label { font-size: 14px; font-weight: 700; color: #2d1f16; text-transform: uppercase; margin-bottom: 12px; }
    .p-main-description { font-size: 15px; line-height: 1.7; color: #555; white-space: pre-line; }

    .p-qty-box { display: flex; border: 1px solid #ddd; width: 120px; border-radius: 8px; overflow: hidden; margin-top: 10px; }
    .p-qty-box button { width: 40px; height: 40px; border: none; background: #fff; cursor: pointer; font-size: 20px; color: #2d1f16; }
    .p-qty-box input { width: 40px; border: none; text-align: center; border-left: 1px solid #eee; border-right: 1px solid #eee; font-weight: 700; font-size: 16px; }

    .p-action-stack { display: flex; gap: 15px; margin-top: 40px; margin-bottom: 30px; }
    .p-btn-outline { flex: 1; padding: 16px; border: 2px solid #2d1f16; background: transparent; color: #2d1f16; font-weight: 700; border-radius: 12px; cursor: pointer; transition: all 0.3s; }
    .p-btn-outline:hover { background: #2d1f16; color: white; }
    .p-btn-primary { flex: 2; padding: 16px; background: #2d1f16; color: white; border: none; font-weight: 700; border-radius: 12px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }

    /* Extra Actions Styles (Disclaimer & Share) */
    .extra-actions-container {
      border-top: 1px solid #eee;
      padding-top: 25px;
      margin-top: 30px;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .disclaimer-note {
      cursor: pointer;
      user-select: none;
    }
    .disclaimer-trigger {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
    }
    .trigger-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .star-outline { font-size: 20px; color: #444; }
    .text-label { font-size: 15px; font-weight: 600; color: #444; }
    .chevron { font-size: 12px; color: #888; transition: transform 0.3s; margin-left: auto; }
    .chevron.rotate { transform: rotate(180deg); }
    
    .disclaimer-content {
      padding: 10px 0;
      font-size: 14px;
      color: #666;
      line-height: 1.5;
      background: #fafafa;
      padding: 12px;
      border-radius: 8px;
    }

    .share-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      background: none;
      border: none;
      padding: 10px 0;
      font-size: 15px;
      font-weight: 600;
      color: #444;
      cursor: pointer;
      width: fit-content;
      transition: color 0.3s;
    }
    .share-btn:hover { color: #2d1f16; }

    /* Reviews Section Styles */
    .reviews-section { border-top: 1px solid #eee; padding-top: 60px; margin-top: 60px; }
    .reviews-summary-box { text-align: center; margin-bottom: 50px; }
    .reviews-summary-box h2 { font-family: 'Playfair Display', serif; font-size: 32px; color: #2d1f16; margin-bottom: 40px; }
    
    .overall-rating-row { 
      display: grid; 
      grid-template-columns: 1fr 1.5fr 1fr; 
      align-items: center; 
      max-width: 1000px; 
      margin: 0 auto;
      background: #fff;
      padding: 20px 0;
    }
    
    .rating-col-left { padding: 0 40px; text-align: left; }
    .rating-col-center { padding: 0 40px; border-left: 1px solid #f0f0f0; border-right: 1px solid #f0f0f0; }
    .rating-col-right { padding: 0 40px; text-align: center; }

    .star-row-flex { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .rating-number { font-size: 16px; color: #666; font-weight: 500; }
    
    .verified-row { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #888; }
    .verified-badge { 
      background: #00b67a; 
      color: white; 
      padding: 2px; 
      border-radius: 2px; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
    }

    .rating-bars-container { display: flex; flex-direction: column; gap: 6px; }
    .rating-bar-row { display: flex; align-items: center; gap: 12px; }
    .star-label { display: flex; gap: 1px; width: 65px; }
    .mini-star { font-size: 11px; color: #ddd; }
    .mini-star.filled { color: #4a3427; }
    .bar-bg { flex: 1; height: 10px; background: #f2f2f2; border-radius: 0; overflow: hidden; }
    .bar-fill { height: 100%; background: #4a3427; border-radius: 0; }
    .count-label { width: 20px; font-size: 12px; color: #999; text-align: right; }

    .btn-write-premium { 
      padding: 16px 45px; 
      background: #3f312c; 
      color: white; 
      border: none; 
      border-radius: 2px; 
      font-weight: 700; 
      font-size: 15px;
      cursor: pointer; 
      transition: all 0.3s;
    }
    .btn-write-premium:hover { background: #2d1f16; }

    @media (max-width: 992px) {
      .overall-rating-row { grid-template-columns: 1fr; }
      .rating-col-center { border: none; padding: 30px 40px; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #f0f0f0; }
      .rating-col-left, .rating-col-right { text-align: center; padding: 20px 40px; }
    }
    
    /* COMPACT PAGINATION STYLES */
    .pagination-footer { margin-top: 40px; padding: 20px 0; border-top: 1px solid #f9f9f9; display: flex; justify-content: center; }
    .pages-row { display: flex; align-items: center; gap: 15px; }
    .page-num { background: none; border: none; font-size: 16px; color: #777; cursor: pointer; padding: 5px 10px; transition: color 0.2s; font-weight: 600; }
    .page-num.active { color: #333; pointer-events: none; }
    .page-arrow, .page-arrow-last { background: none; border: none; font-size: 18px; color: #333; cursor: pointer; font-weight: 700; height: 30px; display: flex; align-items: center; padding: 0 5px; }
    .page-arrow:disabled, .page-arrow-last:disabled { color: #ddd; cursor: not-allowed; }

    /* LOWEST PRICE SECTION */
    .lowest-price-section { max-width: 1200px; margin: 80px auto; padding: 0 20px; }
    .recommendation-title { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #212121; margin-bottom: 40px; }
    
    .recommendation-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 25px; }
    .lp-card { cursor: pointer; transition: transform 0.3s; }
    .lp-visual { position: relative; border-radius: 4px; overflow: hidden; margin-bottom: 15px; background: #f9f9f9; aspect-ratio: 1/1.2; }
    .lp-visual img { width: 100%; height: 100%; object-fit: cover; }
    
    .lp-sale-badge { position: absolute; bottom: 15px; left: 15px; background: rgba(0,0,0,0.4); color: white; padding: 3px 12px; border-radius: 15px; font-size: 11px; font-weight: 600; text-transform: lowercase; }
    .lp-overlay { position: absolute; bottom: 15px; left: 50%; transform: translateX(-50%); width: 80%; text-align: center; background: rgba(255,255,255,0.8); padding: 5px; border-radius: 4px; }
    .lp-overlay span { font-size: 11px; font-weight: 600; color: #444; }

    .lp-details { padding: 0 5px; }
    .lp-name { font-size: 14px; color: #333; margin-bottom: 8px; font-weight: 400; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 40px; }
    .lp-rating { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .mini-stars { display: flex; gap: 2px; }
    .m-star { font-size: 12px; color: #ddd; }
    .m-star.filled { color: #3f312c; }
    .m-review-count { font-size: 11px; color: #888; }

    .lp-prices { display: flex; align-items: center; gap: 10px; }
    .lp-price-original { font-size: 13px; color: #999; text-decoration: line-through; }
    .lp-price-current { font-size: 16px; color: #212121; font-weight: 700; }

    .btn-view-all { background: #4a3427; color: white; border: none; padding: 12px 40px; font-weight: 700; border-radius: 2px; cursor: pointer; transition: background 0.3s; margin-top: 50px; }
    .view-all-container { display: flex; justify-content: center; }

    @media (max-width: 992px) {
      .recommendation-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 576px) {
      .recommendation-grid { grid-template-columns: 1fr; }
    }

    /* REFINED REVIEW FORM V2 STYLES */
    .review-form-container-v2 {
      max-width: 850px;
      margin: 40px auto 100px;
      background: #fff;
      padding: 60px;
      border: 1px solid #eee;
      box-shadow: 0 15px 40px rgba(0,0,0,0.04);
    }
    .form-v2-header { text-align: center; margin-bottom: 40px; }
    .form-v2-header h3 { font-family: 'Playfair Display', serif; font-size: 2.8rem; color: #333; margin: 0; font-weight: 700; }
    
    .v2-form-group { margin-bottom: 30px; }
    .v2-form-group.center-text { text-align: center; }
    .v2-label-title { display: block; font-size: 14px; color: #666; margin-bottom: 15px; font-weight: 400; }
    .v2-label-title span { color: #333; font-weight: 700; border-bottom: 1px solid #ccc; }
    
    .v2-star-input { font-size: 42px; color: #3f312c; display: flex; justify-content: center; gap: 6px; cursor: pointer; margin-bottom: 10px; }
    .v2-star-input span { transition: all 0.2s ease; }
    .v2-star-input span.filled { color: #3f312c; font-weight: bold; }
    
    .v2-form-group input, .v2-form-group textarea {
      width: 100%;
      padding: 16px 20px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 15px;
      color: #333;
      outline: none;
      background: #fff;
      transition: all 0.3s;
    }
    .v2-form-group input:focus, .v2-form-group textarea:focus { border-color: #3f312c; box-shadow: 0 0 0 3px rgba(63, 49, 44, 0.05); }
    .v2-form-group textarea { height: 160px; resize: none; }
    .v2-form-group input::placeholder, .v2-form-group textarea::placeholder { color: #aaa; }

    .v2-upload-box {
      width: 130px;
      height: 130px;
      border: 1px solid #ddd;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #777;
      cursor: pointer;
      background: #fff;
      transition: all 0.3s;
    }
    .v2-upload-box:hover { border-color: #3f312c; color: #3f312c; }

    .v2-privacy-note { font-size: 13px; color: #777; line-height: 1.6; margin: 40px 0; text-align: center; max-width: 600px; margin-left: auto; margin-right: auto; }
    .v2-privacy-note a { color: #333; text-decoration: underline; font-weight: 600; cursor: pointer; }

    .v2-form-actions { display: flex; justify-content: center; gap: 20px; border-top: 1px solid #eee; padding-top: 40px; }
    .v2-btn-cancel {
      background: #fff;
      border: 1px solid #333;
      padding: 14px 45px;
      font-weight: 700;
      color: #333;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .v2-btn-cancel:hover { background: #f9f9f9; }
    .v2-btn-submit {
      background: #8b7d77;
      border: none;
      padding: 14px 50px;
      font-weight: 700;
      color: white;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .v2-btn-submit:not(:disabled):hover { background: #3f312c; }
    .v2-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

    /* HIGH-FIDELITY REVIEWS LIST V3 */
    .reviews-list-container { max-width: 900px; margin: 60px auto 0; border-top: 1px solid #eee; }
    .reviews-list-header { padding: 20px 0; display: flex; justify-content: flex-start; }
    .sort-dropdown { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #444; cursor: pointer; border-bottom: 2px solid #333; padding-bottom: 4px; font-weight: 600; }
    
    .review-item-v3 { padding: 40px 0; border-bottom: 1px solid #f0f0f0; transition: transform 0.3s; }
    .review-item-v3:last-child { border-bottom: none; }
    
    .review-meta { margin-bottom: 15px; }
    .star-rating.sm { font-size: 14px; margin-bottom: 12px; }
    
    .author-row { display: flex; align-items: center; gap: 12px; }
    .author-avatar { 
      width: 44px; 
      height: 44px; 
      background: #f2f2f2; 
      border-radius: 4px; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      position: relative;
    }
    .avatar-check {
      position: absolute;
      bottom: -2px;
      right: -2px;
      width: 14px;
      height: 14px;
      background: #3f312c;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #fff;
    }
    .author-name { font-weight: 700; color: #333; font-size: 15px; }
    .verified-tag { 
      background: #3f312c; 
      color: #fff; 
      font-size: 11px; 
      font-weight: 700; 
      padding: 3px 8px; 
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .review-content-v3 { margin: 20px 0; }
    .review-title-v3 { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #333; margin-bottom: 12px; }
    .review-comment-v3 { font-size: 16px; line-height: 1.8; color: #444; font-weight: 400; }
    
    .review-date-v3 { font-size: 13px; color: #aaa; margin-top: 15px; }

    .loading-state, .error-state { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; color: #666; }
    .p-spinner { width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid #5c3b2e; border-radius: 50%; animation: spin 1s linear infinite; }

    @media (max-width: 992px) {
      .overall-rating-row { grid-template-columns: 1fr; gap: 30px; }
      .rating-bars-container { border: none; padding: 20px 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
      .big-rating-box, .review-actions { text-align: center; }
      .review-form-container-v2 { padding: 30px 20px; margin: 20px; }
    }

    .loading-state, .error-state { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; color: #666; }
    .p-spinner { width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid #5c3b2e; border-radius: 50%; animation: spin 1s linear infinite; }

    @media (max-width: 992px) {
      .overall-rating-row { grid-template-columns: 1fr; gap: 30px; }
      .rating-bars-container { border: none; padding: 20px 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
      .big-rating-box, .review-actions { text-align: center; }
    }
  `]
})
export class ProductDetailsComponent implements OnInit, OnChanges {
  @Input() id: string = '';
  product: any;
  quantity: number = 1;
  loading = true;
  currentLoadingId: string = '';
  showReviewForm = false;
  showDisclaimer = false;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 5;

  // Cross-selling
  lowestPriceProducts: any[] = [];

  newReview: any = {
    rating: 0,
    title: '',
    comment: '',
    name: '',
    email: ''
  };

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    public authService: AuthService,
    private notificationService: NotificationService
  ) { }

  get totalPages(): number {
    if (!this.product || !this.product.reviews) return 0;
    return Math.ceil(this.product.reviews.length / this.pageSize);
  }

  get paginatedReviews(): any[] {
    if (!this.product || !this.product.reviews) return [];
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.product.reviews.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const reviewSection = document.querySelector('.reviews-list-container');
    if (reviewSection) {
      reviewSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  ngOnInit() {
    console.log('ProductDetailsComponent: OnInit with ID:', this.id);
    if (this.id) {
      this.loadProduct(this.id);
    }

    // Autofill user details if logged in
    this.authService.user$.subscribe(user => {
      if (user) {
        this.newReview.name = user.name;
        this.newReview.email = user.email;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['id'] && this.id) {
      console.log('ProductDetailsComponent: ID changed to:', this.id);
      if (this.product && this.product._id === this.id) {
        console.log('ProductDetailsComponent: Product already loaded, skipping reload.');
        return;
      }
      this.loadProduct(this.id);
    }
  }

  loadProduct(id: string) {
    if (!id) return;
    this.currentLoadingId = id;
    this.loading = true;
    console.log('ProductDetailsComponent: Fetching data for ID:', id);
    this.productService.getProductById(id).pipe(
      timeout(5000),
      catchError(err => {
        console.error('ProductDetailsComponent: API Timeout or Error', err);
        this.product = null;
        return of(null);
      }),
      finalize(() => {
        this.loading = false;
        console.log('ProductDetailsComponent: Request finalized');
      })
    ).subscribe({
      next: (data) => {
        if (data) {
          console.log('ProductDetailsComponent: Data received successfully');
          this.product = {
            ...data,
            imageUrl: data.imageUrl && data.imageUrl.startsWith('/upload')
              ? `http://localhost:8000${data.imageUrl}`
              : data.imageUrl
          };
          this.currentPage = 1; // Reset to first page on product change
          window.scrollTo(0, 0);
          this.loadRecommendations();
        }
      }
    });
  }

  loadRecommendations() {
    // Fetch some products for "Lowest Price" section
    this.productService.getProducts().subscribe({
      next: (res: any) => {
        const all = res.products || (Array.isArray(res) ? res : []);
        // Filter out current product and sort by price or just take a slice
        this.lowestPriceProducts = all
          .filter((p: any) => p._id !== this.id)
          .map((p: any) => ({
            ...p,
            imageUrl: p.imageUrl && p.imageUrl.startsWith('/upload')
              ? `http://localhost:8000${p.imageUrl}`
              : p.imageUrl
          }))
          .slice(0, 4);
      }
    });
  }

  getRatingCount(star: number): number {
    if (!this.product || !this.product.reviews) return 0;
    return this.product.reviews.filter((r: any) => Math.round(r.rating) === star).length;
  }

  getRatingPercent(star: number): number {
    if (!this.product || this.product.numReviews === 0) return 0;
    const count = this.getRatingCount(star);
    return (count / this.product.numReviews) * 100;
  }

  updateQty(delta: number) {
    this.quantity = Math.max(1, this.quantity + delta);
  }

  addToCart() {
    if (!this.product) return;
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const exists = cart.find((item: any) => item.product._id === this.product._id);
    if (exists) {
      exists.quantity += this.quantity;
    } else {
      cart.push({ product: this.product, quantity: this.quantity });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    this.notificationService.show('Added to your gourmet basket! 🧁', 'success');
  }

  toggleReviewForm() {
    this.showReviewForm = !this.showReviewForm;
    const currentUser = this.authService.getCurrentUser();
    this.newReview = {
      rating: 0,
      title: '',
      comment: '',
      name: currentUser ? currentUser.name : '',
      email: currentUser ? currentUser.email : ''
    };
  }

  shareProduct() {
    if (navigator.share) {
      navigator.share({
        title: this.product.name,
        text: `Check out this delicious treat: ${this.product.name}`,
        url: window.location.href
      }).catch((error) => console.log('Error sharing', error));
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      this.notificationService.show('Link copied to clipboard! 📋', 'success');
    }
  }

  submitReview() {
    if (!this.product || this.newReview.rating === 0) return;

    this.productService.addProductReview(this.product._id, this.newReview).subscribe({
      next: () => {
        this.notificationService.show('Review submitted successfully! Thank you ✨', 'success');
        this.showReviewForm = false;
        this.loadProduct(this.product._id); // Reload to show new review and updated rating
      },
      error: (err) => {
        this.notificationService.show(err.error?.message || 'Failed to submit review. Have you already reviewed this?', 'error');
      }
    });
  }
}
