import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="contact-section">
      <div class="contact-container">
        <!-- Main Form & Image Box -->
        <div class="contact-main-card">
          <div class="form-wrapper">
            <h1 class="contact-title">Contact Us</h1>
            
            <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="contact-form">
              <div class="v-form-group">
                <input type="text" formControlName="name" placeholder="Enter your Name" class="line-input">
                <div class="error-msg" *ngIf="contactForm.get('name')?.touched && contactForm.get('name')?.invalid">
                  Name is required
                </div>
              </div>

              <div class="v-form-group">
                <input type="email" formControlName="email" placeholder="Enter a valid email address" class="line-input">
                <div class="error-msg" *ngIf="contactForm.get('email')?.touched && contactForm.get('email')?.invalid">
                  Valid email is required
                </div>
              </div>

              <div class="v-form-group">
                <textarea formControlName="message" placeholder="Enter your message" rows="4" class="line-input"></textarea>
                <div class="error-msg" *ngIf="contactForm.get('message')?.touched && contactForm.get('message')?.invalid">
                  Message is required
                </div>
              </div>

              <button type="submit" class="btn-submit" [disabled]="contactForm.invalid || loading">
                {{ loading ? 'SENDING...' : 'SUBMIT' }}
              </button>
            </form>
          </div>

          <div class="image-wrapper">
             <img src="assets/contact.jpg" alt="QuickCrave Interior">
             <div class="diagonal-pattern"></div>
          </div>
        </div>

        <!-- Info Bar -->
        <div class="info-bar">
          <div class="info-item">
            <div class="info-icon">📞</div>
            <div class="info-content">
              <h3>CALL US</h3>
              <p>+91 98765 43210</p>
              <p>+91 98765 43211</p>
            </div>
          </div>

          <div class="info-item">
            <div class="info-icon">📍</div>
            <div class="info-content">
              <h3>LOCATION</h3>
              <p>Yogichowk , Surat </p>
              <p>Gujarat, India 360001</p>
            </div>
          </div>

          <div class="info-item">
            <div class="info-icon">🕒</div>
            <div class="info-content">
              <h3>HOURS</h3>
              <p>Mon - Fri .... 10 am - 9 pm</p>
              <p>Sat - Sun .... 9 am - 10 pm</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; background: #f4f4f4; min-height: 100vh; font-family: 'Outfit', sans-serif; padding: 60px 0; }
    .contact-section { max-width: 1000px; margin: 0 auto; padding: 0 20px; }
    .contact-container { display: flex; flex-direction: column; gap: 0; }

    /* Main Card */
    .contact-main-card { 
      background: white; 
      display: grid; 
      grid-template-columns: 1.2fr 1fr; 
      box-shadow: 0 30px 60px rgba(0,0,0,0.1);
      position: relative;
      z-index: 2;
    }

    .form-wrapper { padding: 60px; text-align: center; }
    .contact-title { font-family: 'Playfair Display', serif; font-size: 3rem; color: #333; margin-bottom: 50px; font-weight: 500; }

    .contact-form { display: flex; flex-direction: column; gap: 35px; }
    .v-form-group { position: relative; text-align: left; }
    .line-input { 
      width: 100%; 
      border: none; 
      border-bottom: 2px solid #333; 
      padding: 12px 0; 
      font-size: 16px; 
      outline: none; 
      background: transparent; 
      transition: border-color 0.3s;
    }
    .line-input:focus { border-color: #b19155; }
    textarea.line-input { resize: none; }

    .btn-submit { 
      background: #b19155; 
      color: white; 
      border: none; 
      padding: 15px; 
      border-radius: 30px; 
      font-weight: 700; 
      font-size: 14px; 
      letter-spacing: 2px; 
      cursor: pointer; 
      margin-top: 10px;
      transition: all 0.3s;
    }
    .btn-submit:hover:not(:disabled) { background: #967a44; transform: translateY(-2px); box-shadow: 0 10px 20px rgba(177, 145, 85, 0.2); }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

    .error-msg { color: #ef4444; font-size: 11px; margin-top: 5px; font-weight: 600; position: absolute; }

    /* Image Section */
    .image-wrapper { position: relative; overflow: hidden; }
    .image-wrapper img { width: 100%; height: 100%; object-fit: cover; }
    .diagonal-pattern { 
      position: absolute; 
      bottom: 0; 
      left: 0; 
      width: 100%; 
      height: 40px; 
      background-image: repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.2) 5px, rgba(255,255,255,0.2) 10px); 
    }

    /* Info Bar */
    .info-bar { 
      background: #b19155; 
      color: white; 
      display: grid; 
      grid-template-columns: 1fr 1.2fr 1fr; 
      padding: 40px;
      position: relative;
      top: -30px;
      left: 80px;
      width: calc(100% - 80px);
      box-shadow: 0 20px 40px rgba(177, 145, 85, 0.3);
      z-index: 3;
    }

    .info-item { display: flex; gap: 20px; align-items: flex-start; }
    .info-icon { font-size: 24px; opacity: 0.8; }
    .info-content h3 { font-size: 14px; letter-spacing: 2px; font-weight: 700; margin-bottom: 15px; opacity: 0.9; }
    .info-content p { font-size: 14px; margin-bottom: 5px; opacity: 0.8; font-weight: 400; line-height: 1.4; }

    @media (max-width: 900px) {
      .contact-main-card { grid-template-columns: 1fr; }
      .image-wrapper { height: 300px; order: -1; }
      .info-bar { grid-template-columns: 1fr; gap: 30px; top: 0; left: 0; width: 100%; margin-top: 30px; }
      .form-wrapper { padding: 40px 20px; }
    }
  `]
})
export class ContactComponent {
  contactForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService,
    private notificationService: NotificationService
  ) {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      message: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.contactForm.valid) {
      this.loading = true;
      this.contactService.sendMessage(this.contactForm.value).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.contactForm.reset();
          this.loading = false;
        },
        error: (err) => {
          this.notificationService.show(err.error?.message || 'Failed to send message', 'error');
          this.loading = false;
        }
      });
    }
  }
}
