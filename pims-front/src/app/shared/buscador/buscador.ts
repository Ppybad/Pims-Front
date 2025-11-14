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
  
  @Output() buscar = new EventEmitter<any>();
  @Output() limpiar = new EventEmitter<void>();
  @Output() nuevo = new EventEmitter<void>();
  
  formulario: FormGroup;
  
  constructor(private fb: FormBuilder) {
    this.formulario = this.fb.group({});
  }
  
  ngOnInit() {
    this.campos.forEach(campo => {
      const valorInicial = campo.valorPorDefecto !== undefined ? campo.valorPorDefecto : '';
      this.formulario.addControl(campo.nombre, this.fb.control(valorInicial));
    });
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
}