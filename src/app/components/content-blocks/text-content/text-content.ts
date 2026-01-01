import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-text-content-block',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './text-content.html',
    styleUrl: './text-content.css'
})
export class TextContentBlockComponent implements AfterViewInit {
    private _data: any = {};
    @Input() set data(val: any) {
        const oldText = this._data?.text || '';
        const newText = val?.text || '';

        if (oldText !== newText && this.editableElement) {
            const el = this.editableElement.nativeElement;
            if (document.activeElement !== el) {
                el.textContent = newText;
            }
        }
        this._data = val;
    }
    get data() { return this._data; }

    @Output() dataChange = new EventEmitter<any>();
    @ViewChild('editableElement') editableElement!: ElementRef<HTMLElement>;

    ngAfterViewInit() {
        if (this.editableElement) {
            this.editableElement.nativeElement.textContent = this.data.text || '';
        }
    }

    onInput(event: Event) {
        const target = event.target as HTMLElement;
        this.data.text = target.textContent || '';
    }

    onBlur() {
        this.dataChange.emit(this.data);
    }

    get isEmpty(): boolean {
        return !this.data.text;
    }
}

