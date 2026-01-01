import { Component, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, HelpCircle, Plus, ChevronLeft, LayoutList, ChevronDown, ChevronRight, GripVertical, Trash2, Edit2, Check, BookOpen } from 'lucide-angular';
import { CurriculumService } from '../../services/curriculum.service';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

@Component({
    selector: 'app-sidebar-left',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, DragDropModule, FormsModule],
    templateUrl: './sidebar-left.html',
    styleUrl: './sidebar-left.css'
})
export class SidebarLeftComponent {
    @Output() toggle = new EventEmitter<void>();

    protected curriculumService = inject(CurriculumService);

    editingModuleId = signal<string | null>(null);
    editingLessonId = signal<string | null>(null);
    editingModuleTitle = signal<string>('');
    editingLessonTitle = signal<string>('');

    readonly HelpCircle = HelpCircle;
    readonly Plus = Plus;
    readonly ChevronLeft = ChevronLeft;
    readonly ChevronDown = ChevronDown;
    readonly ChevronRight = ChevronRight;
    readonly LayoutList = LayoutList;
    readonly GripVertical = GripVertical;
    readonly Trash2 = Trash2;
    readonly Edit2 = Edit2;
    readonly Check = Check;

    readonly BookOpen = BookOpen;

    onCollapse() {
        this.toggle.emit();
    }

    onAddModule() {
        this.curriculumService.addModule();
    }

    onAddLesson(moduleId: string) {
        this.curriculumService.addLesson(moduleId);
    }

    onToggleModule(moduleId: string) {
        this.curriculumService.toggleModule(moduleId);
    }

    onDeleteModule(moduleId: string, event: Event) {
        event.stopPropagation();
        this.curriculumService.deleteModule(moduleId);
    }

    onDeleteLesson(moduleId: string, lessonId: string, event: Event) {
        event.stopPropagation();
        this.curriculumService.deleteLesson(moduleId, lessonId);
    }

    onSelectLesson(moduleId: string, lessonId: string, event?: Event) {
        if (event) event.stopPropagation();
        this.curriculumService.selectLesson(moduleId, lessonId);
    }

    isLessonSelected(moduleId: string, lessonId: string): boolean {
        const selected = this.curriculumService.selectedLesson();
        return selected?.moduleId === moduleId && selected?.lessonId === lessonId;
    }

    // Edit Module Name
    startEditingModule(moduleId: string, currentTitle: string, event: Event) {
        event.stopPropagation();
        this.editingModuleId.set(moduleId);
        this.editingModuleTitle.set(currentTitle);
    }

    saveModuleTitle(moduleId: string) {
        const newTitle = this.editingModuleTitle().trim();
        if (newTitle) {
            this.curriculumService.updateModuleTitle(moduleId, newTitle);
        }
        this.editingModuleId.set(null);
    }

    cancelEditingModule() {
        this.editingModuleId.set(null);
    }

    // Edit Lesson Name
    startEditingLesson(lessonId: string, currentTitle: string, event: Event) {
        event.stopPropagation();
        this.editingLessonId.set(lessonId);
        this.editingLessonTitle.set(currentTitle);
    }

    saveLessonTitle(moduleId: string, lessonId: string) {
        const newTitle = this.editingLessonTitle().trim();
        if (newTitle) {
            this.curriculumService.updateLessonTitle(moduleId, lessonId, newTitle);
        }
        this.editingLessonId.set(null);
    }

    cancelEditingLesson() {
        this.editingLessonId.set(null);
    }

    // Drag and Drop
    dropModule(event: CdkDragDrop<any>) {
        this.curriculumService.reorderModules(event.previousIndex, event.currentIndex);
    }

    dropLesson(event: CdkDragDrop<any>) {
        const moduleId = event.container.id;
        if (event.previousContainer === event.container) {
            // Same module - just reorder
            this.curriculumService.reorderLessons(moduleId, event.previousIndex, event.currentIndex);
        } else {
            // Different module - transfer lesson
            const fromModuleId = event.previousContainer.id;
            const toModuleId = event.container.id;
            this.curriculumService.transferLesson(
                fromModuleId,
                toModuleId,
                event.previousIndex,
                event.currentIndex
            );
        }
    }

    onLoadTemplate() {
        this.curriculumService.loadDataStructureTemplate();
    }
}
