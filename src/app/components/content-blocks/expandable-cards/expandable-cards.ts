import { Component, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Plus, X, ChevronDown, ChevronRight } from 'lucide-angular';

export interface ExpandableCard {
    id: string;
    title: string;
    content: string;
    isExpanded: boolean;
}

@Component({
    selector: 'app-expandable-cards-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './expandable-cards.html',
    styleUrl: './expandable-cards.css'
})
export class ExpandableCardsBlockComponent implements AfterViewInit {
    @Input() data: any = {};
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<any>();

    readonly Plus = Plus;
    readonly X = X;
    readonly ChevronDown = ChevronDown;
    readonly ChevronRight = ChevronRight;

    ngAfterViewInit() {
        // Initialize cards if empty
        if (!this.data.cards || this.data.cards.length === 0) {
            this.data.cards = [this.createNewCard(1)];
            if (!this.isPreviewOnly) this.dataChange.emit(this.data);
        }
    }

    createNewCard(index: number): ExpandableCard {
        return {
            id: crypto.randomUUID(),
            title: `Card ${index}`,
            content: '',
            isExpanded: false
        };
    }

    onToggleCard(card: ExpandableCard, event: Event) {
        event.stopPropagation();
        card.isExpanded = !card.isExpanded;
    }

    onAddCard() {
        if (!this.data.cards) {
            this.data.cards = [];
        }
        const newCard = this.createNewCard(this.data.cards.length + 1);
        this.data.cards.push(newCard);
        this.dataChange.emit(this.data);
    }

    onRemoveCard(cardId: string, event: Event) {
        event.stopPropagation();
        if (this.data.cards) {
            this.data.cards = this.data.cards.filter((c: ExpandableCard) => c.id !== cardId);
            this.dataChange.emit(this.data);
        }
    }

    onTitleInput(card: ExpandableCard, event: Event) {
        const target = event.target as HTMLElement;
        card.title = target.textContent || '';
    }

    onContentInput(card: ExpandableCard, event: Event) {
        const target = event.target as HTMLElement;
        card.content = target.textContent || '';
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

