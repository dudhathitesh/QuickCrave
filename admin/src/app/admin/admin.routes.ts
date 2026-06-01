import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin-dashboard.component';
import { AddProductComponent } from './manage-products/add-product.component';
import { ManageProductsComponent } from './manage-products/manage-products.component';
import { ManageUsersComponent } from './manage-users/manage-users.component';
import { ManageAgentsComponent } from './manage-agents/manage-agents.component';
import { ManageCategoriesComponent } from './manage-categories/manage-categories.component';
import { ManagePaymentsComponent } from './manage-payments/manage-payments.component';
import { ManageOrdersComponent } from './manage-orders/manage-orders.component';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        component: AdminLayoutComponent,
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: AdminDashboardComponent },
            { path: 'products/add', component: AddProductComponent },
            { path: 'products/edit/:id', component: AddProductComponent },
            { path: 'products/manage', component: ManageProductsComponent },
            { path: 'categories', component: ManageCategoriesComponent },
            { path: 'users', component: ManageUsersComponent },
            { path: 'agents', component: ManageAgentsComponent },
            { path: 'orders', component: ManageOrdersComponent },
            { path: 'payments', component: ManagePaymentsComponent }
        ]
    }
];
