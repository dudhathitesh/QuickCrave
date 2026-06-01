import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="about-page">
      <!-- Who We Are Section -->
      <section class="who-we-are">
        <div class="container">
          <div class="content-grid">
            <div class="image-wrapper">
              <img src="assets/about.png" alt="QuickCrave" class="main-img">
              <div class="experience-badge">
                <span class="number">30+</span>
                <span class="text">Years of Excellence</span>
              </div>
            </div>
            <div class="text-content">
              <span class="subtitle">WHO WE ARE</span>
              <h2 class="title">Crafting Memories, One Bite at a Time</h2>
              <p class="description">
                QuickCrave began with a simple dream: to create exceptional baked goods that bring joy to every occasion. What started as a modest home kitchen has blossomed into a beloved local institution, serving thousands of happy customers.
              </p>
              <p class="description">
                We believe that every cake, pastry, and loaf of bread tells a story. Our master bakers pour their hearts into every creation, using time-honored techniques passed down through generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="stats-section">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-item">
              <span class="number">50K+</span>
              <span class="label">Happy Customers</span>
            </div>
            <div class="stat-item">
              <span class="number">200+</span>
              <span class="label">Unique Products</span>
            </div>
            <div class="stat-item">
              <span class="number">15</span>
              <span class="label">Master Bakers</span>
            </div>
            <div class="stat-item">
              <span class="number">4.9</span>
              <span class="label">Customer Rating</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Values Section -->
      <section class="values-section">
        <div class="container">
          <div class="section-header">
            <span class="subtitle">OUR VALUES</span>
            <h2 class="title">What Makes Us Special</h2>
          </div>
          <div class="values-grid">
            <div class="value-card">
              <div class="icon-wrapper">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
              </div>
              <h3>Premium Quality</h3>
              <p>We source only the finest organic flour, farm-fresh eggs, and natural ingredients for all our products.</p>
            </div>
            <div class="value-card highlight">
              <div class="icon-wrapper">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </div>
              <h3>Made with Love</h3>
              <p>Every item is handcrafted with passion and attention to detail, because we truly care about your experience.</p>
            </div>
            <div class="value-card">
              <div class="icon-wrapper">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <h3>Fresh Daily</h3>
              <p>Our ovens start firing at 4 AM every morning to ensure you receive the freshest products possible.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Team Section -->
      <section class="team-section">
        <div class="container">
          <div class="section-header">
            <span class="subtitle">OUR TEAM</span>
            <h2 class="title">Meet the Artisans</h2>
          </div>
          <div class="team-grid">
            <div class="team-card">
              <div class="image-wrapper">
                <img src="assets/chef 1.jpg" alt="Antonio Rossi">
              </div>
              <div class="info">
                <h3>Antonio Rossi</h3>
                <span class="role">Master Baker</span>
                <p>30 years of experience in artisan bread making</p>
              </div>
            </div>
            <div class="team-card">
              <div class="image-wrapper">
                <img src="assets/chef 2.jpg" alt="Sophia Martinez">
              </div>
              <div class="info">
                <h3>Sophia Martinez</h3>
                <span class="role">Pastry Chef</span>
                <p>Specialist in French pastries and custom cakes</p>
              </div>
            </div>
            <div class="team-card">
              <div class="image-wrapper">
                <img src="assets/chef 3.jpg" alt="Emma Thompson">
              </div>
              <div class="info">
                <h3>Emma Thompson</h3>
                <span class="role">Cake Designer</span>
                <p>Creates stunning custom cakes for all occasions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Experience Section -->
      <section class="experience-section">
        <div class="container">
          <h2 class="title">Experience the Bliss</h2>
          <p class="description">Visit us today and discover why we've been the community's favorite restaurant  for over three decades.</p>
          <div class="actions">
            <a routerLink="/products" class="btn btn-gold">Explore Menu</a>
            <a routerLink="/contact" class="btn btn-outline">Contact Us</a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary, #D4AF37);
      --dark: var(--color-primary, #5D4037);
      --cream: var(--color-bg-light, #FDF5E6);
      --text-muted: #6d5a4f;
      display: block;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    section {
      padding: 70px 0;
    }

    .subtitle {
      color: var(--gold);
      font-weight: 700;
      letter-spacing: 2px;
      font-size: 0.9rem;
      text-transform: uppercase;
      display: block;
      margin-bottom: 15px;
    }

    .title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--dark);
      margin-bottom: 25px;
      line-height: 1.2;
    }

    /* Who We Are */
    .who-we-are {
      background: white;
    }
    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: center;
    }
    .image-wrapper {
      position: relative;
    }
    .main-img {
      width: 100%;
      border-radius: 30px;
      display: block;
    }
    .experience-badge {
      position: absolute;
      bottom: -30px;
      right: 30px;
      background: var(--gold);
      color: white;
      padding: 30px;
      border-radius: 20px;
      text-align: center;
      min-width: 160px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    .experience-badge .number {
      font-family: 'Playfair Display', serif;
      font-size: 2.5rem;
      font-weight: 900;
      display: block;
      line-height: 1;
    }
    .experience-badge .text {
      font-size: 0.8rem;
      font-weight: 600;
      opacity: 0.9;
    }
    .description {
      color: var(--text-muted);
      font-size: 1.1rem;
      line-height: 1.8;
      margin-bottom: 25px;
    }
    .signature {
      margin-top: 40px;
      border-top: 1px solid #eee;
      padding-top: 30px;
    }
    .signature .name {
      font-family: 'Playfair Display', serif;
      font-size: 1.8rem;
      font-style: italic;
      color: var(--dark);
      display: block;
    }
    .signature .role {
      color: var(--gold);
      font-weight: 700;
      font-size: 0.9rem;
      text-transform: uppercase;
    }

    /* Stats */
    .stats-section {
      background: var(--gold);
      color: white;
      padding: 40px 0;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      text-align: center;
      gap: 30px;
    }
    .stat-item .number {
      font-family: 'Playfair Display', serif;
      font-size: 2.2rem;
      font-weight: 900;
      display: block;
      margin-bottom: 5px;
    }
    .stat-item .label {
      font-weight: 600;
      opacity: 0.9;
      text-transform: uppercase;
      font-size: 0.8rem;
      letter-spacing: 1px;
    }

    /* Values */
    .values-section {
      background: var(--cream);
      text-align: center;
    }
    .values-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 30px;
      margin-top: 60px;
    }
    .value-card {
      background: white;
      padding: 50px 30px;
      border-radius: 24px;
      transition: all 0.3s;
      border: 1px solid rgba(0,0,0,0.03);
    }
    .value-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(0,0,0,0.05);
    }
    .value-card.highlight {
      background: var(--dark);
      color: white;
    }
    .value-card.highlight h3 {
      color: white;
    }
    .value-card.highlight p {
      opacity: 0.7;
    }
    .icon-wrapper {
      width: 70px;
      height: 70px;
      background: var(--cream);
      color: var(--gold);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      margin: 0 auto 30px;
    }
    .value-card.highlight .icon-wrapper {
      background: rgba(255,255,255,0.1);
      color: var(--gold);
    }
    .value-card h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1.8rem;
      margin-bottom: 20px;
      color: var(--dark);
    }
    .value-card p {
      color: var(--text-muted);
      line-height: 1.6;
    }

    /* Team */
    .team-section {
      background: white;
      text-align: center;
    }
    .team-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 30px;
      margin-top: 60px;
    }
    .team-card {
      background: white;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      transition: all 0.3s;
    }
    .team-card:hover {
      transform: translateY(-10px);
    }
    .team-card .image-wrapper {
      height: 400px;
      overflow: hidden;
    }
    .team-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s;
    }
    .team-card:hover img {
      transform: scale(1.05);
    }
    .team-card .info {
      padding: 30px;
    }
    .team-card h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1.6rem;
      margin-bottom: 5px;
      color: var(--dark);
    }
    .team-card .role {
      color: var(--gold);
      font-weight: 700;
      font-size: 0.9rem;
      text-transform: uppercase;
      display: block;
      margin-bottom: 15px;
    }
    .team-card p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    /* Experience */
    .experience-section {
      background: white;
      color: var(--dark);
      text-align: center;
      padding: 80px 0;
      border-top: 1px solid #eee;
    }
    .experience-section .title {
      color: var(--dark);
      margin-bottom: 20px;
    }
    .experience-section .description {
      color: var(--text-muted);
      max-width: 600px;
      margin: 0 auto 40px;
    }
    .actions {
      display: flex;
      gap: 20px;
      justify-content: center;
    }
    .btn {
      padding: 18px 40px;
      border-radius: 12px;
      font-weight: 700;
      transition: all 0.3s;
    }
    .btn-gold {
      background: var(--gold);
      color: white;
    }
    .btn-gold:hover {
      background: #c5a66a;
      transform: translateY(-5px);
    }
    .btn-outline {
      border: 1px solid var(--gold);
      color: var(--gold);
    }
    .btn-outline:hover {
      background: var(--gold);
      color: white;
    }

    @media (max-width: 992px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .values-grid, .team-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AboutComponent {}
