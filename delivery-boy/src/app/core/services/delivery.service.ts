import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class DeliveryService {
    private apiUrl = 'http://localhost:8000/api/delivery';

    constructor(private http: HttpClient) { }

    signup(item: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/signup`, item);
    }

    login(credentials: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/login`, credentials);
    }

    getAvailableOrders(): Observable<any> {
        return this.http.get(`${this.apiUrl}/available-orders`);
    }

    getMyOrders(agentId: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/my-orders/${agentId}`);
    }

    getAllOrders(): Observable<any> {
        return this.http.get(`${this.apiUrl}/all-orders`);
    }

    acceptOrder(orderId: string, agentData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/accept/${orderId}`, agentData);
    }

    updateStatus(orderId: string, status: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/update-status/${orderId}`, { status });
    }

    verifyDelivery(orderId: string, code: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/verify/${orderId}`, { code });
    }

    getAgent() {
        const agent = localStorage.getItem('deliveryAgent');
        return agent ? JSON.parse(agent) : null;
    }

    logout() {
        localStorage.removeItem('deliveryAgent');
    }
}
