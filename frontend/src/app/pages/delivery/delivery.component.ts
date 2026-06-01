import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import * as L from 'leaflet';
import { io, Socket } from 'socket.io-client';

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="delivery-page">
      <div class="container">
        <header class="delivery-header">
           <div class="header-icon">🚚</div>
           <h1>Track Your Deliveries</h1>
           <p>Real-time updates for your fresh  orders</p>
        </header>

        <div class="orders-list">
             <div *ngIf="loading" class="loading-spinner-box">
                <div class="spinner"></div>
                <p>Locating your packages...</p>
             </div>
             
             <div *ngIf="!loading && activeOrders.length === 0" class="empty-state">
                <div class="empty-icon-box">📦</div>
                <h3>No Active Deliveries</h3>
                <p>All your past orders can be found in your <a routerLink="/profile">Profile History</a>.</p>
                <a routerLink="/products" class="btn-primary-bakery">Order Something Fresh</a>
             </div>
             
             <div *ngFor="let order of activeOrders" class="order-card-premium tracking-card">
                <div class="order-top-bar">
                  <div class="id-date">
                    <span class="order-id-label">ORDER #{{order._id.substring(order._id.length - 8).toUpperCase()}}</span>
                    <span class="order-date-label">{{order.createdAt | date:'mediumDate'}} at {{order.createdAt | date:'shortTime'}}</span>
                  </div>
                  <div class="badge-row">
                    <span class="status-pill" [class]="order.status">{{order.status}}</span>
                  </div>
                </div>

                <!-- MAP TRACKING SECTION (Shown when shipped/on the way) -->
                <div class="tracking-map-wrapper" *ngIf="order.status === 'shipped'">
                  <div class="tracking-map-container">
                    <div class="map-overlay-info">
                      <div class="info-pill">
                        <span class="pulse-dot"></span>
                        Live Tracking Active
                      </div>
                    </div>
                    <div [id]="'map-' + order._id" class="delivery-map"></div>
                  </div>
                  
                  <!-- ARRIVAL STATUS BAR (Like the second image) -->
                  <div class="arrival-status-bar">
                    <div class="arrival-info">
                      <span class="arrival-label">Arriving in {{getRemainingTime(order._id)}} mins</span>
                      <span class="arrival-status-badge">ON TIME</span>
                    </div>
                  </div>
                </div>

                <!-- TRACKER VISUAL (Hidden if delivered or on map) -->
                <div class="tracking-visual-box" *ngIf="order.status !== 'delivered' && order.status !== 'shipped'">
                   <div class="tracker-steps">
                      <div class="step" [class.active]="order.status === 'pending' || order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered'">
                         <div class="step-dot"></div>
                         <span class="step-text">Pending</span>
                      </div>
                      <div class="step-line" [class.active]="order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered'"></div>
                      <div class="step" [class.active]="order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered'">
                         <div class="step-dot"></div>
                         <span class="step-text">Processing</span>
                      </div>
                      <div class="step-line" [class.active]="order.status === 'shipped' || order.status === 'delivered'"></div>
                      <div class="step" [class.active]="order.status === 'shipped' || order.status === 'delivered'">
                         <div class="step-dot"></div>
                         <span class="step-text">Shipped</span>
                      </div>
                      <div class="step-line" [class.active]="order.status === 'delivered'"></div>
                      <div class="step" [class.active]="order.status === 'delivered'">
                         <div class="step-dot"></div>
                         <span class="step-text">Delivered</span>
                      </div>
                   </div>
                </div>

                <div class="order-content-grid">
                  <div class="items-summary">
                    <div *ngFor="let item of order.orderItems" class="product-item-row">
                      <div class="prod-bullet"></div>
                      <span class="prod-qty">{{item.quantity}}x</span>
                      <span class="prod-name">{{item.product?.name || 'Bakery Selection'}}</span>
                      <span class="prod-price">{{item.price | currency}}</span>
                    </div>
                  </div>
                  
                  <!-- VERIFICATION CODE BOX -->
                  <div class="delivery-verify-box" *ngIf="order.status !== 'delivered'">
                     <p class="verify-label">Delivery Verification</p>
                     <div class="code-display">
                        <span class="code-digit" *ngFor="let d of (order.deliveryCode || '----').split('')">{{d}}</span>
                     </div>
                     <p class="verify-note">Show this code to the Delivery Partner upon arrival</p>
                  </div>

                  <div class="order-final-summary" *ngIf="order.status === 'delivered'">
                    <div class="delivered-badge">✅ Successfully Delivered</div>
                  </div>
                </div>
             </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .delivery-page { padding: 140px 0 80px; min-height: 100vh; background: #faf8f5; color: #2d1f16; }
    .container { max-width: 900px; margin: 0 auto; padding: 0 25px; }

    .delivery-header { text-align: center; margin-bottom: 50px; }
    .header-icon { font-size: 3rem; margin-bottom: 10px; }
    .delivery-header h1 { font-family: 'Playfair Display', serif; font-size: 2.5rem; margin: 0; color: #2d1f16; }
    .delivery-header p { color: #8a7a70; font-size: 1.1rem; margin-top: 8px; font-weight: 500; }

    .orders-list { display: flex; flex-direction: column; gap: 35px; }
    
    .order-card-premium { 
      background: white; border-radius: 24px; overflow: hidden;
      border: 1px solid rgba(0,0,0,0.04); box-shadow: 0 12px 40px rgba(45, 31, 22, 0.04);
    }

    /* Map Styles */
    .tracking-map-wrapper { 
      background: white; border-radius: 20px; overflow: hidden; margin: 0;
      border-bottom: 1px solid #f0ece6; position: relative;
    }
    .tracking-map-container { position: relative; width: 100%; height: 380px; }
    .delivery-map { width: 100%; height: 100%; z-index: 1; background: #f0f0f0; }
    
    .map-overlay-info { 
      position: absolute; top: 15px; left: 15px; z-index: 10; 
      pointer-events: none;
    }
    .info-pill { 
      background: rgba(255,255,255,0.9); backdrop-filter: blur(4px); padding: 8px 16px; border-radius: 99px; 
      font-weight: 800; font-size: 0.75rem; display: flex; align-items: center; gap: 8px; 
      box-shadow: 0 4px 15px rgba(0,0,0,0.1); color: #2d1f16; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .pulse-dot { width: 8px; height: 8px; background: #22c55e; border-radius: 50%; position: relative; }
    .pulse-dot::after {
      content: ''; position: absolute; width: 100%; height: 100%; top: 0; left: 0;
      background: #22c55e; border-radius: 50%; animation: pulse 1.5s infinite;
    }
    @keyframes pulse { 0% { scale: 1; opacity: 1; } 100% { scale: 3; opacity: 0; } }

    /* Arrival Status Bar (Like the image) */
    .arrival-status-bar { 
      padding: 15px 25px; background: white; border-top: 1px solid #f0f0f0;
      display: flex; align-items: center; justify-content: space-between;
    }
    .arrival-label { font-size: 1.1rem; font-weight: 700; color: #2d1f16; font-family: 'Outfit', sans-serif; }
    .arrival-status-badge { 
      background: #f0fdf4; color: #16a34a; padding: 4px 12px; border-radius: 6px;
      font-size: 0.7rem; font-weight: 900; letter-spacing: 0.5px;
    }

    /* Custom Marker Styles */
    .scooter-marker-icon {
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
      transition: transform 0.2s;
    }
    .scooter-marker-icon:hover {
      transform: scale(1.1);
    }

    .home-marker-container .pin-icon, .bakery-marker-container .pin-icon {
      font-size: 30px;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
    }

    .order-top-bar { 
      background: #fdfbf8; padding: 22px 30px; display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1px solid #f0ece6;
    }
    .id-date { display: flex; flex-direction: column; gap: 4px; }
    .order-id-label { font-size: 0.8rem; font-weight: 900; color: #b19155; letter-spacing: 0.5px; }
    .order-date-label { font-size: 0.85rem; color: #8a7a70; font-weight: 600; }

    .status-pill { 
      padding: 6px 16px; border-radius: 99px; font-weight: 800; font-size: 0.7rem; text-transform: uppercase; 
      letter-spacing: 0.5px; background: #f3f4f6; color: #374151;
    }
    .status-pill.pending { background: #fff7ed; color: #ea580c; border: 1px solid #fed7aa; }
    .status-pill.processing { background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe; }
    .status-pill.shipped { background: #fdf4ff; color: #c026d3; border: 1px solid #f5d0fe; }
    .status-pill.delivered { background: #f0fdf4; color: #16a34a; border: 1px solid #dcfce7; }

    /* Tracker Steps */
    .tracking-visual-box { padding: 35px 40px 10px; }
    .tracker-steps { display: flex; align-items: center; justify-content: space-between; position: relative; }
    .step { display: flex; flex-direction: column; align-items: center; gap: 10px; z-index: 2; position: relative; }
    .step-dot { width: 14px; height: 14px; background: #e5e7eb; border-radius: 50%; transition: all 0.4s; border: 3px solid white; box-shadow: 0 0 0 2px #e5e7eb; }
    .step-text { font-size: 0.7rem; font-weight: 800; color: #9ca3af; text-transform: uppercase; }
    .step-line { flex: 1; height: 3px; background: #e5e7eb; margin: 0 -5px 20px; z-index: 1; }
    
    .step.active .step-dot { background: #b19155; box-shadow: 0 0 0 2px #b19155; scale: 1.2; }
    .step.active .step-text { color: #b19155; }
    .step-line.active { background: #b19155; }

    .order-content-grid { padding: 30px; display: grid; grid-template-columns: 1fr 280px; gap: 40px; }
    .product-item-row { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 1rem; }
    .prod-bullet { width: 6px; height: 6px; border-radius: 50%; background: #b19155; opacity: 0.4; }
    .prod-qty { font-weight: 800; color: #b19155; min-width: 25px; }
    .prod-name { flex: 1; font-weight: 600; color: #4a3427; font-size: 0.95rem; }
    .prod-price { color: #8a7a70; font-size: 0.9rem; font-weight: 600; }

    /* Delivery Verify Box */
    .delivery-verify-box { 
       background: #faf8f5; padding: 25px; border-radius: 20px; text-align: center;
       border: 1.5px dashed #e5e2de;
    }
    .verify-label { font-size: 0.65rem; font-weight: 900; text-transform: uppercase; color: #8a7a70; margin-bottom: 18px; letter-spacing: 1.2px; }
    .code-display { display: flex; justify-content: center; gap: 10px; margin-bottom: 18px; }
    .code-digit { 
       width: 44px; height: 55px; background: white; border: 1px solid #f0f0f0; 
       display: flex; align-items: center; justify-content: center;
       font-size: 1.8rem; font-weight: 900; color: #2d1f16; border-radius: 10px;
       box-shadow: 0 4px 12px rgba(0,0,0,0.03);
    }
    .verify-note { font-size: 0.8rem; color: #8a7a70; font-weight: 600; line-height: 1.5; max-width: 220px; margin: 0 auto; }

    .delivered-badge { background: #f0fdf4; color: #16a34a; padding: 12px 24px; border-radius: 99px; font-weight: 800; font-size: 0.85rem; text-align: center; }

    /* Loading/Empty States */
    .loading-spinner-box { text-align: center; padding: 80px 0; color: #8a7a70; }
    .spinner { 
      width: 45px; height: 45px; border: 3.5px solid rgba(177,145,85,0.1); border-top-color: #b19155; 
      border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .empty-state { text-align: center; padding: 100px 30px; background: white; border-radius: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.02); }
    .empty-icon-box { font-size: 4rem; margin-bottom: 20px; opacity: 0.2; }
    .empty-state h3 { font-size: 1.8rem; margin-bottom: 10px; }
    .empty-state p { color: #8a7a70; font-size: 1.1rem; margin-bottom: 30px; }
    .empty-state a { color: #b19155; text-decoration: none; font-weight: 700; border-bottom: 1.5px solid #b19155; }
    
    .btn-primary-bakery { 
      display: inline-block; background: #2d1f16; color: white; border: none;
      padding: 18px 40px; border-radius: 15px; text-decoration: none; font-weight: 800;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .btn-primary-bakery:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.12); }

    @media (max-width: 768px) {
      .order-content-grid { grid-template-columns: 1fr; gap: 30px; }
      .tracking-visual-box { padding: 30px 20px 10px; }
    }
  `]
})
export class DeliveryComponent implements OnInit, AfterViewInit, OnDestroy {
  activeOrders: any[] = [];
  loading = true;
  private socket: Socket | null = null;
  private maps: Map<string, L.Map> = new Map();
  private markers: Map<string, L.Marker> = new Map();
  private userMarkers: Map<string, L.Marker> = new Map();
  private progress: Map<string, number> = new Map(); // Store progress (0-100)
  private userLocations: Map<string, [number, number]> = new Map();
  private routeCoords: Map<string, [number, number][]> = new Map();
  private traveledPolylines: Map<string, L.Polyline> = new Map();
  private remainingPolylines: Map<string, L.Polyline> = new Map();

  // Fixed coordinates for simulation
  private bakeryLocation: [number, number] = [21.2189, 72.8634]; // Yogichowk, Surat

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private http: HttpClient
  ) { }

  ngOnInit() {
    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.activeOrders = data
          .filter((order: any) => order.status !== 'delivered')
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        this.loading = false;
        
        // Setup socket after orders are loaded
        this.setupSocket();

        // Initialize maps after a delay to ensure DOM is ready
        setTimeout(() => {
          this.initMaps();
        }, 1500);
      },
      error: (err) => {
        console.error('Error loading deliveries', err);
        this.loading = false;
      }
    });
  }

  ngAfterViewInit() {
    // Already handled in ngOnInit with delay
  }

  ngOnDestroy() {
    if (this.socket) {
      this.socket.disconnect();
    }
    this.maps.forEach(map => map.remove());
    this.traveledPolylines.clear();
    this.remainingPolylines.clear();
    this.routeCoords.clear();
  }

  private setupSocket() {
    if (this.socket) return; // Prevent multiple connections

    this.socket = io('http://localhost:8000');

    this.socket.on('connect', () => {
      console.log('Socket connected. Joining rooms for active orders.');
      // Join rooms for ALL active orders to receive status updates
      this.activeOrders.forEach(order => {
        this.socket?.emit('join-order', order._id);
      });
    });

    // Listener for when an order becomes 'shipped'
    this.socket.on('status-shipped', (shippedOrder: any) => {
      console.log('Received status-shipped event for order:', shippedOrder._id);
      const order = this.activeOrders.find(o => o._id === shippedOrder._id);
      if (order && order.status !== 'shipped') {
        order.status = 'shipped';
        // Use a timeout to ensure the *ngIf has rendered the map container
        setTimeout(() => {
          this.initMaps();
        }, 100);
      }
    });

    // Updated listener for location updates
    this.socket.on('location-updated', (data: any) => {
      const { orderId, lat, lng } = data;
      const targetOrderId = orderId || this.activeOrders.find(o => o.status === 'shipped')?._id;
      
      if (targetOrderId) {
        this.updateMarker(targetOrderId, [lat, lng]);
      }
    });

    // Listener for when an order is delivered
    this.socket.on('status-delivered', (deliveredOrder: any) => {
      console.log('Received status-delivered event for order:', deliveredOrder._id);
      const index = this.activeOrders.findIndex(o => o._id === deliveredOrder._id);
      if (index !== -1) {
        this.activeOrders[index].status = 'delivered';
        // Cleanup map after some delay
        setTimeout(() => {
          const map = this.maps.get(deliveredOrder._id);
          if (map) {
            map.remove();
            this.maps.delete(deliveredOrder._id);
            this.markers.delete(deliveredOrder._id);
          }
          // Remove from active list to show empty state if no more active orders
          this.activeOrders = this.activeOrders.filter(o => o.status !== 'delivered');
        }, 3000);
      }
    });

    this.socket.on('disconnect', () => {
        console.log('Socket disconnected.');
    });
  }

  getRemainingTime(orderId: string): number {
    const p = this.progress.get(orderId) || 0;
    // Base 10 mins, reduces as progress increases
    return Math.max(1, Math.round(10 * (1 - p / 100)));
  }

  private initMaps() {
    console.log('Running initMaps...');
    this.activeOrders.forEach(order => {
      if (order.status === 'shipped' && !this.maps.has(order._id)) {
        const mapId = `map-${order._id}`;
        const mapElement = document.getElementById(mapId);
        
        if (mapElement) {
          console.log(`Initializing map for order: ${order._id}`);
          
          // Use geocoded address if available, otherwise use a default or geocode now
          this.getCoordinates(order).then(location => {
            this.userLocations.set(order._id, location);
            this.setupMap(order._id, mapId, location);
          });
        }
      }
    });
  }

  private async getCoordinates(order: any): Promise<[number, number]> {
    const addr = order.shippingAddress;
    const addressStr = `${addr.addressLine1}, ${addr.city}, ${addr.state}, ${addr.pincode}`;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(addressStr)}&format=json&limit=1`;

    try {
      const res: any = await this.http.get(url).toPromise();
      if (res && res.length > 0) {
        return [parseFloat(res[0].lat), parseFloat(res[0].lon)];
      }
    } catch (err) {
      console.error('Geocoding error:', err);
    }
    // Fallback if geocoding fails
    return [21.1702, 72.8311]; // Default to Surat Station if fail
  }

  private setupMap(orderId: string, mapId: string, userLoc: [number, number]) {
    try {
      const mapElement = document.getElementById(mapId);
      if (!mapElement) return;

      mapElement.style.height = '380px';
      
      const map = L.map(mapId, {
        zoomControl: false,
        attributionControl: false,
        center: this.bakeryLocation,
        zoom: 15
      });
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

      // Custom Scooter Icon using Image as requested
      const deliveryBoyIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/171/171240.png', // Delivery Scooter icon
        iconSize: [45, 45],
        iconAnchor: [22, 22],
        className: 'scooter-marker-icon'
      });

      const homeIcon = L.divIcon({
        html: `<div class="custom-marker home-pin"><div class="pin-icon">🏠</div></div>`,
        className: 'home-marker-container',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });

      const bakeryIcon = L.divIcon({
        html: `<div class="custom-marker bakery-pin"><div class="pin-icon">🏪</div></div>`,
        className: 'bakery-marker-container',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });

      L.marker(this.bakeryLocation, { icon: bakeryIcon }).addTo(map);
      L.marker(userLoc, { icon: homeIcon }).addTo(map);

      const scooterMarker = L.marker(this.bakeryLocation, { icon: deliveryBoyIcon }).addTo(map);
      this.markers.set(orderId, scooterMarker);

      // Fetch and draw actual road route
      this.drawRoadRoute(orderId, map, this.bakeryLocation, userLoc);

      this.maps.set(orderId, map);
      
      setTimeout(() => {
        map.invalidateSize();
      }, 500);
    } catch (e) {
      console.error('Error setting up Leaflet map:', e);
    }
  }

  private drawRoadRoute(orderId: string, map: L.Map, start: [number, number], end: [number, number]) {
    // OSRM expects [lng, lat]
    const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.routes && data.routes.length > 0) {
          const coordinates = data.routes[0].geometry.coordinates.map((c: any) => [c[1], c[0]]);
          this.routeCoords.set(orderId, coordinates);

          // Initial polyline (all remaining)
          const remaining = L.polyline(coordinates, { 
            color: '#b19155', 
            weight: 6, 
            opacity: 0.8,
            lineJoin: 'round'
          }).addTo(map);
          this.remainingPolylines.set(orderId, remaining);

          // Empty traveled polyline
          const traveled = L.polyline([], { 
            color: '#e5e2de', 
            weight: 6, 
            opacity: 0.6,
            lineJoin: 'round'
          }).addTo(map);
          this.traveledPolylines.set(orderId, traveled);
        } else {
          // Fallback to straight line
          L.polyline([start, end], { color: '#b19155', weight: 4, dashArray: '10, 10', opacity: 0.6 }).addTo(map);
        }
      })
      .catch(err => {
        console.error('Error fetching route:', err);
        L.polyline([start, end], { color: '#b19155', weight: 4, dashArray: '10, 10', opacity: 0.6 }).addTo(map);
      });
  }

  private updateMarker(orderId: string, location: [number, number]) {
    const marker = this.markers.get(orderId);
    const map = this.maps.get(orderId);
    const coords = this.routeCoords.get(orderId);
    
    if (marker && map && coords) {
      // Find closest point on route to "snap" the marker
      const snappedPoint = this.findClosestPoint(location, coords);
      
      // Update polylines (traveled vs remaining)
      this.updateRouteUI(orderId, snappedPoint, coords);

      // Smooth movement to snapped point
      this.animateMarker(marker, snappedPoint);
      
      // Auto-zoom and pan
      map.panTo(snappedPoint, { animate: true, duration: 1.0 });
      if (map.getZoom() < 15) {
        map.setZoom(15);
      }

      // Calculate progress based on route index instead of straight distance
      this.calculateRouteProgress(orderId, snappedPoint, coords);
    } else if (marker && map) {
      // Fallback if no route coords
      this.animateMarker(marker, location);
      map.panTo(location, { animate: true, duration: 1.0 });
    }
  }

  private findClosestPoint(pos: [number, number], coords: [number, number][]): [number, number] {
    let minDest = Infinity;
    let closest: [number, number] = coords[0];
    
    coords.forEach(c => {
      const dist = L.latLng(pos).distanceTo(L.latLng(c));
      if (dist < minDest) {
        minDest = dist;
        closest = c;
      }
    });
    return closest;
  }

  private updateRouteUI(orderId: string, current: [number, number], coords: [number, number][]) {
    const traveledPoly = this.traveledPolylines.get(orderId);
    const remainingPoly = this.remainingPolylines.get(orderId);
    
    if (!traveledPoly || !remainingPoly) return;

    // Find index of current snapped point in coords
    const index = coords.findIndex(c => c[0] === current[0] && c[1] === current[1]);
    if (index === -1) return;

    const traveled = coords.slice(0, index + 1);
    const remaining = coords.slice(index);

    traveledPoly.setLatLngs(traveled);
    remainingPoly.setLatLngs(remaining);
  }

  private calculateRouteProgress(orderId: string, current: [number, number], coords: [number, number][]) {
    const index = coords.findIndex(c => c[0] === current[0] && c[1] === current[1]);
    if (index === -1) return;
    
    const p = Math.round((index / (coords.length - 1)) * 100);
    this.progress.set(orderId, p);
  }

  private animateMarker(marker: L.Marker, dest: [number, number]) {
    const startPos = marker.getLatLng();
    const startTime = performance.now();
    const duration = 1000; // 1 second for smooth movement

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const lat = startPos.lat + (dest[0] - startPos.lat) * progress;
      const lng = startPos.lng + (dest[1] - startPos.lng) * progress;

      marker.setLatLng([lat, lng]);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }
}
