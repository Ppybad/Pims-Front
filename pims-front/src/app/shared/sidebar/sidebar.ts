import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelMenuModule } from 'primeng/panelmenu';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, PanelMenuModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class Sidebar {
  @Input() menuItems: any[] = [];
  @Input() visible: boolean = true;
  @Output() toggleSidebar = new EventEmitter<void>();
  isMobileExpanded: boolean = false;

  get isMobile(): boolean {
    return window.innerWidth <= 600;
  }

  toggleMobileSidebar() {
    if (this.isMobile) {
      this.isMobileExpanded = !this.isMobileExpanded;
    } else {
      this.toggleSidebar.emit();
    }
  }
}