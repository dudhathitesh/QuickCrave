import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <section class="admin-shell">
      <header class="admin-shell__header">
        <div>
          <h1>Add a new product</h1>
          <p class="muted">Upload hero imagery, pricing and stock to instantly publish a new bakery item.</p>
        </div>
        <button class="ghost" routerLink="/products/manage">
          <i class="fas fa-arrow-left"></i>
          Back to products
        </button>
      </header>

      <div class="add-product-card">
        <form [formGroup]="productForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="grid">
            <label class="field">
              <span>Product name *</span>
              <input type="text" formControlName="name" placeholder="Enter product name">
            </label>

            <label class="field">
              <span>Selling Price (INR) *</span>
              <input type="number" min="0" step="0.01" formControlName="price" placeholder="24.99">
            </label>
          </div>

          <header class="studio-header">
            <h1>{{ isEditMode ? 'Modify Product' : 'Add New Items' }}</h1>
            <p>{{ isEditMode ? 'Update recipe details and pricing' : 'Ready to share a new recipe? Fill in the details below.' }}</p>
          </header>

          <label class="field">
            <span>Category *</span>
            <select formControlName="category">
              <option value="">Select category</option>
              <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
            </select>
          </label>

          <div class="field">
            <span>Product Image *</span>
            <div 
              class="image-upload-box" 
              [class.has-image]="imagePreview"
              [class.is-dragging]="isDragging"
              (click)="fileInput.click()"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
            >
              <input #fileInput type="file" (change)="onFileSelected($event)" accept="image/*" hidden>
              
              <div class="upload-placeholder" *ngIf="!imagePreview">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <p>Click or Drag & Drop image here</p>
                <small>Supports: JPG, PNG, WEBP</small>
              </div>

              <div class="image-preview" *ngIf="imagePreview">
                <img [src]="imagePreview" alt="Preview">
                <div class="change-overlay-visible">
                  <i class="fas fa-camera"></i>
                  <span>Click to Change Image</span>
                </div>
              </div>
            </div>
          </div>

          <div class="grid">
            <label class="field">
              <span>Stock</span>
              <input type="number" min="0" formControlName="stock" placeholder="48">
            </label>

            <label class="field">
              <span>Scratch Price (Original Price)</span>
              <input type="number" min="0" step="0.01" formControlName="originalPrice" placeholder="29.99">
            </label>
          </div>

          <label class="field">
            <span>Description *</span>
            <textarea rows="4" formControlName="description" placeholder="Describe flavour, layers, serving suggestions..."></textarea>
          </label>

          <div class="feedback success" *ngIf="successMessage">
            <i class="fas fa-check-circle"></i> {{ successMessage }}
          </div>
          <div class="feedback error" *ngIf="errorMessage">
            <i class="fas fa-exclamation-circle"></i> {{ errorMessage }}
          </div>

          <button type="submit" class="btn-primary" [disabled]="productForm.invalid || isSubmitting || !imagePreview">
            <span *ngIf="!isSubmitting">{{ isEditMode ? 'Save Changes' : 'Publish product' }}</span>
            <span *ngIf="isSubmitting" class="spinner"></span>
          </button>
        </form>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      min-height: calc(100vh - 120px);
      background: #f5f2ef;
      padding: 40px 20px 80px;
    }
    .admin-shell {
      max-width: 1024px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 30px;
    }
    .admin-shell__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      flex-wrap: wrap;
    }
    .admin-shell__header h1 {
      font-size: 2.2rem;
      margin: 0;
      color: #2d1f16;
      font-family: 'Playfair Display', serif;
    }
    .muted {
      color: #6d5a4f;
      max-width: 520px;
    }
    .ghost {
      border: 1px solid rgba(45,31,22,0.2);
      border-radius: 999px;
      padding: 10px 18px;
      background: transparent;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      color: #2d1f16;
    }
    .ghost:hover {
      border-color: #b19155;
      color: #b19155;
    }
    .add-product-card {
      background: #fff;
      border-radius: 28px;
      padding: 40px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.08);
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-weight: 600;
      color: #3a2c24;
    }
    .field input,
    .field select,
    .field textarea {
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 14px;
      padding: 14px 16px;
      font-size: 1rem;
      font-weight: 500;
      transition: all 0.3s;
      background: #fcfbf9;
    }
    .field input:focus,
    .field select:focus,
    .field textarea:focus {
      border-color: #b19155;
      box-shadow: 0 10px 20px rgba(177,145,85,0.15);
      outline: none;
      background: #fff;
    }

    /* Image Upload Box Styles */
    .image-upload-box {
      border: 2px dashed rgba(0,0,0,0.1);
      border-radius: 18px;
      height: 240px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: #fcfbf9;
      overflow: hidden;
      position: relative;
    }
    .image-upload-box:hover, .image-upload-box.is-dragging {
      border-color: #b19155;
      background: rgba(177,145,85,0.05);
      transform: scale(1.01);
    }
    .image-upload-box.is-dragging {
      border-style: solid;
      box-shadow: 0 0 0 4px rgba(177,145,85,0.1);
    }
    .image-upload-box.has-image {
      border-style: solid;
      border-color: #b19155;
    }
    .upload-placeholder {
      text-align: center;
      color: #6d5a4f;
    }
    .upload-placeholder svg {
      margin-bottom: 12px;
      opacity: 0.6;
      transition: transform 0.3s;
    }
    .is-dragging .upload-placeholder svg {
      transform: translateY(-5px);
      color: #b19155;
    }
    .upload-placeholder p {
      margin: 5px 0;
      font-size: 1.1rem;
      font-weight: 600;
    }
    .upload-placeholder small {
      opacity: 0.6;
    }
    .image-preview {
      width: 100%;
      height: 100%;
      position: relative;
    }
    .image-preview img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #111;
    }
    .change-overlay-visible {
      position: absolute;
      bottom: 12px;
      right: 12px;
      background: rgba(45,31,22,0.85);
      color: white;
      padding: 8px 16px;
      border-radius: 99px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      backdrop-filter: blur(4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      transition: all 0.3s;
    }
    .image-preview:hover .change-overlay-visible {
      background: #b19155;
      transform: scale(1.05);
    }

    /* Toggle Switch Styles */
    .toggle-container {
      display: flex;
      align-items: center;
      gap: 15px;
      padding-top: 5px;
    }
    .switch {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 26px;
    }
    .switch input { 
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #ccc;
      transition: .4s;
    }
    .slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 4px;
      bottom: 4px;
      background-color: white;
      transition: .4s;
    }
    input:checked + .slider {
      background-color: #b19155;
    }
    input:focus + .slider {
      box-shadow: 0 0 1px #b19155;
    }
    input:checked + .slider:before {
      transform: translateX(24px);
    }
    .slider.round {
      border-radius: 34px;
    }
    .slider.round:before {
      border-radius: 50%;
    }
    .toggle-label {
      font-size: 0.95rem;
      color: #6d5a4f;
    }

    .feedback {
      border-radius: 14px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 600;
    }
    .feedback.success {
      background: rgba(51, 171, 133, 0.1);
      color: #1d7a5d;
    }
    .feedback.error {
      background: rgba(216, 97, 97, 0.12);
      color: #b93d3d;
    }
    .btn-primary {
      border: none;
      border-radius: 999px;
      padding: 18px;
      font-size: 1.1rem;
      font-weight: 700;
      background: linear-gradient(120deg, #f6c046, #b19155);
      color: #2e1c0f;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 10px 20px rgba(177,145,85,0.2);
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      box-shadow: none;
    }
    .btn-primary:not(:disabled):hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 30px rgba(177,145,85,0.4);
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @media (max-width: 640px) {
      .add-product-card {
        padding: 28px 20px;
      }
    }
  `]
})
export class AddProductComponent implements OnInit {
  productForm: FormGroup;
  isSubmitting = false;
  isEditMode = false;
  productId: string | null = null;
  isDragging = false;
  successMessage = '';
  errorMessage = '';
  imagePreview: string | null = null;
  selectedFile: File | null = null;
  categories: any[] = [];

  constructor(
    private fb: FormBuilder,
    @Inject(AdminService) private adminService: AdminService,
    private router: Router,
    @Inject(ActivatedRoute) private route: ActivatedRoute
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: [null, [Validators.required, Validators.min(0.01)]],
      originalPrice: [null, [Validators.min(0)]],
      category: ['', [Validators.required]],
      imageUrl: ['', [Validators.required]],
      stock: [0, [Validators.required, Validators.min(0)]],
      isFeatured: [true]
    });
  }

  ngOnInit() {
    this.loadCategories();
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.isEditMode = true;
      this.loadProductData(this.productId);
    }
  }

  private loadCategories() {
    this.adminService.getCategories().subscribe({
      next: (data) => this.categories = data.map((c: any) => c.name),
      error: (err) => {
        console.error('Failed to load categories', err);
        // Fallback - Updated with actual categories
        this.categories = ['Cake', 'Noodles', 'Pasta', 'Pure Veg. Dish', 'Rolls', 'Salad', 'Sandwich'];
      }
    });
  }

  private loadProductData(id: string) {
    this.adminService.getProductById(id).subscribe({
      next: (product) => {
        const imageUrl = product.imageUrl && product.imageUrl.startsWith('/upload')
          ? `http://localhost:8000${product.imageUrl}`
          : product.imageUrl;
          
        this.productForm.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          originalPrice: product.originalPrice || 0,
          category: product.category,
          imageUrl: imageUrl,
          stock: product.stock,
          isFeatured: product.isFeatured
        });
        this.imagePreview = imageUrl;
      },
      error: (err) => {
        console.error('Error loading product', err);
        this.errorMessage = 'Could not load product details.';
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    this.handleFile(file);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const file = event.dataTransfer?.files[0];
    if (file && file.type.startsWith('image/')) {
      this.handleFile(file);
    } else {
      this.errorMessage = 'Please drop a valid image file.';
    }
  }

  private handleFile(file: File | undefined) {
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
        this.productForm.patchValue({ imageUrl: this.imagePreview });
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (this.productForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      this.successMessage = '';
      this.errorMessage = '';

      const formData = new FormData();
      // Append fields from the form
      Object.keys(this.productForm.value).forEach(key => {
        if (key !== 'imageUrl') {
          formData.append(key, this.productForm.value[key]);
        }
      });

      // Append the image file if selected
      if (this.selectedFile) {
        formData.append('image', this.selectedFile);
      } else if (this.imagePreview) {
        // If no new file selected, but there is a preview (existing image), send it back
        let urlToSend = this.imagePreview;
        if (urlToSend.startsWith('http://localhost:8000')) {
          urlToSend = urlToSend.replace('http://localhost:8000', '');
        }
        formData.append('imageUrl', urlToSend);
      }

      const action = this.isEditMode
        ? this.adminService.updateProduct(this.productId!, formData)
        : this.adminService.createProduct(formData);

      action.subscribe({
        next: () => {
          this.successMessage = this.isEditMode ? 'Product updated successfully.' : 'Product published successfully.';
          if (!this.isEditMode) {
            this.productForm.reset({ stock: 0, isFeatured: true, originalPrice: null });
            this.imagePreview = null;
            this.selectedFile = null;
          }
          setTimeout(() => this.router.navigate(['/products/manage']), 1500);
        },
        error: (err: any) => {
          console.error('Error saving product', err);
          this.errorMessage = err.error?.message || 'Failed to save product. Please check the image size.';
          this.isSubmitting = false;
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    }
  }
}
