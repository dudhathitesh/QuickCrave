import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private apiUrl = 'http://127.0.0.1:8000/api/products';

    constructor(private http: HttpClient, private authService: AuthService) { }

    private getHeaders() {
        const token = this.authService.getToken();
        return {
            headers: new HttpHeaders({
                'Authorization': `Bearer ${token}`
            })
        };
    }

    getProducts(page: number = 1, limit: number = 50, search: string = '', minPrice?: number, maxPrice?: number): Observable<any> {
        console.log('ProductService: Calling getProducts with:', { page, limit, search, minPrice, maxPrice });
        let url = `${this.apiUrl}?page=${page}&limit=${limit}`;
        if (search) url += `&search=${search}`;
        if (minPrice !== undefined && minPrice !== null) url += `&minPrice=${minPrice}`;
        if (maxPrice !== undefined && maxPrice !== null) url += `&maxPrice=${maxPrice}`;
        
        return this.http.get<any>(url).pipe(
            tap(res => console.log('ProductService: getProducts response received', res))
        );
    }

    getFeaturedProducts(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/featured`);
    }

    getCategories(): Observable<any[]> {
        return this.http.get<any[]>(`http://127.0.0.1:8000/api/categories`);
    }

    getProductById(id: string): Observable<any> {
        const url = `${this.apiUrl}/${id}`;
        console.log('ProductService: Calling getProductById:', url);
        return this.http.get<any>(url).pipe(
            tap(res => console.log('ProductService: getProductById response received', res))
        );
    }

    createProduct(productData: any): Observable<any> {
        return this.http.post(this.apiUrl, productData, this.getHeaders());
    }

    updateProduct(id: string, productData: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}`, productData, this.getHeaders());
    }

    deleteProduct(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, this.getHeaders());
    }

    addProductReview(productId: string, reviewData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/${productId}/reviews`, reviewData, this.getHeaders());
    }
}
