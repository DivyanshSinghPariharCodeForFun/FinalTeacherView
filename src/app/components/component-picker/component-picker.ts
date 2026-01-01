import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Type, Heading1, Code2, Layers, Maximize2, Quote, Target, GitBranch, Languages, Layout } from 'lucide-angular';

export interface ComponentOption {
    id: string;
    title: string;
    description: string;
    icon: string;
    category: 'core' | 'interactive' | 'learning';
}

@Component({
    selector: 'app-component-picker',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './component-picker.html',
    styleUrl: './component-picker.css'
})
export class ComponentPickerComponent {
    @Output() selectComponent = new EventEmitter<ComponentOption>();
    @Output() close = new EventEmitter<void>();

    readonly Type = Type;
    readonly Heading1 = Heading1;
    readonly Code2 = Code2;
    readonly Layers = Layers;
    readonly Maximize2 = Maximize2;
    readonly Quote = Quote;
    readonly Target = Target;
    readonly GitBranch = GitBranch;
    readonly Languages = Languages;
    readonly Layout = Layout;

    componentOptions: ComponentOption[] = [
        // Core Elements
        {
            id: 'text-content',
            title: 'Text Content',
            description: 'Standard explanation block',
            icon: 'Type',
            category: 'core'
        },
        {
            id: 'heading',
            title: 'Heading',
            description: 'Section title',
            icon: 'Heading1',
            category: 'core'
        },
        {
            id: 'code-snippet',
            title: 'Code Snippet',
            description: 'Interactive code editor',
            icon: 'Code2',
            category: 'core'
        },
        // Interactive Cards
        {
            id: '3d-flipcards',
            title: '3D Flipcards',
            description: 'Self-quizzing multi-shape sets',
            icon: 'Layers',
            category: 'interactive'
        },
        {
            id: 'expandable-cards',
            title: 'Expandable Cards',
            description: 'Click to reveal extra content',
            icon: 'Maximize2',
            category: 'interactive'
        },
        {
            id: 'quote-gallery',
            title: 'Quote Gallery',
            description: 'Responsive grid of insights',
            icon: 'Quote',
            category: 'interactive'
        },
        // Learning Activities
        {
            id: 'dnd-categorization',
            title: 'D&D Categorization',
            description: 'Drag items into correct categories',
            icon: 'Target',
            category: 'learning'
        },
        {
            id: 'branching-scenario',
            title: 'Branching Scenario',
            description: 'Decision-based learning path',
            icon: 'GitBranch',
            category: 'learning'
        },
        {
            id: 'fill-in-the-blank',
            title: 'Fill in the Blank',
            description: 'Interactive sentence completion',
            icon: 'Languages',
            category: 'learning'
        },
        {
            id: 'story-editor',
            title: 'Story Editor',
            description: 'Mobile-style learning screens',
            icon: 'Layout',
            category: 'learning'
        }
    ];

    get coreElements() {
        return this.componentOptions.filter(c => c.category === 'core');
    }

    get interactiveCards() {
        return this.componentOptions.filter(c => c.category === 'interactive');
    }

    get learningActivities() {
        return this.componentOptions.filter(c => c.category === 'learning');
    }

    onSelectComponent(component: ComponentOption) {
        this.selectComponent.emit(component);
    }

    onClose() {
        this.close.emit();
    }

    getIcon(iconName: string) {
        switch (iconName) {
            case 'Type': return this.Type;
            case 'Heading1': return this.Heading1;
            case 'Code2': return this.Code2;
            case 'Layers': return this.Layers;
            case 'Maximize2': return this.Maximize2;
            case 'Quote': return this.Quote;
            case 'Target': return this.Target;
            case 'GitBranch': return this.GitBranch;
            case 'Languages': return this.Languages;
            case 'Layout': return this.Layout;
            default: return this.Type;
        }
    }
}

