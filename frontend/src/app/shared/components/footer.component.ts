import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer>
      <div class="container">
        <div class="footer-section">
          <h3>QuickCrave</h3>
          <p>Freshly baked with love, every single day. We bring the finest taste to your doorstep.</p>
        </div>
        <div class="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/products">Menu</a></li>
            <li><a routerLink="/about">About Us</a></li>
            <li><a routerLink="/contact">Contact Us</a></li>
          </ul>
        </div>
        <div class="footer-section">
          <h3>Contact</h3>
          <p><span class="icon">&#9993;</span> hello@quickcrave.com</p>
          <p><span class="icon">&#9742;</span> +91 98765 43210</p>
          <p><span class="icon">&#128205;</span> 123 , yogichowk , surat</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 QuickCrave. All rights reserved. Designed with <span style="color: red;">&hearts;</span></p>
      </div>
    </footer>
  `,
  styles: [`
    footer {
      background-color: var(--color-primary);
      color: #ecf0f1;
      padding: 60px 0 0;
      margin-top: auto;
      font-family: var(--font-body);
    }
    .container {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .footer-section {
      flex: 1;
      margin-bottom: 1px;
      min-width: 250px;
      padding-right: 20px;
    }
    .footer-section h3 {
      color: var(--color-secondary);
      font-family: var(--font-heading);
      margin-bottom: 20px;
      font-size: 1.5rem;
    }
    .footer-section p {
        opacity: 0.8;
        margin-bottom: 10px;
    }
    .footer-section ul {
      list-style: none;
      padding: 0;
    }
    .footer-section ul li {
      margin-bottom: 10px;
    }
    .footer-section a {
      color: #ecf0f1;
      text-decoration: none;
      opacity: 0.8;
      transition: all 0.3s;
    }
    .footer-section a:hover {
      color: var(--color-secondary);
      padding-left: 5px;
      opacity: 1;
    }
    .footer-bottom {
      text-align: center;
      margin-top: 20px;
      padding: 20px 0;
      border-top: 1px solid rgba(255,255,255,0.1);
      font-size: 0.9em;
      opacity: 0.7;
    }
    .icon {
        margin-right: 10px;
        color: var(--color-secondary);
    }
  `]
})
export class FooterComponent { }
