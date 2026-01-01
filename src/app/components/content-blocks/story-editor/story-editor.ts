import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Plus, Trash2, HelpCircle, BookOpen, Quote, ChevronLeft, Eye, EyeOff, Layout } from 'lucide-angular';
import { FormsModule } from '@angular/forms';

interface AnswerOption {
    id: string;
    text: string;
    label: string; // A, B, C...
}

interface StoryScreen {
    id: string;
    type: 'question' | 'story' | 'quote';
    title: string;
    description: string;
    options: AnswerOption[];
    category: string;
}

interface StoryEditorData {
    screens: StoryScreen[];
    activeScreenIndex: number;
}

@Component({
    selector: 'app-story-editor-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, FormsModule],
    templateUrl: './story-editor.html',
    styleUrl: './story-editor.css'
})
export class StoryEditorBlockComponent {
    readonly Plus = Plus;
    readonly Trash2 = Trash2;
    readonly HelpCircle = HelpCircle;
    readonly BookOpen = BookOpen;
    readonly Quote = Quote;
    readonly ChevronLeft = ChevronLeft;
    readonly Eye = Eye;
    readonly EyeOff = EyeOff;
    readonly Layout = Layout;

    @Input() data: StoryEditorData = {
        screens: [{
            id: '1',
            type: 'question',
            title: 'Which is a Stock Broker?',
            description: 'Maya walks through the bustling street market...',
            category: 'Finance',
            options: [
                { id: 'a1', text: 'Zerodha', label: 'A' },
                { id: 'a2', text: 'HDFC Bank', label: 'B' },
                { id: 'a3', text: 'Google Pay', label: 'C' }
            ]
        }],
        activeScreenIndex: 0
    };
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<StoryEditorData>();

    showPreview = true;

    get activeScreen(): StoryScreen {
        return this.data.screens[this.data.activeScreenIndex];
    }

    setScreenType(type: 'question' | 'story' | 'quote') {
        this.activeScreen.type = type;
        this.emitChange();
    }

    addOption() {
        const nextLabel = String.fromCharCode(65 + this.activeScreen.options.length);
        this.activeScreen.options.push({
            id: crypto.randomUUID(),
            text: '',
            label: nextLabel
        });
        this.emitChange();
    }

    removeOption(index: number) {
        this.activeScreen.options.splice(index, 1);
        // Re-label options
        this.activeScreen.options.forEach((opt, i) => {
            opt.label = String.fromCharCode(65 + i);
        });
        this.emitChange();
    }

    addNewScreen() {
        const newScreen: StoryScreen = {
            id: crypto.randomUUID(),
            type: 'story',
            title: 'New Story Title',
            description: '',
            category: 'Category',
            options: []
        };
        this.data.screens.push(newScreen);
        this.data.activeScreenIndex = this.data.screens.length - 1;
        this.emitChange();
    }

    selectScreen(index: number) {
        this.data.activeScreenIndex = index;
    }

    togglePreview() {
        this.showPreview = !this.showPreview;
    }

    emitChange() {
        if (!this.isPreviewOnly) {
            this.dataChange.emit(this.data);
        }
    }
}
