import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurriculumService } from '../../services/curriculum.service';
import { LucideAngularModule, BookOpen, ChevronRight, Smartphone, Tablet, Eye, User } from 'lucide-angular';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    templateUrl: './topbar.html',
    styleUrl: './topbar.css'
})
export class TopbarComponent {
    private curriculumService = inject(CurriculumService);

    readonly BookOpen = BookOpen;
    readonly ChevronRight = ChevronRight;
    readonly Smartphone = Smartphone;
    readonly Tablet = Tablet;
    readonly Eye = Eye;
    readonly User = User;

    enterPreview() {
        this.curriculumService.isPreviewMode.set(true);
    }
}
