import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  private getAuthHeaders(isFormData: boolean = false): HttpHeaders {
    const token = localStorage.getItem('token');
    const headers: any = {
      'Authorization': `Bearer ${token}`
    };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    return new HttpHeaders(headers);
  }

  // ─── Dashboard ────────────────────────────────────────────────────────────
  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/dashboard`, {
      headers: this.getAuthHeaders()
    });
  }

  // ─── Products ─────────────────────────────────────────────────────────────
  getProducts(page: number = 1, limit: number = 10, search: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get(`${this.apiUrl}/products`, { params });
  }

  getProductById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/products/${id}`);
  }

  getFeaturedProducts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/products/featured`);
  }

  createProduct(productData: any): Observable<any> {
    const isFormData = productData instanceof FormData;
    return this.http.post(`${this.apiUrl}/products`, productData, {
      headers: this.getAuthHeaders(isFormData)
    });
  }

  updateProduct(id: string, productData: any): Observable<any> {
    const isFormData = productData instanceof FormData;
    return this.http.put(`${this.apiUrl}/products/${id}`, productData, {
      headers: this.getAuthHeaders(isFormData)
    });
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // ─── Users ────────────────────────────────────────────────────────────────
  getUsers(page: number = 1, limit: number = 10, search: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get(`${this.apiUrl}/admin/users`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/users/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  updateUserRole(id: string, role: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/users/${id}/role`, { role }, {
      headers: this.getAuthHeaders()
    });
  }

  // ─── Delivery Agents ──────────────────────────────────────────────────────
  getAgents(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/agents`, {
      headers: this.getAuthHeaders()
    });
  }

  // ─── Categories ───────────────────────────────────────────────────────────
  getCategories(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categories`);
  }

  createCategory(categoryData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/categories`, categoryData, {
      headers: this.getAuthHeaders()
    });
  }

  updateCategory(id: string, categoryData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/categories/${id}`, categoryData, {
      headers: this.getAuthHeaders()
    });
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/categories/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // ─── Payments ─────────────────────────────────────────────────────────────
  getPayments(): Observable<any> {
    return this.http.get(`${this.apiUrl}/payments`, {
      headers: this.getAuthHeaders()
    });
  }
}
