import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent {
  isSidebarOpen = true;
  currentRoute = '';

  constructor(private router: Router) {
    this.router.events.subscribe(() => {
      this.currentRoute = this.router.url;
    });
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  isActive(route: string): boolean {
    return this.currentRoute.includes(route);
  }

  getPageTitle(): string {
    if (this.currentRoute.includes('dashboard')) return 'Dashboard Overview';
    if (this.currentRoute.includes('products/add')) return 'Add New Product';
    if (this.currentRoute.includes('products/manage')) return 'Manage Inventory';
    if (this.currentRoute.includes('categories')) return 'Product Categories';
    if (this.currentRoute.includes('users')) return 'User Management';
    if (this.currentRoute.includes('agents')) return 'Delivery Partners';
    if (this.currentRoute.includes('orders')) return 'Order Management';
    if (this.currentRoute.includes('payments')) return 'Transaction History';
    return 'Admin Panel';
  }
}
