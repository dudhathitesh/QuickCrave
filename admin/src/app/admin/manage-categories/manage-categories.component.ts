import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-manage-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="premium-shell">
      <div class="action-header">
        <div class="title-group">
          <span class="eyebrow">Inventory Architecture</span>
          <h1>Menu Categories</h1>
        </div>
        <button class="btn-premium-add" (click)="openModal()">
          <i class="fas fa-plus"></i>
          New Category
        </button>
      </div>

      <div class="category-grid">
        <div class="category-card glass-card" *ngFor="let cat of categories">
          <div class="card-body">
            <div class="cat-icon-frame">
              <i class="fas fa-layer-group"></i>
            </div>
            <div class="cat-info">
              <h3>{{cat.name}}</h3>
              <p>{{cat.description || 'No description provided.'}}</p>
            </div>
          </div>
          <div class="card-footer">
            <div class="toolset">
              <button (click)="openModal(cat)" class="icon-btn edit" title="Edit Category">
                <i class="fas fa-edit"></i>
              </button>
              <button (click)="deleteCategory(cat._id)" class="icon-btn del" title="Delete Category">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <div class="modal-overlay" *ngIf="isModalOpen">
      <div class="modal-card glass-modal">
        <div class="modal-header">
          <div class="header-content">
            <div class="modal-icon">
              <i class="fas" [class.fa-plus]="!editingCategory" [class.fa-edit]="editingCategory"></i>
            </div>
            <h3>{{editingCategory ? 'Update' : 'Add'}} Category</h3>
          </div>
          <button class="btn-close" (click)="closeModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Category Name</label>
            <div class="input-wrapper">
              <i class="fas fa-tag"></i>
              <input type="text" [(ngModel)]="formData.name" placeholder="e.g. Signature Cakes">
            </div>
          </div>
          <div class="form-group">
            <label>Description</label>
            <div class="input-wrapper text-area">
              <i class="fas fa-align-left"></i>
              <textarea [(ngModel)]="formData.description" placeholder="A brief overview of this selection..."></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-text" (click)="closeModal()">Cancel Action</button>
          <button class="btn-premium-save" (click)="saveCategory()" [disabled]="!formData.name">
            {{editingCategory ? 'Update Details' : 'Initialize Category'}}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary);
      --dark: var(--color-primary);
      --radius: 32px;
    }
    .premium-shell { display: flex; flex-direction: column; gap: 40px; }

    .action-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }
    .title-group h1 { font-size: 2.2rem; margin: 0; color: var(--dark); font-family: var(--font-heading); }
    .eyebrow { color: var(--gold); text-transform: uppercase; font-weight: 800; font-size: 0.8rem; letter-spacing: 2px; display: block; margin-bottom: 5px; }

    .btn-premium-add {
      background: var(--dark);
      color: white;
      padding: 16px 32px;
      border-radius: 18px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: all 0.3s;
      border: none;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    .btn-premium-add:hover {
      background: var(--gold);
      color: var(--dark);
      transform: translateY(-3px);
      box-shadow: 0 15px 30px rgba(212, 175, 55, 0.25);
    }

    .category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 30px; }
    
    .glass-card {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: var(--radius);
      padding: 30px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .glass-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 50px rgba(0,0,0,0.08);
      border-color: var(--gold);
    }

    .card-body { display: flex; gap: 20px; align-items: flex-start; }
    .cat-icon-frame {
      width: 50px; height: 50px;
      background: var(--color-bg-light);
      color: var(--gold);
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
    }
    .cat-info h3 { margin: 0 0 8px; font-size: 1.3rem; color: var(--dark); font-weight: 800; font-family: var(--font-heading); }
    .cat-info p { margin: 0; color: #8a7a70; font-size: 0.9rem; line-height: 1.6; font-weight: 600; }

    .card-footer { margin-top: 25px; padding-top: 20px; border-top: 1.5px dashed rgba(0,0,0,0.05); display: flex; justify-content: flex-end; }
    .toolset { display: flex; gap: 10px; }
    .icon-btn {
      width: 40px; height: 40px;
      border-radius: 12px;
      border: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 1rem;
      background: #f1f5f9;
      color: #64748b;
    }
    .icon-btn.edit:hover { background: var(--dark); color: var(--gold); }
    .icon-btn.del:hover { background: rgba(251, 113, 133, 0.1); color: #fb7185; }

    /* Modal Styling */
    .modal-overlay { position: fixed; inset: 0; background: rgba(45, 31, 22, 0.7); backdrop-filter: blur(12px); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .glass-modal { width: 100%; max-width: 500px; background: white; border-radius: 40px; box-shadow: 0 40px 100px rgba(0,0,0,0.3); overflow: hidden; border: 1px solid rgba(255,255,255,0.2); }
    
    .modal-header { padding: 35px 40px; border-bottom: 2px dashed rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center; }
    .header-content { display: flex; align-items: center; gap: 20px; }
    .modal-icon { width: 50px; height: 50px; background: var(--color-bg-light); color: var(--gold); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
    .modal-header h3 { margin: 0; font-size: 1.5rem; font-weight: 800; color: var(--dark); font-family: var(--font-heading); }
    .btn-close { background: rgba(0,0,0,0.05); border: none; width: 36px; height: 36px; border-radius: 50%; color: #8a7a70; cursor: pointer; transition: all 0.3s; }
    .btn-close:hover { background: #fb7185; color: white; }

    .modal-body { padding: 40px; display: flex; flex-direction: column; gap: 25px; }
    .form-group label { display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 800; color: #8a7a70; letter-spacing: 1px; margin-bottom: 10px; }
    .input-wrapper { background: #f8fafc; border: 1.5px solid #f1f5f9; border-radius: 16px; display: flex; align-items: center; padding: 0 20px; transition: all 0.3s; }
    .input-wrapper:focus-within { border-color: var(--gold); background: white; box-shadow: 0 10px 30px rgba(212, 175, 55, 0.1); }
    .input-wrapper i { color: var(--gold); margin-right: 15px; font-size: 1.1rem; }
    .input-wrapper input, .input-wrapper textarea { flex: 1; border: none; background: transparent; padding: 16px 0; font-size: 1rem; font-weight: 600; color: var(--dark); outline: none; }
    .input-wrapper.text-area { align-items: flex-start; padding-top: 16px; }
    .input-wrapper textarea { min-height: 120px; resize: none; }

    .modal-footer { padding: 30px 40px; background: #f8fafc; display: flex; justify-content: space-between; align-items: center; }
    .btn-text { background: transparent; border: none; color: #8a7a70; font-weight: 700; cursor: pointer; font-size: 0.95rem; }
    .btn-premium-save { background: var(--dark); color: white; border: none; padding: 16px 30px; border-radius: 16px; font-weight: 800; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
    .btn-premium-save:hover:not(:disabled) { background: var(--gold); color: var(--dark); transform: translateY(-2px); }
    .btn-premium-save:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class ManageCategoriesComponent implements OnInit {
  categories: any[] = [];
  isModalOpen = false;
  editingCategory: any = null;
  formData = { name: '', description: '' };

  constructor(
    private adminService: AdminService,
    private ns: NotificationService
  ) { }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.adminService.getCategories().subscribe({
      next: (data) => this.categories = data,
      error: (err) => this.ns.show('Failed to load categories', 'error')
    });
  }

  openModal(category: any = null) {
    this.editingCategory = category;
    if (category) {
      this.formData = { name: category.name, description: category.description || '' };
    } else {
      this.formData = { name: '', description: '' };
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.editingCategory = null;
  }

  saveCategory() {
    if (this.editingCategory) {
      this.adminService.updateCategory(this.editingCategory._id, this.formData).subscribe({
        next: () => {
          this.loadCategories();
          this.closeModal();
          this.ns.show('Category updated successfully');
        },
        error: (err) => this.ns.show(err.error?.message || 'Update failed', 'error')
      });
    } else {
      this.adminService.createCategory(this.formData).subscribe({
        next: () => {
          this.loadCategories();
          this.closeModal();
          this.ns.show('Category created successfully');
        },
        error: (err) => this.ns.show(err.error?.message || 'Creation failed', 'error')
      });
    }
  }

  async deleteCategory(id: string) {
    const confirmed = await this.ns.confirm('Are you sure? This will remove the category but keep associated products.');
    if (confirmed) {
      this.adminService.deleteCategory(id).subscribe({
        next: () => {
          this.loadCategories();
          this.ns.show('Category removed');
        },
        error: (err) => this.ns.show(err.error?.message || 'Delete failed', 'error')
      });
    }
  }
}
