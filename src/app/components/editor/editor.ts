import { Component, HostListener, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Clock, User, Sparkles, Plus, GripVertical, Trash2 } from 'lucide-angular';
import { ComponentPickerComponent, ComponentOption } from '../component-picker/component-picker';
import { CurriculumService } from '../../services/curriculum.service';
import { HeadingBlockComponent } from '../content-blocks/heading/heading';
import { TextContentBlockComponent } from '../content-blocks/text-content/text-content';
import { CodeSnippetBlockComponent } from '../content-blocks/code-snippet/code-snippet';
import { Flipcards3DBlockComponent } from '../content-blocks/flipcards-3d/flipcards-3d';
import { ExpandableCardsBlockComponent } from '../content-blocks/expandable-cards/expandable-cards';
import { QuoteGalleryBlockComponent } from '../content-blocks/quote-gallery/quote-gallery';
import { DndCategorizationBlockComponent } from '../content-blocks/dnd-categorization/dnd-categorization';
import { BranchingScenarioBlockComponent } from '../content-blocks/branching-scenario/branching-scenario';
import { FillInTheBlankBlockComponent } from '../content-blocks/fill-in-the-blank/fill-in-the-blank';
import { StoryEditorBlockComponent } from '../content-blocks/story-editor/story-editor';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

@Component({
    selector: 'app-editor',
    standalone: true,
    imports: [
        CommonModule,
        LucideAngularModule,
        ComponentPickerComponent,
        HeadingBlockComponent,
        TextContentBlockComponent,
        CodeSnippetBlockComponent,
        Flipcards3DBlockComponent,
        ExpandableCardsBlockComponent,
        QuoteGalleryBlockComponent,
        DndCategorizationBlockComponent,
        BranchingScenarioBlockComponent,
        FillInTheBlankBlockComponent,
        StoryEditorBlockComponent,
        DragDropModule
    ],
    templateUrl: './editor.html',
    styleUrl: './editor.css'
})
export class EditorComponent {
    readonly Clock = Clock;
    readonly User = User;
    readonly Sparkles = Sparkles;
    readonly Plus = Plus;
    readonly GripVertical = GripVertical;
    readonly Trash2 = Trash2;

    protected curriculumService = inject(CurriculumService);
    showComponentPicker = signal(false);

    getCurrentLesson() {
        const selected = this.curriculumService.selectedLesson();
        if (!selected) return null;

        const module = this.curriculumService.modules().find(m => m.id === selected.moduleId);
        if (!module) return null;

        return module.lessons.find(l => l.id === selected.lessonId);
    }

    @HostListener('document:keydown', ['$event'])
    handleKeyboardEvent(event: KeyboardEvent) {
        // Check for Ctrl + / (or Cmd + / on Mac)
        if ((event.ctrlKey || event.metaKey) && event.key === '/') {
            event.preventDefault();
            this.toggleComponentPicker();
        }
        // Close picker on Escape
        if (event.key === 'Escape' && this.showComponentPicker()) {
            event.preventDefault();
            this.closeComponentPicker();
        }
    }

    toggleComponentPicker() {
        this.showComponentPicker.update(v => !v);
    }

    closeComponentPicker() {
        this.showComponentPicker.set(false);
    }

    onSelectComponent(component: ComponentOption) {
        const selected = this.curriculumService.selectedLesson();
        if (!selected) return;

        this.curriculumService.addComponentToLesson(
            selected.moduleId,
            selected.lessonId,
            component.id
        );
        this.closeComponentPicker();
    }

    onComponentDataChange(componentId: string, data: any) {
        const selected = this.curriculumService.selectedLesson();
        if (!selected) return;

        this.curriculumService.updateComponentData(
            selected.moduleId,
            selected.lessonId,
            componentId,
            data
        );
    }

    onDeleteComponent(componentId: string, event: Event) {
        event.stopPropagation();
        const selected = this.curriculumService.selectedLesson();
        if (!selected) return;

        this.curriculumService.deleteComponent(
            selected.moduleId,
            selected.lessonId,
            componentId
        );
    }

    dropComponent(event: CdkDragDrop<any>) {
        const selected = this.curriculumService.selectedLesson();
        if (!selected) return;

        this.curriculumService.reorderComponents(
            selected.moduleId,
            selected.lessonId,
            event.previousIndex,
            event.currentIndex
        );
    }
}
