import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CartItem {
    product: any;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartItems: CartItem[] = [];
    private cartSubject = new BehaviorSubject<CartItem[]>([]);

    constructor() {
        this.loadCart();
    }

    private loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            this.cartItems = JSON.parse(savedCart);
            this.cartSubject.next(this.cartItems);
        }
    }

    getCartItems(): Observable<CartItem[]> {
        return this.cartSubject.asObservable();
    }

    addToCart(product: any, quantity: number = 1) {
        const existingItem = this.cartItems.find(item => item.product._id === product._id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cartItems.push({ product, quantity });
        }
        this.saveCart();
    }

    removeFromCart(productId: string) {
        this.cartItems = this.cartItems.filter(item => item.product._id !== productId);
        this.saveCart();
    }

    updateQuantity(productId: string, quantity: number) {
        const item = this.cartItems.find(item => item.product._id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.saveCart();
            }
        }
    }

    private saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cartItems));
        this.cartSubject.next([...this.cartItems]);
    }

    clearCart() {
        this.cartItems = [];
        this.saveCart();
    }

    getTotalAmount(): number {
        return this.cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    }

    getItemCount(): number {
        return this.cartItems.reduce((acc, item) => acc + item.quantity, 0);
    }
}
