import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header.component';
import { FooterComponent } from './shared/components/footer.component';
import { NotificationComponent } from './shared/components/notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, NotificationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'frontend';
  hideFooter = false;
  hideHeader = false;
  private readonly footerlessRoutes = ['/login', '/register'];
  private readonly headerlessRoutes: string[] = ['/login', '/register'];

  constructor(private router: Router) {
    this.updateFooterVisibility(this.router.url);
    this.updateHeaderVisibility(this.router.url);
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.updateFooterVisibility(event.urlAfterRedirects);
        this.updateHeaderVisibility(event.urlAfterRedirects);
      }
    });
  }

  private updateFooterVisibility(url: string) {
    const cleanPath = url.split('?')[0].split('#')[0];
    this.hideFooter = this.footerlessRoutes.includes(cleanPath);
  }

  private updateHeaderVisibility(url: string) {
    const cleanPath = url.split('?')[0].split('#')[0];
    this.hideHeader = this.headerlessRoutes.includes(cleanPath);
  }
}
