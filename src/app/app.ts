import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopbarComponent } from './components/topbar/topbar';
import { SidebarLeftComponent } from './components/sidebar-left/sidebar-left';
import { SidebarRightComponent } from './components/sidebar-right/sidebar-right';
import { EditorComponent } from './components/editor/editor';
import { StudentPreviewComponent } from './components/student-preview/student-preview';
import { CurriculumService } from './services/curriculum.service';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ChevronRight, ChevronLeft } from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    TopbarComponent,
    SidebarLeftComponent,
    SidebarRightComponent,
    EditorComponent,
    StudentPreviewComponent,
    LucideAngularModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private curriculumService = inject(CurriculumService);
  isPreviewMode = this.curriculumService.isPreviewMode;
  isLeftVisible = signal(true);
  isRightVisible = signal(true);

  readonly ChevronRight = ChevronRight;
  readonly ChevronLeft = ChevronLeft;

  toggleLeft() {
    this.isLeftVisible.update(v => !v);
  }

  toggleRight() {
    this.isRightVisible.update(v => !v);
  }
}
