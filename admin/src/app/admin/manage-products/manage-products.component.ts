import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { NotificationService } from '../../core/services/notification.service';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
  originalPrice: number;
  createdAt: string;
}

interface PaginatedResponse {
  products: Product[];
  totalPages: number;
  currentPage: number;
  total: number;
}

@Component({
  selector: 'app-manage-products',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="premium-shell">
      <!-- Top Action Bar -->
      <div class="action-header">
        <div class="search-wrap">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            placeholder="Search by name or category..." 
            [(ngModel)]="searchQuery"
            (keyup.enter)="onSearch()"
          >
        </div>
        
        <div class="header-tools">
          <div class="stats-mini">
            <span class="label">Total Products</span>
            <span class="value">{{ total }}</span>
          </div>
          <a routerLink="/products/add" class="btn-premium-add">
            <i class="fas fa-plus"></i>
            Add New Product
          </a>
        </div>
      </div>

      <!-- Main Display -->
      <div class="glass-table-container">
        <div class="loading-state" *ngIf="loading">
          <div class="bakery-loader"></div>
          <p>Refreshing the pantry...</p>
        </div>

        <!-- No Results -->
        <div class="no-results" *ngIf="!loading && products.length === 0">
          <div class="empty-icon">🍩</div>
          <h3>No products found</h3>
          <p>Try a different search or add a new recipe to your collection.</p>
        </div>

        <!-- Table View -->
        <table class="premium-table" *ngIf="!loading && products.length > 0">
          <thead>
            <tr>
              <th>Product Details</th>
              <th>Category</th>
              <th>Price</th>
              <th>Scratch Price</th>
              <th>Stock Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let product of products" class="table-row" [class.is-editing]="editingId === product._id">
               <td>
                 <div class="product-bundle">
                   <a [routerLink]="['/products/edit', product._id]" class="img-frame" title="Click to Edit Product">
                     <img [src]="product.imageUrl" [alt]="product.name">
                     <div class="img-edit-overlay"><i class="fas fa-camera"></i></div>
                   </a>
                   <div class="text-bundle" *ngIf="editingId !== product._id">
                     <span class="p-name">{{ product.name }}</span>
                   </div>
                   <div class="edit-bundle" *ngIf="editingId === product._id">
                     <input type="text" [(ngModel)]="tempProduct.name" class="inline-input name">
                   </div>
                 </div>
               </td>
               <td>
                 <span class="cat-chip" *ngIf="editingId !== product._id">{{ product.category }}</span>
                 <select *ngIf="editingId === product._id" [(ngModel)]="tempProduct.category" class="inline-select">
                   <option *ngFor="let c of categories" [value]="c">{{c}}</option>
                 </select>
               </td>
               <td>
                 <span class="price-col" *ngIf="editingId !== product._id">{{ product.price | currency }}</span>
                 <input *ngIf="editingId === product._id" type="number" [(ngModel)]="tempProduct.price" class="inline-input price">
               </td>
               <td class="scratch-col">
                 <ng-container *ngIf="editingId !== product._id">
                   <span class="scratch-val" *ngIf="product.originalPrice">{{ product.originalPrice | currency }}</span>
                   <span class="no-scratch" *ngIf="!product.originalPrice">—</span>
                 </ng-container>
                 <input *ngIf="editingId === product._id" type="number" [(ngModel)]="tempProduct.originalPrice" class="inline-input price" placeholder="Scratch">
               </td>
               <td>
                 <div class="stock-indicator" [class.low]="product.stock < 10" *ngIf="editingId !== product._id">
                   <div class="dot"></div>
                   <span>{{ product.stock }} in stock</span>
                 </div>
                 <input *ngIf="editingId === product._id" type="number" [(ngModel)]="tempProduct.stock" class="inline-input stock">
               </td>
               <td>
                 <div class="toolset" *ngIf="editingId !== product._id">
                   <button 
                     class="icon-btn feat" 
                     [class.active]="product.isFeatured"
                     (click)="toggleFeatured(product)"
                     title="Toggle Featured"
                   >
                     <i class="fa-star" [class.fas]="product.isFeatured" [class.far]="!product.isFeatured"></i>
                   </button>
                   <a [routerLink]="['/products/edit', product._id]" class="icon-btn edit" title="Edit">
                     <i class="fas fa-pen"></i>
                   </a>
                   <button class="icon-btn del" (click)="deleteProduct(product._id, product.name)" title="Delete">
                     <i class="fas fa-trash"></i>
                   </button>
                 </div>
                 <div class="toolset" *ngIf="editingId === product._id">
                    <button class="icon-btn save" (click)="saveEdit()" title="Save">
                      <i class="fas fa-check"></i>
                    </button>
                    <button class="icon-btn cancel" (click)="cancelEdit()" title="Cancel">
                      <i class="fas fa-times"></i>
                    </button>
                 </div>
               </td>
             </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-premium" *ngIf="!loading && totalPages > 1">
        <button 
          class="p-btn" 
          [disabled]="currentPage === 1"
          (click)="onPageChange(currentPage - 1)"
        >
          <i class="fas fa-chevron-left"></i>
        </button>
        
        <div class="page-numbers">
          Page <strong>{{ currentPage }}</strong> of {{ totalPages }}
        </div>
        
        <button 
          class="p-btn" 
          [disabled]="currentPage === totalPages"
          (click)="onPageChange(currentPage + 1)"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary);
      --dark: var(--color-primary);
      --white: var(--color-white);
      --bg: transparent;
      --border: rgba(0,0,0,0.05);
      --radius: 32px;
    }

    .premium-shell {
      display: flex;
      flex-direction: column;
      gap: 40px;
    }

    /* Action Header */
    .action-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }
    .search-wrap {
      background: white;
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      gap: 15px;
      flex: 1;
      max-width: 450px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.02);
      transition: all 0.3s;
    }
    .search-wrap:focus-within {
      border-color: var(--gold);
      box-shadow: 0 15px 40px rgba(212, 175, 55, 0.1);
    }
    .search-wrap i { color: var(--gold); }
    .search-wrap input {
      border: none;
      outline: none;
      width: 100%;
      font-size: 1rem;
      font-weight: 600;
    }
    .header-tools {
      display: flex;
      align-items: center;
      gap: 30px;
    }
    .stats-mini {
      text-align: right;
    }
    .stats-mini .label {
      display: block;
      font-size: 0.8rem;
      font-weight: 800;
      color: #8a7a70;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .stats-mini .value {
      font-size: 1.8rem;
      font-weight: 900;
      color: var(--dark);
      font-family: var(--font-heading);
    }
    .btn-premium-add {
      background: var(--dark);
      color: white;
      padding: 16px 32px;
      border-radius: 18px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      transition: all 0.3s;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    .btn-premium-add:hover {
      background: var(--gold);
      color: var(--dark);
      transform: translateY(-3px);
      box-shadow: 0 15px 30px rgba(212, 175, 55, 0.25);
    }

    /* Glass Table */
    .glass-table-container {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: var(--radius);
      padding: 15px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 20px 50px rgba(0,0,0,0.03);
      min-height: 400px;
    }

    .premium-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .premium-table th {
      padding: 25px 24px;
      text-align: left;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #8a7a70;
      font-weight: 800;
      border-bottom: 1px solid var(--border);
    }
    .table-row td { padding: 20px 24px; border-bottom: 1px solid var(--border); transition: all 0.3s; }
    .table-row:last-child td { border-bottom: none; }
    .table-row:hover td { background: rgba(212, 175, 55, 0.02); }

    /* Product Bundle */
    .product-bundle { display: flex; align-items: center; gap: 20px; }
    .img-frame {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      overflow: hidden;
      position: relative;
      background: var(--color-bg-light);
      border: 1px solid rgba(0,0,0,0.05);
    }
    .img-frame img { width: 100%; height: 100%; object-fit: cover; transition: all 0.4s; }
    .img-edit-overlay {
      position: absolute; inset: 0;
      background: rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      color: white; opacity: 0; transition: all 0.3s; font-size: 1.2rem;
    }
    .img-frame:hover img { transform: scale(1.1); }
    .img-frame:hover .img-edit-overlay { opacity: 1; }

    .p-name { font-weight: 800; color: var(--dark); font-size: 1.05rem; }

    .cat-chip {
      background: #f1f5f9;
      color: #475569;
      padding: 6px 14px;
      border-radius: 99px;
      font-size: 0.8rem;
      font-weight: 800;
    }

    .price-col { font-weight: 900; color: var(--dark); font-size: 1.1rem; }
    .scratch-val { color: #94a3b8; text-decoration: line-through; font-size: 0.9rem; font-weight: 700; }

    .stock-indicator {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 0.85rem;
      color: #22c55e;
    }
    .stock-indicator.low { color: #ef4444; }
    .stock-indicator .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; }

    /* Toolset */
    .toolset { display: flex; gap: 10px; }
    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 1rem;
      background: #f8f9fa;
      color: #64748b;
    }
    .icon-btn.feat { background: #fff9db; color: #d4a017; }
    .icon-btn.feat.active { background: var(--dark); color: var(--gold); }
    .icon-btn.edit { background: #f1f5f9; color: #475569; }
    .icon-btn.del { background: rgba(251, 113, 133, 0.1); color: #fb7185; }
    .icon-btn.del:hover { background: #fb7185; color: white; transform: scale(1.1); }
    .icon-btn.save { background: #dcfce7; color: #16a34a; }
    .icon-btn.cancel { background: #f1f5f9; color: #64748b; }

    /* Pagination */
    .pagination-premium { display: flex; align-items: center; justify-content: center; gap: 20px; margin-top: 30px; }
    .p-btn { 
      width: 44px; height: 44px; 
      border-radius: 14px; 
      background: white; 
      border: 1px solid var(--border); 
      display: flex; align-items: center; justify-content: center; 
      transition: all 0.3s;
      cursor: pointer;
    }
    .p-btn:hover:not(:disabled) { 
      border-color: var(--gold); 
      color: var(--gold);
      transform: translateY(-2px);
    }
    .page-numbers { font-size: 0.95rem; font-weight: 700; color: #8a7a70; }

    .bakery-loader { 
      width: 50px; height: 50px; border: 4px solid var(--color-bg-light); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite; margin: 60px auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ManageProductsComponent implements OnInit {
  products: Product[] = [];
  currentPage = 1;
  totalPages = 1;
  total = 0;
  loading = true;
  searchQuery = '';
  error = '';
  categories = ['Cake', 'Noodles', 'Pasta', 'Pure Veg. Dish', 'Rolls', 'Salad', 'Sandwich'];

  // Inline Edit
  editingId: string | null = null;
  tempProduct: any = {};

  constructor(
    @Inject(AdminService) private adminService: AdminService,
    private ns: NotificationService
  ) { }

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  private loadCategories() {
    this.adminService.getCategories().subscribe({
      next: (data) => this.categories = data.map((c: any) => c.name),
      error: (err) => this.ns.show('Failed to load categories', 'error')
    });
  }

  loadProducts(page: number = 1, search: string = '') {
    this.loading = true;
    this.adminService.getProducts(page, 10, search).subscribe({
      next: (response: PaginatedResponse) => {
        this.products = response.products.map(product => ({
          ...product,
          imageUrl: product.imageUrl && product.imageUrl.startsWith('/upload')
            ? `http://localhost:8000${product.imageUrl}`
            : product.imageUrl
        }));
        this.totalPages = response.totalPages;
        this.currentPage = response.currentPage;
        this.total = response.total;
        this.loading = false;
      },
      error: (err: any) => {
        this.ns.show('Failed to load products', 'error');
        this.loading = false;
        console.error('Load products error:', err);
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadProducts(1, this.searchQuery);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.loadProducts(page, this.searchQuery);
    }
  }

  async deleteProduct(productId: string, productName: string) {
    const confirmed = await this.ns.confirm(`Are you sure you want to delete "${productName}"?`);
    if (confirmed) {
      this.adminService.deleteProduct(productId).subscribe({
        next: () => {
          this.ns.show(`"${productName}" removed from pantry`);
          this.loadProducts(this.currentPage, this.searchQuery);
        },
        error: (err: any) => {
          console.error('Delete product error:', err);
          this.ns.show('Failed to delete product', 'error');
        }
      });
    }
  }

  toggleFeatured(product: Product) {
    const newStatus = !product.isFeatured;

    // If trying to feature a product (status false -> true)
    if (newStatus) {
      this.adminService.getFeaturedProducts().subscribe({
        next: (featured: any[]) => {
          if (featured.length >= 3) {
            this.ns.show('Selection Limit Reached: Only 3 products can be showcased.', 'error');
            return;
          }
          this.performToggle(product, newStatus);
        },
        error: (err) => this.ns.show('Failed to check featured products count.', 'error')
      });
    } else {
      // If unfeaturing, just proceed
      this.performToggle(product, newStatus);
    }
  }

  private performToggle(product: Product, newStatus: boolean) {
    this.adminService.updateProduct(product._id, { isFeatured: newStatus }).subscribe({
      next: () => {
        this.ns.show(newStatus ? 'Add to Featured' : 'Removed from Featured');
        this.loadProducts(this.currentPage, this.searchQuery);
      },
      error: (err: any) => {
        console.error('Toggle featured error:', err);
        this.ns.show('Failed to update product status', 'error');
      }
    });
  }

  // Inline Edit Methods
  startEdit(product: Product) {
    this.editingId = product._id;
    this.tempProduct = { ...product };
    // If originalPrice is 0, set to null for empty input display
    if (this.tempProduct.originalPrice === 0) {
      this.tempProduct.originalPrice = null;
    }
  }

  cancelEdit() {
    this.editingId = null;
    this.tempProduct = {};
  }

  saveEdit() {
    if (!this.tempProduct.name || this.tempProduct.price <= 0) {
      this.ns.show('Please provide valid name and price', 'error');
      return;
    }

    this.adminService.updateProduct(this.editingId!, this.tempProduct).subscribe({
      next: () => {
        this.editingId = null;
        this.tempProduct = {};
        this.ns.show('Product updated successfully');
        this.loadProducts(this.currentPage, this.searchQuery);
      },
      error: (err: any) => {
        console.error('Update product error:', err);
        this.ns.show('Failed to update product details', 'error');
      }
    });
  }
}
