import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../services/order.service';

interface Order {
  _id: string;
  user?: {
    name?: string;
    email?: string;
  };
  orderItems?: Array<{
    product?: {
      name?: string;
      _id?: string;
      price?: number;
      images?: string[];
    };
    quantity: number;
    price: number;
  }>;
  totalAmount?: number;
  status?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-manage-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './manage-orders.component.html',
  styleUrls: ['./manage-orders.component.css']
})
export class ManageOrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = false;
  error: string | null = null;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = null;
    
    this.orderService.getAllOrders().subscribe({
      next: (data: Order[]) => {
        this.orders = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading orders:', err);
        this.error = 'Failed to load orders. Please try again.';
        this.loading = false;
      }
    });
  }

  updateOrderStatus(orderId: string, newStatus: string): void {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.loadOrders(); // Reload orders to reflect the change
      },
      error: (err: any) => {
        console.error('Error updating order status:', err);
        alert('Failed to update order status. Please try again.');
      }
    });
  }

  trackByOrderId(index: number, order: Order): string {
    return order._id;
  }

  trackByProductId(index: number, item: any): string {
    return item.product?._id || index.toString();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return '#f59e0b'; // amber
      case 'processing':
        return '#3b82f6'; // blue
      case 'shipped':
        return '#8b5cf6'; // purple
      case 'delivered':
        return '#10b981'; // green
      case 'cancelled':
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
