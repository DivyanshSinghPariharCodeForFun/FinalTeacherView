import { Component, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Plus, X, Quote } from 'lucide-angular';

export interface QuoteCard {
    id: string;
    quoteText: string;
    author: string;
    theme: 'light-border' | 'purple' | 'dark' | 'light';
}

@Component({
    selector: 'app-quote-gallery-block',
    standalone: true,
    imports: [CommonModule, FormsModule, LucideAngularModule],
    templateUrl: './quote-gallery.html',
    styleUrl: './quote-gallery.css'
})
export class QuoteGalleryBlockComponent implements AfterViewInit {
    @Input() data: any = {};
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<any>();

    readonly Plus = Plus;
    readonly X = X;
    readonly Quote = Quote;

    themes = [
        { value: 'light-border', label: 'Light with Border' },
        { value: 'purple', label: 'Purple Gradient' },
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' }
    ];

    ngAfterViewInit() {
        // Initialize quotes if empty
        if (!this.data.quotes || this.data.quotes.length === 0) {
            this.data.quotes = [this.createNewQuote()];
            if (!this.isPreviewOnly) this.dataChange.emit(this.data);
        }
    }

    createNewQuote(): QuoteCard {
        return {
            id: crypto.randomUUID(),
            quoteText: '',
            author: '',
            theme: 'light-border'
        };
    }

    onAddQuote() {
        if (!this.data.quotes) {
            this.data.quotes = [];
        }
        const newQuote = this.createNewQuote();
        this.data.quotes.push(newQuote);
        if (!this.isPreviewOnly) this.dataChange.emit(this.data);
    }

    onRemoveQuote(quoteId: string, event: Event) {
        event.stopPropagation();
        if (this.data.quotes) {
            this.data.quotes = this.data.quotes.filter((q: QuoteCard) => q.id !== quoteId);
            if (!this.isPreviewOnly) this.dataChange.emit(this.data);
        }
    }

    onQuoteTextInput(quote: QuoteCard, event: Event) {
        const target = event.target as HTMLElement;
        quote.quoteText = target.textContent || '';
    }

    onAuthorInput(quote: QuoteCard, event: Event) {
        const target = event.target as HTMLElement;
        quote.author = target.textContent || '';
    }

    onThemeChange(quote: QuoteCard, theme: string) {
        quote.theme = theme as QuoteCard['theme'];
        if (!this.isPreviewOnly) this.dataChange.emit(this.data);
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
