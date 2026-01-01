import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Layout, ChevronRight, Keyboard } from 'lucide-angular';

@Component({
    selector: 'app-sidebar-right',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './sidebar-right.html',
    styleUrl: './sidebar-right.css'
})
export class SidebarRightComponent {
    @Output() toggle = new EventEmitter<void>();

    readonly Layout = Layout;
    readonly ChevronRight = ChevronRight;
    readonly Keyboard = Keyboard;

    onCollapse() {
        this.toggle.emit();
    }
}
