import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Languages, CheckCircle2, Eye, Edit3, Sparkles, Wand2, Info } from 'lucide-angular';
import { FormsModule } from '@angular/forms';

interface FillInTheBlankData {
    title: string;
    sentence: string;
}

@Component({
    selector: 'app-fill-in-the-blank-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, FormsModule],
    templateUrl: './fill-in-the-blank.html',
    styleUrl: './fill-in-the-blank.css'
})
export class FillInTheBlankBlockComponent {
    readonly Languages = Languages;
    readonly CheckCircle2 = CheckCircle2;
    readonly Eye = Eye;
    readonly Edit3 = Edit3;
    readonly Sparkles = Sparkles;
    readonly Wand2 = Wand2;
    readonly Info = Info;

    @ViewChild('editor') editor!: ElementRef<HTMLDivElement>;

    @Input() data: FillInTheBlankData = {
        title: 'Fill in the Blank Activity',
        sentence: 'The [[Earth]] revolves around [[the Sun]] in approximately 365 days.'
    };
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<FillInTheBlankData>();

    private _viewMode: 'edit' | 'preview' = 'edit';
    get viewMode() {
        if (this.isPreviewOnly) return 'preview';
        return this._viewMode;
    }
    set viewMode(val: 'edit' | 'preview') {
        this._viewMode = val;
    }
    userAnswers: string[] = [];
    showFeedback = false;

    get parts() {
        return this.data.sentence.split(/(\[\[.*?\]\])/g);
    }

    isBlank(part: string): boolean {
        return part.startsWith('[[') && part.endsWith(']]');
    }

    getBlankValue(part: string): string {
        return part.slice(2, -2);
    }

    updateSentence(event: Event) {
        const target = event.target as HTMLElement;
        this.data.sentence = target.innerText;
        this.emitChange();
    }

    insertBlank() {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        const selectedText = range.toString();

        const newNode = document.createTextNode(`[[${selectedText}]]`);
        range.deleteContents();
        range.insertNode(newNode);

        // Move cursor after the inserted blank
        range.setStartAfter(newNode);
        range.setEndAfter(newNode);
        selection.removeAllRanges();
        selection.addRange(range);

        if (this.editor) {
            this.data.sentence = this.editor.nativeElement.innerText;
            this.emitChange();
        }
    }

    onAnswerChange(index: number, value: string) {
        this.userAnswers[index] = value;
    }

    checkAnswers() {
        this.showFeedback = true;
    }

    resetActivity() {
        this.showFeedback = false;
        this.userAnswers = [];
    }

    isCorrect(part: string, index: number): boolean {
        const correctValue = this.getBlankValue(part).toLowerCase().trim();
        const userValue = (this.userAnswers[index] || '').toLowerCase().trim();
        return correctValue === userValue;
    }

    private emitChange() {
        if (!this.isPreviewOnly) {
            this.dataChange.emit(this.data);
        }
    }
}
