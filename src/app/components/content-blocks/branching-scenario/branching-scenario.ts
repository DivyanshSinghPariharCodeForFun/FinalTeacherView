import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, GitBranch, Plus, Trash2 } from 'lucide-angular';

interface Choice {
    text: string;
    targetId?: string;
}

interface BranchingScenarioData {
    title: string;
    scenarioText: string;
    choices: Choice[];
}

@Component({
    selector: 'app-branching-scenario-block',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './branching-scenario.html',
    styleUrl: './branching-scenario.css'
})
export class BranchingScenarioBlockComponent {
    readonly GitBranch = GitBranch;
    readonly Plus = Plus;
    readonly Trash2 = Trash2;

    @Input() data: BranchingScenarioData = {
        title: 'BRANCHING SCENARIO',
        scenarioText: 'Scenario text here...',
        choices: [
            { text: 'Choice A' },
            { text: 'Choice B' }
        ]
    };
    @Input() isPreviewOnly = false;
    @Output() dataChange = new EventEmitter<BranchingScenarioData>();

    updateText(event: Event) {
        const target = event.target as HTMLElement;
        this.data.scenarioText = target.innerText;
        this.emitChange();
    }

    updateChoice(index: number, event: Event) {
        const target = event.target as HTMLElement;
        this.data.choices[index].text = target.innerText;
        this.emitChange();
    }

    addChoice() {
        this.data.choices.push({ text: 'New Choice' });
        this.emitChange();
    }

    removeChoice(index: number) {
        this.data.choices.splice(index, 1);
        this.emitChange();
    }

    private emitChange() {
        if (!this.isPreviewOnly) {
            this.dataChange.emit(this.data);
        }
    }
}
