import { Component, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Plus, X } from 'lucide-angular';

export interface FlipCard {
    id: string;
    questionNumber: string;
    questionText: string;
    answerText: string;
    isFlipped: boolean;
}

@Component({
    selector: 'app-flipcards-3d-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './flipcards-3d.html',
    styleUrl: './flipcards-3d.css'
})
export class Flipcards3DBlockComponent implements AfterViewInit {
    @Input() data: any = {};
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<any>();
    @Output() interacted = new EventEmitter<void>();

    readonly Plus = Plus;
    readonly X = X;

    ngAfterViewInit() {
        // Initialize cards if empty
        if (!this.data.cards || this.data.cards.length === 0) {
            this.data.cards = [this.createNewCard(1)];
            if (!this.isPreviewOnly) this.dataChange.emit(this.data);
        }
    }

    createNewCard(index: number): FlipCard {
        return {
            id: crypto.randomUUID(),
            questionNumber: `QUESTION ${index}`,
            questionText: '',
            answerText: '',
            isFlipped: false
        };
    }

    onFlipCard(card: FlipCard) {
        card.isFlipped = !card.isFlipped;
        if (this.isPreviewOnly) {
            // Check if all cards have been flipped at least once (well, current state is enough)
            // Or just emit on any flip in preview mode to count as "interaction"
            this.interacted.emit();
        }
    }

    onAddCard() {
        if (!this.data.cards) {
            this.data.cards = [];
        }
        const newCard = this.createNewCard(this.data.cards.length + 1);
        this.data.cards.push(newCard);
        if (!this.isPreviewOnly) this.dataChange.emit(this.data);
    }

    onRemoveCard(cardId: string, event: Event) {
        event.stopPropagation();
        if (this.data.cards) {
            this.data.cards = this.data.cards.filter((c: FlipCard) => c.id !== cardId);
            if (!this.isPreviewOnly) this.dataChange.emit(this.data);
        }
    }

    onQuestionNumberInput(card: FlipCard, event: Event) {
        const target = event.target as HTMLElement;
        card.questionNumber = target.textContent || '';
    }

    onQuestionTextInput(card: FlipCard, event: Event) {
        const target = event.target as HTMLElement;
        card.questionText = target.textContent || '';
    }

    onAnswerTextInput(card: FlipCard, event: Event) {
        const target = event.target as HTMLElement;
        card.answerText = target.textContent || '';
    }

    onBlur() {
        if (!this.isPreviewOnly) {
            this.dataChange.emit(this.data);
        }
    }

    stopPropagation(event: Event) {
        event.stopPropagation();
    }
}
