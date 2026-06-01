import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

declare var Razorpay: any;

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
    template: `
    <div class="checkout-wrapper">
      <div class="checkout-header">
        <button class="back-link" (click)="goBack()">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <div class="logo-placeholder">QuickCrave Checkout</div>
      </div>

      <div class="checkout-container">
        <!-- Order Summary Card (Brief) -->
        <div class="card summary-card">
          <div class="summary-top">
            <span class="summary-title">Order Total ({{cartItems.length}} Items)</span>
            <div class="summary-amounts">
              <span class="new-total">₹{{totalAmount | number:'1.2-2'}}</span>
            </div>
          </div>
        </div>

        <!-- CHECKOUT FORM -->
        <div class="card step-card">
          <h2 class="step-title">Delivery Details</h2>
          <p class="step-subtitle">Please fill in your details to place the order</p>
          
          <form [formGroup]="checkoutForm" class="address-form">
            <div class="form-row-flex">
              <div class="v-form-group">
                 <label>First Name*</label>
                 <input formControlName="firstName" placeholder="Enter first name">
                 <div class="error-msg" *ngIf="checkoutForm.get('firstName')?.touched && checkoutForm.get('firstName')?.invalid">Required</div>
              </div>
              <div class="v-form-group">
                 <label>Last Name*</label>
                 <input formControlName="lastName" placeholder="Enter last name">
                 <div class="error-msg" *ngIf="checkoutForm.get('lastName')?.touched && checkoutForm.get('lastName')?.invalid">Required</div>
              </div>
            </div>

            <div class="v-form-group">
               <label>Contact Number*</label>
               <div class="mobile-input-wrapper">
                  <span class="prefix">+91</span>
                  <input formControlName="mobile" placeholder="10-digit mobile number" maxlength="10" (keypress)="onKeyPress($event)">
               </div>
               <div class="error-msg" *ngIf="checkoutForm.get('mobile')?.touched && checkoutForm.get('mobile')?.invalid">Valid 10-digit number required</div>
            </div>

            <div class="v-form-group">
               <label>Email Address*</label>
               <input formControlName="email" placeholder="Enter email address">
               <div class="error-msg" *ngIf="checkoutForm.get('email')?.touched && checkoutForm.get('email')?.invalid">Valid email required</div>
            </div>

            <div class="v-form-group">
               <label>Delivery Address*</label>
               <textarea formControlName="address" placeholder="Flat, House no, Building, Street, Area" rows="3"></textarea>
               <div class="error-msg" *ngIf="checkoutForm.get('address')?.touched && checkoutForm.get('address')?.invalid">Required</div>
            </div>

            <div class="v-form-group">
               <label>Pincode*</label>
               <input formControlName="pincode" placeholder="6-digit pincode" maxlength="6" (keypress)="onKeyPress($event)">
               <div class="error-msg" *ngIf="checkoutForm.get('pincode')?.touched && checkoutForm.get('pincode')?.invalid">Valid 6-digit pincode required</div>
            </div>

            <button type="button" class="action-btn-primary place-order-btn" (click)="payWithRazorpay()" [disabled]="checkoutForm.invalid">
              Place Order & Pay ₹{{totalAmount | number:'1.2-2'}}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
    styles: [`
    :host { display: block; background: #fdf6f4; min-height: 100vh; font-family: 'Outfit', sans-serif; }
    .checkout-wrapper { max-width: 550px; margin: 0 auto; padding-bottom: 40px; }
    
    .checkout-header { display: flex; align-items: center; justify-content: center; padding: 20px; background: #fff; position: relative; border-bottom: 1px solid #eee; }
    .back-link { position: absolute; left: 15px; background: none; border: none; cursor: pointer; color: #333; }
    .logo-placeholder { font-weight: 800; font-size: 20px; color: #5c3b2e; }

    .checkout-container { padding: 20px; }
    .card { background: #fff; border-radius: 16px; padding: 25px; margin-bottom: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }

    .summary-card { background: #4b3621; color: white; }
    .summary-top { display: flex; justify-content: space-between; align-items: center; }
    .summary-title { font-weight: 500; font-size: 16px; opacity: 0.9; }
    .new-total { font-weight: 800; font-size: 22px; }

    .step-title { font-size: 24px; font-weight: 800; color: #111; margin-bottom: 8px; text-align: left; }
    .step-subtitle { color: #777; font-size: 14px; margin-bottom: 30px; text-align: left; }

    .address-form { text-align: left; }
    .v-form-group { margin-bottom: 22px; }
    .v-form-group label { display: block; font-size: 13px; color: #444; margin-bottom: 8px; font-weight: 700; }
    .v-form-group input, .v-form-group textarea { 
        width: 100%; 
        padding: 14px 16px; 
        border: 1.5px solid #eee; 
        border-radius: 12px; 
        outline: none; 
        background: #fafafa; 
        font-size: 15px; 
        box-sizing: border-box; 
        transition: all 0.2s;
    }
    .v-form-group input:focus, .v-form-group textarea:focus { border-color: #8b3d2b; background: white; box-shadow: 0 0 0 4px rgba(139, 61, 43, 0.05); }
    
    .mobile-input-wrapper { display: flex; align-items: center; background: #fafafa; border: 1.5px solid #eee; border-radius: 12px; overflow: hidden; }
    .mobile-input-wrapper .prefix { padding: 0 15px; font-weight: 700; color: #666; border-right: 1.5px solid #eee; }
    .mobile-input-wrapper input { border: none; background: transparent; }

    .form-row-flex { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    
    .error-msg { color: #ef4444; font-size: 11px; font-weight: 600; margin-top: 5px; margin-left: 2px; }

    .action-btn-primary { 
        width: 100%; 
        padding: 18px; 
        background: #8b3d2b; 
        color: white; 
        border: none; 
        border-radius: 14px; 
        font-size: 17px; 
        font-weight: 700; 
        cursor: pointer; 
        transition: all 0.3s; 
        margin-top: 10px;
        box-shadow: 0 10px 20px rgba(139, 61, 43, 0.2);
    }
    .action-btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 15px 25px rgba(139, 61, 43, 0.3); }
    .action-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }
  `]
})
export class CheckoutComponent implements OnInit {
    checkoutForm: FormGroup;
    cartItems: any[] = [];
    totalAmount: number = 0;
    razorpayKey: string = 'rzp_test_SQZgmM9yvg6TyJ';

    constructor(
        private fb: FormBuilder,
        private orderService: OrderService,
        private router: Router,
        private authService: AuthService,
        private notificationService: NotificationService
    ) {
        this.checkoutForm = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
            email: ['', [Validators.required, Validators.email]],
            address: ['', Validators.required],
            pincode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]]
        });
    }

    ngOnInit() {
        this.cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
        this.calculateTotals();

        if (this.cartItems.length === 0) {
            this.router.navigate(['/cart']);
        }

        // Pre-fill if possible
        const user = this.authService.getCurrentUser();
        if (user) {
            this.checkoutForm.patchValue({ 
                email: user.email || '',
                firstName: user.name?.split(' ')[0] || '',
                lastName: user.name?.split(' ').slice(1).join(' ') || ''
            });
        }
    }

    calculateTotals() {
        this.totalAmount = this.cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    }

    payWithRazorpay() {
        if (this.checkoutForm.invalid) return;

        const formValues = this.checkoutForm.value;

        const options = {
            key: this.razorpayKey,
            amount: this.totalAmount * 100, // Amount in paise
            currency: 'INR',
            name: 'QuickCrave',
            description: 'Order Payment',
            handler: (response: any) => {
                this.handlePaymentSuccess(response);
            },
            prefill: {
                name: `${formValues.firstName} ${formValues.lastName}`,
                email: formValues.email,
                contact: formValues.mobile
            },
            notes: {
                address: formValues.address
            },
            theme: {
                color: '#8b3d2b'
            }
        };

        const rzp = new Razorpay(options);
        rzp.open();
    }

    handlePaymentSuccess(response: any) {
        console.log('Payment Successful:', response);
        
        // Create order in backend after successful payment
        const orderData = {
            orderItems: this.cartItems.map(item => ({
                product: item.product._id,
                quantity: item.quantity,
                price: item.product.price
            })),
            shippingAddress: {
                firstName: this.checkoutForm.value.firstName,
                lastName: this.checkoutForm.value.lastName,
                addressLine1: this.checkoutForm.value.address,
                pincode: this.checkoutForm.value.pincode,
                mobile: this.checkoutForm.value.mobile,
                email: this.checkoutForm.value.email
            },
            paymentMethod: 'Razorpay',
            paymentId: response.razorpay_payment_id,
            totalAmount: this.totalAmount
        };

        this.orderService.createOrder(orderData).subscribe({
            next: (res) => {
                this.notificationService.show('Order Placed Successfully ✨ Payment ID: ' + response.razorpay_payment_id, 'success');
                localStorage.removeItem('cart');
                this.router.navigate(['/delivery']);
            },
            error: (err) => this.notificationService.show('Order creation failed but payment was successful. Please contact support. Error: ' + (err.error?.message || err.message), 'error')
        });
    }

    goBack() {
        this.router.navigate(['/cart']);
    }

    onKeyPress(event: KeyboardEvent) {
        const charCode = event.which ? event.which : event.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            event.preventDefault();
        }
    }
}
