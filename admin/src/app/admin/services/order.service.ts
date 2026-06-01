import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:8000/api/orders';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Get all orders (admin only)
  getAllOrders(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, {
      headers: this.getAuthHeaders()
    });
  }

  // Get order by ID
  getOrderById(orderId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${orderId}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Update order status
  updateOrderStatus(orderId: string, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${orderId}/status`, { status }, {
      headers: this.getAuthHeaders()
    });
  }

  // Update order to delivered (existing backend endpoint)
  updateOrderToDelivered(orderId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${orderId}/deliver`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  // Assign delivery agent to order
  assignDeliveryAgent(orderId: string, agentId: string, agentName: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${orderId}/assign-agent`, { 
      agentId, 
      agentName 
    }, {
      headers: this.getAuthHeaders()
    });
  }

  // Cancel order
  cancelOrder(orderId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${orderId}/cancel`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  // Get orders by status
  getOrdersByStatus(status: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?status=${status}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Get orders by date range
  getOrdersByDateRange(startDate: string, endDate: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?startDate=${startDate}&endDate=${endDate}`, {
      headers: this.getAuthHeaders()
    });
  }
}
