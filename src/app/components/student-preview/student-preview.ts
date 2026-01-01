import { Component, computed, inject, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurriculumService } from '../../services/curriculum.service';
import {
    LucideAngularModule,
    BookOpen,
    PlayCircle,
    X,
    ChevronLeft,
    ChevronDown,
    Layout,
    Search,
    Bookmark,
    Users,
    Clock,
    Zap,
    Sparkles,
    MessageSquare,
    Lightbulb,
    Check,
    Edit3,
    Save,
    Link,
    FileText,
    Play,
    Lock,
    ChevronRight,
    RefreshCw,
    ArrowLeft,
    Video,
    ExternalLink
} from 'lucide-angular';
import { StoryEditorBlockComponent } from '../content-blocks/story-editor/story-editor';
import { Flipcards3DBlockComponent } from '../content-blocks/flipcards-3d/flipcards-3d';
import { ExpandableCardsBlockComponent } from '../content-blocks/expandable-cards/expandable-cards';
import { QuoteGalleryBlockComponent } from '../content-blocks/quote-gallery/quote-gallery';
import { DndCategorizationBlockComponent } from '../content-blocks/dnd-categorization/dnd-categorization';
import { BranchingScenarioBlockComponent } from '../content-blocks/branching-scenario/branching-scenario';
import { FillInTheBlankBlockComponent } from '../content-blocks/fill-in-the-blank/fill-in-the-blank';
import { HeadingBlockComponent } from '../content-blocks/heading/heading';
import { TextContentBlockComponent } from '../content-blocks/text-content/text-content';
import { CodeSnippetBlockComponent } from '../content-blocks/code-snippet/code-snippet';

@Component({
    selector: 'app-student-preview',
    standalone: true,
    imports: [
        CommonModule,
        LucideAngularModule,
        StoryEditorBlockComponent,
        Flipcards3DBlockComponent,
        ExpandableCardsBlockComponent,
        QuoteGalleryBlockComponent,
        DndCategorizationBlockComponent,
        BranchingScenarioBlockComponent,
        FillInTheBlankBlockComponent,
        HeadingBlockComponent,
        TextContentBlockComponent,
        CodeSnippetBlockComponent
    ],
    templateUrl: './student-preview.html',
    styleUrl: './student-preview.css'
})
export class StudentPreviewComponent {
    protected curriculumService = inject(CurriculumService);

    // Icons
    readonly BookOpen = BookOpen;
    readonly PlayCircle = PlayCircle;
    readonly X = X;
    readonly ChevronLeft = ChevronLeft;
    readonly ChevronDown = ChevronDown;
    readonly Layout = Layout;
    readonly Search = Search;
    readonly Bookmark = Bookmark;
    readonly Users = Users;
    readonly Clock = Clock;
    readonly Zap = Zap;
    readonly Sparkles = Sparkles;
    readonly MessageSquare = MessageSquare;
    readonly Lightbulb = Lightbulb;
    readonly Check = Check;
    readonly Edit3 = Edit3;
    readonly Save = Save;
    readonly Link = Link;
    readonly FileText = FileText;
    readonly Play = Play;
    readonly Lock = Lock;
    readonly ChevronRight = ChevronRight;
    readonly RefreshCw = RefreshCw;
    readonly ArrowLeft = ArrowLeft;
    readonly Video = Video;
    readonly ExternalLink = ExternalLink;

    currentLesson = computed(() => {
        const selection = this.curriculumService.selectedLesson();
        if (!selection) return null;

        const module = this.curriculumService.modules().find(m => m.id === selection.moduleId);
        return module?.lessons.find(l => l.id === selection.lessonId) || null;
    });

    allComponentsInteracted = computed(() => {
        const lesson = this.currentLesson();
        if (!lesson) return false;

        const interactions = this.curriculumService.interactedComponents()[lesson.id] || [];
        return lesson.components.every(comp =>
            this.isStaticComponent(comp.type) || interactions.includes(comp.id)
        );
    });

    interactionProgress = computed(() => {
        const lesson = this.currentLesson();
        if (!lesson) return { completed: 0, total: 0 };

        const interactive = lesson.components.filter(c => !this.isStaticComponent(c.type));
        const interactions = this.curriculumService.interactedComponents()[lesson.id] || [];
        const completed = interactive.filter(c => interactions.includes(c.id)).length;

        return {
            completed,
            total: interactive.length
        };
    });

    constructor() {
        // Automatically mark lesson as complete when all components are interacted with
        effect(() => {
            const allSeen = this.allComponentsInteracted();
            const lesson = untracked(() => this.currentLesson());

            if (allSeen && lesson && !this.isCompleted(lesson.id)) {
                untracked(() => this.onCompleteLesson());
            }
        });
    }

    isSelected(moduleId: string, lessonId: string) {
        const current = this.curriculumService.selectedLesson();
        return current?.moduleId === moduleId && current?.lessonId === lessonId;
    }

    selectLesson(moduleId: string, lessonId: string) {
        if (this.curriculumService.isLessonLocked(moduleId, lessonId)) return;
        this.curriculumService.selectLesson(moduleId, lessonId);
    }

    onCompleteLesson() {
        const lesson = this.currentLesson();
        if (lesson) {
            this.curriculumService.completeLesson(lesson.id);
        }
    }

    isLocked(moduleId: string, lessonId: string): boolean {
        return this.curriculumService.isLessonLocked(moduleId, lessonId);
    }

    isCompleted(lessonId: string): boolean {
        return this.curriculumService.completedLessons().includes(lessonId);
    }

    isInteracted(componentId: string): boolean {
        const lesson = this.currentLesson();
        if (!lesson) return false;
        return this.curriculumService.isComponentInteracted(lesson.id, componentId);
    }

    isStaticComponent(type: string): boolean {
        return ['heading', 'text-content', 'code-snippet', 'quote-gallery'].includes(type);
    }

    onComponentInteract(componentId: string, type: string) {
        if (this.isStaticComponent(type)) return;
        const lesson = this.currentLesson();
        if (lesson) {
            this.curriculumService.interactWithComponent(lesson.id, componentId);
        }
    }

    getNextLesson() {
        const current = this.curriculumService.selectedLesson();
        if (!current) return null;

        const modules = this.curriculumService.modules();
        let allLessons: { moduleId: string; lessonId: string }[] = [];
        modules.forEach(m => {
            m.lessons.forEach(l => {
                allLessons.push({ moduleId: m.id, lessonId: l.id });
            });
        });

        const currentIndex = allLessons.findIndex(l => l.lessonId === current.lessonId);
        if (currentIndex >= 0 && currentIndex < allLessons.length - 1) {
            return allLessons[currentIndex + 1];
        }
        return null;
    }

    getPreviousLesson() {
        const current = this.curriculumService.selectedLesson();
        if (!current) return null;

        const modules = this.curriculumService.modules();
        let allLessons: { moduleId: string; lessonId: string }[] = [];
        modules.forEach(m => {
            m.lessons.forEach(l => {
                allLessons.push({ moduleId: m.id, lessonId: l.id });
            });
        });

        const currentIndex = allLessons.findIndex(l => l.lessonId === current.lessonId);
        if (currentIndex > 0) {
            return allLessons[currentIndex - 1];
        }
        return null;
    }

    selectNextLesson() {
        const next = this.getNextLesson();
        if (next) {
            this.selectLesson(next.moduleId, next.lessonId);
        }
    }

    selectPreviousLesson() {
        const prev = this.getPreviousLesson();
        if (prev) {
            this.selectLesson(prev.moduleId, prev.lessonId);
        }
    }

    exitPreview() {
        this.curriculumService.isPreviewMode.set(false);
    }
}
