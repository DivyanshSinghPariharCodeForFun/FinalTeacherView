import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit, OnChanges, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
    selector: 'app-code-snippet-block',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './code-snippet.html',
    styleUrl: './code-snippet.css'
})
export class CodeSnippetBlockComponent implements AfterViewInit, OnChanges {
    @Input() data: any = {};
    @Output() dataChange = new EventEmitter<any>();
    
    @ViewChild('titleElement') titleElement!: ElementRef<HTMLElement>;
    @ViewChild('languageElement') languageElement!: ElementRef<HTMLElement>;
    @ViewChild('codeElement') codeElement!: ElementRef<HTMLElement>;
    @ViewChild('highlightedCode') highlightedCode!: ElementRef<HTMLElement>;

    isEditingCode = false;
    private Prism: any = null;
    private isBrowser: boolean;

    constructor(@Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    async ngAfterViewInit() {
        if (this.titleElement) {
            this.titleElement.nativeElement.textContent = this.data.title || '';
        }
        if (this.languageElement) {
            this.languageElement.nativeElement.textContent = this.data.language || '';
        }
        
        // Start in edit mode if code is empty
        if (this.isCodeEmpty) {
            this.isEditingCode = true;
            setTimeout(() => {
                if (this.codeElement) {
                    this.codeElement.nativeElement.focus();
                }
            }, 100);
        }
        
        // Load Prism only in browser
        if (this.isBrowser && !this.Prism) {
            try {
                const PrismModule = await import('prismjs');
                this.Prism = PrismModule.default;
                
                // Load language modules (using any to avoid type errors with component modules)
                await Promise.all([
                    import('prismjs/components/prism-javascript' as any),
                    import('prismjs/components/prism-typescript' as any),
                    import('prismjs/components/prism-python' as any),
                    import('prismjs/components/prism-java' as any),
                    import('prismjs/components/prism-cpp' as any),
                    import('prismjs/components/prism-css' as any),
                    import('prismjs/components/prism-markup' as any)
                ]);
            } catch (error) {
                console.error('Failed to load Prism.js:', error);
            }
        }
        
        this.updateHighlighting();
    }

    ngOnChanges() {
        setTimeout(() => this.updateHighlighting(), 0);
    }

    onTitleInput(event: Event) {
        const target = event.target as HTMLElement;
        this.data.title = target.textContent || '';
    }

    onLanguageInput(event: Event) {
        const target = event.target as HTMLElement;
        this.data.language = target.textContent || '';
        this.updateHighlighting();
    }

    onCodeInput(event: Event) {
        const target = event.target as HTMLTextAreaElement;
        this.data.code = target.value || '';
        this.updateHighlighting();
    }

    onBlur() {
        this.dataChange.emit(this.data);
    }

    onCodeFocus() {
        this.isEditingCode = true;
    }

    onCodeBlur() {
        this.isEditingCode = false;
        this.dataChange.emit(this.data);
    }

    onCodeAreaClick(event: Event) {
        if (!this.isEditingCode) {
            this.isEditingCode = true;
            setTimeout(() => {
                if (this.codeElement) {
                    this.codeElement.nativeElement.focus();
                }
            }, 0);
        }
    }

    updateHighlighting() {
        if (!this.highlightedCode || !this.isBrowser) return;
        
        const code = this.data.code || '';
        const language = this.getLanguageClass();
        
        if (code && language !== 'none' && this.Prism) {
            try {
                const highlighted = this.Prism.highlight(
                    code, 
                    this.Prism.languages[language] || this.Prism.languages['javascript'], 
                    language
                );
                this.highlightedCode.nativeElement.innerHTML = highlighted;
            } catch (e) {
                this.highlightedCode.nativeElement.textContent = code;
            }
        } else {
            this.highlightedCode.nativeElement.textContent = code;
        }
    }

    getLanguageClass(): string {
        const lang = (this.data.language || '').toLowerCase();
        const langMap: { [key: string]: string } = {
            'javascript': 'javascript',
            'js': 'javascript',
            'typescript': 'typescript',
            'ts': 'typescript',
            'python': 'python',
            'py': 'python',
            'java': 'java',
            'c++': 'cpp',
            'cpp': 'cpp',
            'css': 'css',
            'html': 'markup',
            'xml': 'markup'
        };
        return langMap[lang] || 'javascript';
    }

    get isTitleEmpty(): boolean {
        return !this.data.title;
    }

    get isLanguageEmpty(): boolean {
        return !this.data.language;
    }

    get isCodeEmpty(): boolean {
        return !this.data.code;
    }
}

