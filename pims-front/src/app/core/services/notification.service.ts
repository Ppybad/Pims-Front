import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  static instance?: NotificationService;
  constructor(private messageService: MessageService) {
    NotificationService.instance = this;
  }

  success(title: string, text?: string) {
    return Swal.fire({ icon: 'success', title, text });
  }

  error(title: string, text?: string) {
    return Swal.fire({ icon: 'error', title, text });
  }

  toastSuccess(text: string, title: string = '') {
    this.messageService.add({
      severity: 'success',
      summary: title || 'Éxito',
      detail: text,
      key: 'global',
      life: 3000
    });
  }

  toastError(text: string, title: string = '') {
    this.messageService.add({
      severity: 'error',
      summary: title || 'Error',
      detail: text,
      key: 'global',
      life: 4000
    });
  }

  toast(severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string, life: number = 3000, key: string = 'global') {
    this.messageService.add({ severity, summary, detail, life, key });
  }

  static toastSuccess(text: string, title: string = '') {
    if (NotificationService.instance) {
      NotificationService.instance.toastSuccess(text, title);
    } else {
      Swal.fire({
        icon: 'success',
        title,
        text,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    }
  }

  static toastError(text: string, title: string = '') {
    if (NotificationService.instance) {
      NotificationService.instance.toastError(text, title);
    } else {
      Swal.fire({
        icon: 'error',
        title,
        text,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true
      });
    }
  }

  async confirm(title: string, text?: string, confirmButtonText: string = 'Aceptar', cancelButtonText: string = 'Cancelar'): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText
    });
    return result.isConfirmed === true;
  }
}
