import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

export interface CampoBusqueda {
  nombre: string;
  label: string;
  tipo: 'text' | 'select';
  opciones?: { valor: any; label: string }[];
  valorPorDefecto?: any; // Valor por defecto para el campo
}

@Component({
  selector: 'app-buscador',
  templateUrl: './buscador.html',
  styleUrls: ['./buscador.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    CardModule
  ]
})
export class BuscadorComponent {
  @Input() campos: CampoBusqueda[] = [];
  @Input() mostrarNuevo = true;
  @Input() tituloNuevo = 'Nuevo Usuario';
  @Input() mostrarAccionSecundaria = false;
  @Input() tituloAccionSecundaria = 'Acción';
  @Input() iconoAccionSecundaria = 'pi pi-plus';
  @Input() pasosAccion: { label: string; icon?: string }[] = [];
  @Input() mostrarPasosAccion = false;
  
  @Output() pasoClick = new EventEmitter<number>();
  
  @Output() buscar = new EventEmitter<any>();
  @Output() limpiar = new EventEmitter<void>();
  @Output() nuevo = new EventEmitter<void>();
  @Output() accionSecundaria = new EventEmitter<void>();
  
  formulario: FormGroup;
  currentPaso = 0;
  pasosCompletados: boolean[] = [];
  
  constructor(private fb: FormBuilder) {
    this.formulario = this.fb.group({});
  }
  
  ngOnInit() {
    this.campos.forEach(campo => {
      const valorInicial = campo.valorPorDefecto !== undefined ? campo.valorPorDefecto : '';
      this.formulario.addControl(campo.nombre, this.fb.control(valorInicial));
    });
    this.pasosCompletados = this.pasosAccion && this.pasosAccion.length > 0
      ? new Array(this.pasosAccion.length).fill(false)
      : [];
  }
  
  onBuscar() {
    this.buscar.emit(this.formulario.value);
  }
  
  onLimpiar() {
    // Resetear a valores por defecto en lugar de valores vacíos
    const valoresPorDefecto: any = {};
    this.campos.forEach(campo => {
      valoresPorDefecto[campo.nombre] = campo.valorPorDefecto !== undefined ? campo.valorPorDefecto : '';
    });
    this.formulario.reset(valoresPorDefecto);
    this.limpiar.emit();
  }
  
  onNuevo() {
    this.nuevo.emit();
  }
  
  onAccionSecundaria() {
    this.accionSecundaria.emit();
  }
  
  onPasoAccion(index: number) {
    if (index !== this.currentPaso) return;
    this.pasosCompletados[index] = true;
    this.currentPaso = Math.min(this.currentPaso + 1, this.pasosAccion.length);
    this.pasoClick.emit(index);
  }
  
  isPasoDisabled(index: number): boolean {
    return index > this.currentPaso;
  }
  
  isArray(val: any): boolean {
    return Array.isArray(val);
  }
}
