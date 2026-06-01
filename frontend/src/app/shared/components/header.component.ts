import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { Observable, map, filter } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive],
  template: `
    <div class="top-announcement-bar">
      <div class="container">
        <p>✨ Artisanal Goodness Delivered to Your Door • Free Home Delivery  ✨</p>
      </div>
    </div>
    <header [class.scrolled]="isScrolled" [class.not-home]="!isHomePage">
      <div class="container">
        <div class="logo">
          <a routerLink="/"><img src="assets/logo2.png" alt="" class="logo-img"></a>
        </div>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
          <a routerLink="/products" routerLinkActive="active">Menu</a>
          <a routerLink="/about" routerLinkActive="active">About</a>
          <a routerLink="/contact" routerLinkActive="active">Contact</a>
          <a routerLink="/cart" routerLinkActive="active" class="cart-link">
            Cart
            <span class="cart-badge" *ngIf="cartCount$ | async as count">{{count}}</span>
          </a>
          
          <ng-container *ngIf="(authService.user$ | async) as user; else loginTemplate">
            <a routerLink="/delivery" routerLinkActive="active" class="delivery-link">Delivery</a>
            <a (click)="goToProfile()" class="user-name">Hi, {{user.name}}</a>
            <a *ngIf="user.role === 'admin'" routerLink="/admin/dashboard" routerLinkActive="active">Admin Dashboard</a>
            <button (click)="logout()" class="btn-logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </ng-container>
          
          <ng-template #loginTemplate>
            <a routerLink="/login" routerLinkActive="active" class="btn-auth">Sign In</a>
          </ng-template>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .top-announcement-bar {
      background: #1a120b;
      color: var(--color-secondary);
      padding: 10px 0;
      text-align: center;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      position: relative;
      z-index: 1100;
    }

    header {
      position: absolute;
      top: 40px; /* Shifted down for top bar on Home */
      left: 0;
      width: 100%;
      z-index: 1000;
      padding: 15px 0;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      background: transparent;
    }

    /* Fixed background for non-home pages */
    header.not-home {
      position: relative;
      top: 0;
      background: rgba(45, 31, 22, 0.98);
      padding: 10px 0;
    }
    
    header.scrolled {
      background: rgba(45, 31, 22, 0.98); 
      padding: 5px 0; /* Slimmer scrolled header */
      top: 0;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      position: fixed;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo a {
      font-family: var(--font-heading);
      font-size: 2rem;
      font-weight: 700;
      color: var(--color-secondary);
      text-decoration: none;
    }

    .logo-img {
      height: 60px;
      width: auto;
    }

    nav {
      display: flex;
      align-items: center;
    }

    nav a {
      margin: 0 15px;
      text-decoration: none;
      color: var(--color-white); /* White text for contrast on dark/hero */
      font-weight: 500;
      font-size: 1rem;
      position: relative;
    }

    nav a:hover, nav a.active {
      color: var(--color-secondary);
    }

    nav a::after {
      content: '';
      position: absolute;
      width: 0;
      height: 2px;
      bottom: -4px;
      left: 0;
      background-color: var(--color-secondary);
      transition: width 0.3s;
    }

    nav a:hover::after, nav a.active::after {
      width: 100%;
    }

    .user-name {
      margin-left: 15px;
      margin-right: 15px;
      color: var(--color-secondary);
      font-style: italic;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;
    }
    .user-name:hover {
      color: var(--color-white);
      transform: translateY(-2px);
    }

    .btn-logout {
      margin-left: 15px;
      background: transparent;
      border: 1px solid var(--color-secondary);
      color: var(--color-secondary);
      padding: 6px 18px;
      border-radius: 20px;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .btn-logout:hover {
      background: var(--color-secondary);
      color: var(--color-white);
    }

    .cart-link {
        position: relative;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .cart-badge {
        background: var(--color-secondary);
        color: white;
        font-size: 0.7rem;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 99px;
        min-width: 18px;
        text-align: center;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }

    .btn-auth {
        background: var(--color-secondary);
        color: white !important;
        padding: 8px 20px !important;
        border-radius: 20px;
        margin-left: 20px !important;
    }
    .btn-auth:hover {
        background: #c5a66a;
        transform: translateY(-2px);
    }
    .btn-auth::after { display: none; }
  `]
})
export class HeaderComponent implements OnInit {
  isScrolled = false;
  isHomePage = false;
  cartCount$: Observable<number>;

  constructor(
    public authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    this.cartCount$ = this.cartService.getCartItems().pipe(
      map(items => items.reduce((acc, item) => acc + item.quantity, 0))
    );

    // Watch for route changes to toggle navbar transparency
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.checkIfHomePage(event.urlAfterRedirects || event.url);
    });
  }

  ngOnInit() {
    this.checkIfHomePage(this.router.url);
  }

  private checkIfHomePage(url: string) {
    // Check if current page is Home to enable transparent effect
    this.isHomePage = url === '/' || url === '/home' || url.startsWith('/home');
  }

  goToProfile() {
    console.log('Navigating to profile...');
    // Hard redirect to ensure it works even if SPA routing has issues
    window.location.href = '/profile';
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  logout() {
    this.authService.logout();
  }
}
