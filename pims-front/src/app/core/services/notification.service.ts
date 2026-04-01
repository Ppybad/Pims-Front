import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  static instance?: NotificationService;

  constructor(private messageService: MessageService) {
    NotificationService.instance = this;
  }

  private addWithStack(message: any) {
    this.messageService.add({ ...message });
  }

  success(title: string, text?: string) {
    this.addWithStack({
      severity: 'success',
      summary: title || 'Éxito',
      detail: text || '',
      key: 'global',
      life: 6000
    });
    return Promise.resolve(true);
  }

  error(title: string, text?: string) {
    this.addWithStack({
      severity: 'error',
      summary: title || 'Error',
      detail: text || '',
      key: 'global',
      life: 6000
    });
    return Promise.resolve(false);
  }

  info(title: string, text?: string) {
    this.addWithStack({
      severity: 'info',
      summary: title || 'Información',
      detail: text || '',
      key: 'global',
      life: 6000
    });
    return Promise.resolve(true);
  }

  toastSuccess(text: string, title: string = '') {
    this.addWithStack({
      severity: 'success',
      summary: title || 'Éxito',
      detail: text,
      key: 'global',
      life: 6000
    });
  }

  toastError(text: string, title: string = '') {
    this.addWithStack({
      severity: 'error',
      summary: title || 'Error',
      detail: text,
      key: 'global',
      life: 6000
    });
  }

  toast(severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string, life: number = 6000, key: string = 'global') {
    this.addWithStack({ severity, summary, detail, life, key });
  }

  static clearAll() {
    if (NotificationService.instance) {
      NotificationService.instance.messageService.clear();
    }
  }

  static toastSuccess(text: string, title: string = '') {
    if (NotificationService.instance) {
      NotificationService.instance.toastSuccess(text, title);
    } else {
      alert(`${title ? title + '\n\n' : ''}${text}`);
    }
  }

  static toastError(text: string, title: string = '') {
    if (NotificationService.instance) {
      NotificationService.instance.toastError(text, title);
    } else {
      alert(`${title ? title + '\n\n' : ''}${text}`);
    }
  }

  async confirm(title: string, text?: string, confirmButtonText: string = 'Aceptar', cancelButtonText: string = 'Cancelar'): Promise<boolean> {
    const message = text ? `${title}\n\n${text}` : title;
    const ok = window.confirm(message);
    return Promise.resolve(ok);
  }
}
