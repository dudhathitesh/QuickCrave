import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface Notification {
    message: string;
    type: 'success' | 'error' | 'confirm';
    id: number;
    resolve?: (value: boolean) => void;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private notificationsSource = new Subject<Notification>();
    notifications$ = this.notificationsSource.asObservable();
    private nextId = 0;

    show(message: string, type: 'success' | 'error' = 'success') {
        this.notificationsSource.next({ message, type, id: this.nextId++ });
    }

    confirm(message: string): Promise<boolean> {
        return new Promise((resolve) => {
            this.notificationsSource.next({
                message,
                type: 'confirm',
                id: this.nextId++,
                resolve
            });
        });
    }
}
