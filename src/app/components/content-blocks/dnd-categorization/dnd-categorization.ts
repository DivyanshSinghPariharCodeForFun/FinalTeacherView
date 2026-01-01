import { Component, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Plus, X, GripVertical, Trash2 } from 'lucide-angular';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';

export interface DndItem {
    id: string;
    text: string;
}

export interface DndCategory {
    id: string;
    title: string;
    items: DndItem[];
}

@Component({
    selector: 'app-dnd-categorization-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, DragDropModule, FormsModule],
    templateUrl: './dnd-categorization.html',
    styleUrl: './dnd-categorization.css'
})
export class DndCategorizationBlockComponent implements AfterViewInit {
    @Input() data: any = {};
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<any>();

    readonly Plus = Plus;
    readonly X = X;
    readonly GripVertical = GripVertical;
    readonly Trash2 = Trash2;

    ngAfterViewInit() {
        // Initialize if empty
        if (!this.data.title) {
            this.data.title = 'Categorization Exercise';
        }
        if (!this.data.items) {
            this.data.items = [];
        }
        if (!this.data.categories || this.data.categories.length === 0) {
            this.data.categories = [
                { id: crypto.randomUUID(), title: 'Category 1', items: [] }
            ];
        }
        this.dataChange.emit(this.data);
    }

    onAddItem() {
        if (!this.data.items) {
            this.data.items = [];
        }
        const newItem: DndItem = {
            id: crypto.randomUUID(),
            text: `New Item`
        };
        this.data.items.push(newItem);
        this.emitChange();
    }

    onRemoveItem(item: DndItem, event: Event) {
        event.stopPropagation();
        if (this.data.items) {
            this.data.items = this.data.items.filter((i: DndItem) => i.id !== item.id);
            // Also check categories
            this.data.categories.forEach((cat: DndCategory) => {
                cat.items = cat.items.filter((i: DndItem) => i.id !== item.id);
            });
            this.emitChange();
        }
    }

    onAddCategory() {
        if (!this.data.categories) {
            this.data.categories = [];
        }
        const newCategory: DndCategory = {
            id: crypto.randomUUID(),
            title: `New Category`,
            items: []
        };
        this.data.categories.push(newCategory);
        this.emitChange();
    }

    onRemoveCategory(categoryId: string, event: Event) {
        event.stopPropagation();
        if (this.data.categories) {
            const category = this.data.categories.find((c: DndCategory) => c.id === categoryId);
            if (category && category.items.length > 0) {
                this.data.items.push(...category.items);
            }
            this.data.categories = this.data.categories.filter((c: DndCategory) => c.id !== categoryId);
            this.emitChange();
        }
    }

    onDrop(event: CdkDragDrop<DndItem[]>) {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );
        }
        this.emitChange();
    }

    emitChange() {
        if (!this.isPreviewOnly) {
            this.dataChange.emit(this.data);
        }
    }

    getConnectedLists(): string[] {
        const lists = ['items-pool'];
        if (this.data.categories) {
            this.data.categories.forEach((cat: DndCategory) => {
                lists.push(`category-${cat.id}`);
            });
        }
        return lists;
    }
}
