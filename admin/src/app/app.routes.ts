import { Routes } from '@angular/router';
import { ADMIN_ROUTES } from './admin/admin.routes';
import { LoginComponent } from './pages/login/login.component';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        canActivate: [adminGuard],
        children: ADMIN_ROUTES
    },
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' }
];
