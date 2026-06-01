import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://127.0.0.1:8000/api/auth';
    private userSubject = new BehaviorSubject<any>(null);
    public user$ = this.userSubject.asObservable();

    constructor(private http: HttpClient, private router: Router) {
        const user = localStorage.getItem('user');
        if (user) {
            this.userSubject.next(JSON.parse(user));
        }
    }

    private getHeaders() {
        const token = this.getToken();
        return {
            headers: new HttpHeaders({
                'Authorization': `Bearer ${token}`
            })
        };
    }

    register(userData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, userData).pipe(
            tap((res: any) => {
                this.setSession(res);
            })
        );
    }

    login(credentials: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
            tap((res: any) => {
                this.setSession(res);
            })
        );
    }

    private setSession(authResult: any) {
        localStorage.setItem('token', authResult.token);
        localStorage.setItem('user', JSON.stringify(authResult));
        this.userSubject.next(authResult);
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.userSubject.next(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    isAdmin(): boolean {
        const user = this.userSubject.value;
        return user && user.role === 'admin';
    }

    getCurrentUser() {
        return this.userSubject.value;
    }

    forgotPassword(email: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/forgot-password`, { email });
    }

    verifyOTP(email: string, otp: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp });
    }

    resetPassword(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/reset-password`, data);
    }

    changePassword(data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/change-password`, data, this.getHeaders());
    }

    updateProfile(data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/update-profile`, data, this.getHeaders()).pipe(
            tap((res: any) => {
                const currentUser = this.getCurrentUser();
                const updatedUser = { ...currentUser, ...res };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                this.userSubject.next(updatedUser);
            })
        );
    }
}
