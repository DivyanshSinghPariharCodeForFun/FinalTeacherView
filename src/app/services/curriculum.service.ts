import { Injectable, signal, effect } from '@angular/core';

export interface LessonComponent {
    id: string;
    type: string; // 'text-content', 'heading', 'code-snippet', etc.
    data: any; // Component-specific data
}

export interface Lesson {
    id: string;
    title: string;
    duration: string;
    components: LessonComponent[];
}

export interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
    isExpanded: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CurriculumService {
    private readonly MODULES_KEY = 'curriculum_modules';
    private readonly SELECTED_LESSON_KEY = 'curriculum_selected_lesson';
    private readonly COMPLETED_LESSONS_KEY = 'curriculum_completed_lessons';
    private readonly INTERACTED_COMPONENTS_KEY = 'curriculum_interacted_components';

    modules = signal<Module[]>(this.loadModules());
    selectedLesson = signal<{ moduleId: string; lessonId: string } | null>(this.loadSelectedLesson());
    completedLessons = signal<string[]>(this.loadCompletedLessons());
    interactedComponents = signal<Record<string, string[]>>(this.loadInteractedComponents());
    isPreviewMode = signal<boolean>(false);

    constructor() {
        // Automatically save modules state whenever it changes
        effect(() => {
            if (typeof window !== 'undefined') {
                localStorage.setItem(this.MODULES_KEY, JSON.stringify(this.modules()));
            }
        });

        // Automatically save selected lesson whenever it changes
        effect(() => {
            if (typeof window !== 'undefined') {
                const selected = this.selectedLesson();
                if (selected) {
                    localStorage.setItem(this.SELECTED_LESSON_KEY, JSON.stringify(selected));
                } else {
                    localStorage.removeItem(this.SELECTED_LESSON_KEY);
                }
            }
        });

        // Automatically save completed lessons
        effect(() => {
            if (typeof window !== 'undefined') {
                localStorage.setItem(this.COMPLETED_LESSONS_KEY, JSON.stringify(this.completedLessons()));
            }
        });

        // Automatically save interacted components
        effect(() => {
            if (typeof window !== 'undefined') {
                localStorage.setItem(this.INTERACTED_COMPONENTS_KEY, JSON.stringify(this.interactedComponents()));
            }
        });
    }

    private loadModules(): Module[] {
        if (typeof window === 'undefined') return [];
        try {
            const saved = localStorage.getItem(this.MODULES_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Error loading modules from localStorage', e);
            return [];
        }
    }

    private loadSelectedLesson(): { moduleId: string; lessonId: string } | null {
        if (typeof window === 'undefined') return null;
        try {
            const saved = localStorage.getItem(this.SELECTED_LESSON_KEY);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.error('Error loading selected lesson from localStorage', e);
            return null;
        }
    }

    private loadCompletedLessons(): string[] {
        if (typeof window === 'undefined') return [];
        try {
            const saved = localStorage.getItem(this.COMPLETED_LESSONS_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Error loading completed lessons', e);
            return [];
        }
    }

    private loadInteractedComponents(): Record<string, string[]> {
        if (typeof window === 'undefined') return {};
        try {
            const saved = localStorage.getItem(this.INTERACTED_COMPONENTS_KEY);
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            console.error('Error loading interacted components', e);
            return {};
        }
    }

    addModule() {
        const moduleNumber = this.modules().length + 1;
        const newModule: Module = {
            id: crypto.randomUUID(),
            title: `Module ${moduleNumber}`,
            lessons: [],
            isExpanded: true
        };
        this.modules.update(modules => [...modules, newModule]);
        return newModule;
    }

    addLesson(moduleId: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    const lessonNumber = module.lessons.length + 1;
                    const newLesson: Lesson = {
                        id: crypto.randomUUID(),
                        title: `Lesson ${lessonNumber}`,
                        duration: '5 mins',
                        components: []
                    };
                    return {
                        ...module,
                        lessons: [...module.lessons, newLesson]
                    };
                }
                return module;
            });
        });
    }

    toggleModule(moduleId: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return { ...module, isExpanded: !module.isExpanded };
                }
                return module;
            });
        });
    }

    deleteModule(moduleId: string) {
        this.modules.update(modules => modules.filter(m => m.id !== moduleId));
    }

    deleteLesson(moduleId: string, lessonId: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.filter(l => l.id !== lessonId)
                    };
                }
                return module;
            });
        });
    }

    updateModuleTitle(moduleId: string, title: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return { ...module, title };
                }
                return module;
            });
        });
    }

    updateLessonTitle(moduleId: string, lessonId: string, title: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.map(lesson => {
                            if (lesson.id === lessonId) {
                                return { ...lesson, title };
                            }
                            return lesson;
                        })
                    };
                }
                return module;
            });
        });
    }

    reorderModules(previousIndex: number, currentIndex: number) {
        this.modules.update(modules => {
            const modulesCopy = [...modules];
            const [movedModule] = modulesCopy.splice(previousIndex, 1);
            modulesCopy.splice(currentIndex, 0, movedModule);
            return modulesCopy;
        });
    }

    reorderLessons(moduleId: string, previousIndex: number, currentIndex: number) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    const lessonsCopy = [...module.lessons];
                    const [movedLesson] = lessonsCopy.splice(previousIndex, 1);
                    lessonsCopy.splice(currentIndex, 0, movedLesson);
                    return { ...module, lessons: lessonsCopy };
                }
                return module;
            });
        });
    }

    transferLesson(
        fromModuleId: string,
        toModuleId: string,
        previousIndex: number,
        currentIndex: number
    ) {
        this.modules.update(modules => {
            const fromModule = modules.find(m => m.id === fromModuleId);
            if (!fromModule) return modules;

            const lessonToMove = fromModule.lessons[previousIndex];
            if (!lessonToMove) return modules;

            return modules.map(module => {
                if (module.id === fromModuleId) {
                    // Remove lesson from source module
                    const lessonsCopy = [...module.lessons];
                    lessonsCopy.splice(previousIndex, 1);
                    return { ...module, lessons: lessonsCopy };
                } else if (module.id === toModuleId) {
                    // Add lesson to target module
                    const lessonsCopy = [...module.lessons];
                    lessonsCopy.splice(currentIndex, 0, lessonToMove);
                    return { ...module, lessons: lessonsCopy };
                }
                return module;
            });
        });
    }

    selectLesson(moduleId: string, lessonId: string) {
        this.selectedLesson.set({ moduleId, lessonId });
    }

    addComponentToLesson(moduleId: string, lessonId: string, componentType: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.map(lesson => {
                            if (lesson.id === lessonId) {
                                let defaultData = {};
                                if (componentType === 'branching-scenario') {
                                    defaultData = {
                                        title: 'BRANCHING SCENARIO',
                                        scenarioText: 'Scenario text here...',
                                        choices: [
                                            { text: 'Choice A' },
                                            { text: 'Choice B' }
                                        ]
                                    };
                                } else if (componentType === 'fill-in-the-blank') {
                                    defaultData = {
                                        title: 'FILL IN THE BLANK ACTIVITY',
                                        sentence: 'The [[Earth]] revolves around [[the Sun]] in approximately 365 days.'
                                    };
                                } else if (componentType === 'story-editor') {
                                    defaultData = {
                                        screens: [{
                                            id: crypto.randomUUID(),
                                            type: 'question',
                                            title: 'Which is a Stock Broker?',
                                            description: 'Maya walks through the bustling street market...',
                                            category: 'Finance',
                                            options: [
                                                { id: crypto.randomUUID(), text: 'Zerodha', label: 'A' },
                                                { id: crypto.randomUUID(), text: 'HDFC Bank', label: 'B' },
                                                { id: crypto.randomUUID(), text: 'Google Pay', label: 'C' }
                                            ]
                                        }],
                                        activeScreenIndex: 0
                                    };
                                }

                                const newComponent: LessonComponent = {
                                    id: crypto.randomUUID(),
                                    type: componentType,
                                    data: defaultData
                                };
                                return {
                                    ...lesson,
                                    components: [...lesson.components, newComponent]
                                };
                            }
                            return lesson;
                        })
                    };
                }
                return module;
            });
        });
    }

    updateComponentData(moduleId: string, lessonId: string, componentId: string, data: any) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.map(lesson => {
                            if (lesson.id === lessonId) {
                                return {
                                    ...lesson,
                                    components: lesson.components.map(comp => {
                                        if (comp.id === componentId) {
                                            return { ...comp, data };
                                        }
                                        return comp;
                                    })
                                };
                            }
                            return lesson;
                        })
                    };
                }
                return module;
            });
        });
    }

    deleteComponent(moduleId: string, lessonId: string, componentId: string) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.map(lesson => {
                            if (lesson.id === lessonId) {
                                return {
                                    ...lesson,
                                    components: lesson.components.filter(c => c.id !== componentId)
                                };
                            }
                            return lesson;
                        })
                    };
                }
                return module;
            });
        });
    }

    reorderComponents(moduleId: string, lessonId: string, previousIndex: number, currentIndex: number) {
        this.modules.update(modules => {
            return modules.map(module => {
                if (module.id === moduleId) {
                    return {
                        ...module,
                        lessons: module.lessons.map(lesson => {
                            if (lesson.id === lessonId) {
                                const componentsCopy = [...lesson.components];
                                const [movedComponent] = componentsCopy.splice(previousIndex, 1);
                                componentsCopy.splice(currentIndex, 0, movedComponent);
                                return { ...lesson, components: componentsCopy };
                            }
                            return lesson;
                        })
                    };
                }
                return module;
            });
        });
    }

    loadDataStructureTemplate() {
        const template: Module[] = [
            {
                id: crypto.randomUUID(),
                title: '🚀 Module 1: Foundational Data Structures',
                isExpanded: true,
                lessons: [
                    {
                        id: crypto.randomUUID(),
                        title: 'What are Data Structures?',
                        duration: '5 mins',
                        components: [
                            {
                                id: crypto.randomUUID(),
                                type: 'heading',
                                data: { text: 'Introduction to Data Structures', level: 'h1' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'text-content',
                                data: { text: 'A data structure is a specialized format for organizing, processing, retrieving, and storing data. There are several basic and advanced types of data structures, all designed to arrange data to suit a specific purpose.' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: '3d-flipcards',
                                data: {
                                    cards: [
                                        { id: crypto.randomUUID(), questionNumber: 'Array', questionText: 'Memory Layout', answerText: 'A collection of items stored at contiguous memory locations.', isFlipped: false },
                                        { id: crypto.randomUUID(), questionNumber: 'Linked List', questionText: 'Connectivity', answerText: 'Linear collection of data elements whose order is not given by their physical placement in memory.', isFlipped: false },
                                        { id: crypto.randomUUID(), questionNumber: 'Tree', questionText: 'Hierarchy', answerText: 'A collection of nodes connected by edges, with a root node.', isFlipped: false }
                                    ]
                                }
                            }
                        ]
                    },
                    {
                        id: crypto.randomUUID(),
                        title: 'Arrays and Memory Layout',
                        duration: '10 mins',
                        components: [
                            {
                                id: crypto.randomUUID(),
                                type: 'heading',
                                data: { text: 'Arrays & Memory', level: 'h2' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'text-content',
                                data: { text: 'Arrays are the simplest and most widely used data structure. Other data structures, such as stacks and queues, are often implemented using arrays.' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'code-snippet',
                                data: {
                                    code: 'const numbers = [1, 2, 3, 4, 5];\nconsole.log(numbers[0]); // Accessing O(1)',
                                    language: 'javascript'
                                }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'quote-gallery',
                                data: {
                                    quotes: [
                                        { text: 'Bad programmers worry about the code. Good programmers worry about data structures and their relationships.', author: 'Linus Torvalds' }
                                    ]
                                }
                            }
                        ]
                    }
                ]
            },
            {
                id: crypto.randomUUID(),
                title: '⛓️ Module 2: Linear Data Structures',
                isExpanded: true,
                lessons: [
                    {
                        id: crypto.randomUUID(),
                        title: 'Linked Lists Deep Dive',
                        duration: '15 mins',
                        components: [
                            {
                                id: crypto.randomUUID(),
                                type: 'heading',
                                data: { text: 'Understanding Linked Lists', level: 'h1' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'expandable-cards',
                                data: {
                                    cards: [
                                        { id: crypto.randomUUID(), title: 'Singly Linked List', content: 'Each node contains data and a pointer to the next node.', isExpanded: false },
                                        { id: crypto.randomUUID(), title: 'Doubly Linked List', content: 'Each node contains data and pointers to both the next and previous nodes.', isExpanded: false },
                                        { id: crypto.randomUUID(), title: 'Circular Linked List', content: 'The last node points back to the first node.', isExpanded: false }
                                    ]
                                }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'dnd-categorization',
                                data: {
                                    title: 'Categorize Data Structures',
                                    categories: [
                                        { id: crypto.randomUUID(), name: 'Linear', items: ['Array', 'Stack', 'Queue'] },
                                        { id: crypto.randomUUID(), name: 'Non-Linear', items: ['Tree', 'Graph'] }
                                    ]
                                }
                            }
                        ]
                    }
                ]
            },
            {
                id: crypto.randomUUID(),
                title: '🧠 Module 3: Advanced Concepts',
                isExpanded: true,
                lessons: [
                    {
                        id: crypto.randomUUID(),
                        title: 'Binary Search Trees (BST)',
                        duration: '12 mins',
                        components: [
                            {
                                id: crypto.randomUUID(),
                                type: 'heading',
                                data: { text: 'Binary Search Trees', level: 'h1' }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'branching-scenario',
                                data: {
                                    title: 'BST Insertion Challenge',
                                    scenarioText: 'You want to insert the value 15 into a BST where the root is 10. Where should it go?',
                                    choices: [
                                        { text: 'Left Subtree - Because 15 > 10' },
                                        { text: 'Right Subtree - Because 15 > 10' }
                                    ]
                                }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'fill-in-the-blank',
                                data: {
                                    title: 'BST Properties',
                                    sentence: 'In a BST, all nodes in the left subtree are [[smaller]] than the root, and all nodes in the right subtree are [[greater]] than the root.'
                                }
                            },
                            {
                                id: crypto.randomUUID(),
                                type: 'story-editor',
                                data: {
                                    screens: [{
                                        id: crypto.randomUUID(),
                                        type: 'question',
                                        title: 'Complexity Audit',
                                        description: 'What is the average time complexity for searching in a Balanced BST?',
                                        category: 'Algorithm Analysis',
                                        options: [
                                            { id: crypto.randomUUID(), text: 'O(log n)', label: 'A' },
                                            { id: crypto.randomUUID(), text: 'O(n)', label: 'B' },
                                            { id: crypto.randomUUID(), text: 'O(1)', label: 'C' }
                                        ]
                                    }],
                                    activeScreenIndex: 0
                                }
                            }
                        ]
                    }
                ]
            }
        ];

        this.modules.set(template);
        if (template.length > 0 && template[0].lessons.length > 0) {
            this.selectLesson(template[0].id, template[0].lessons[0].id);
        }
    }

    completeLesson(lessonId: string) {
        this.completedLessons.update(current => {
            if (current.includes(lessonId)) return current;
            return [...current, lessonId];
        });
    }

    isLessonLocked(moduleId: string, lessonId: string): boolean {
        const modules = this.modules();
        let allLessons: { id: string }[] = [];
        modules.forEach(m => {
            allLessons = [...allLessons, ...m.lessons];
        });

        const lessonIndex = allLessons.findIndex(l => l.id === lessonId);
        if (lessonIndex <= 0) return false; // First lesson is never locked

        const previousLesson = allLessons[lessonIndex - 1];
        return !this.completedLessons().includes(previousLesson.id);
    }

    resetProgress() {
        this.completedLessons.set([]);
        this.interactedComponents.set({});
    }

    interactWithComponent(lessonId: string, componentId: string) {
        this.interactedComponents.update(prev => {
            const current = prev[lessonId] || [];
            if (current.includes(componentId)) return prev;
            return { ...prev, [lessonId]: [...current, componentId] };
        });
    }

    isComponentInteracted(lessonId: string, componentId: string): boolean {
        const interactions = this.interactedComponents()[lessonId] || [];
        return interactions.includes(componentId);
    }
}
