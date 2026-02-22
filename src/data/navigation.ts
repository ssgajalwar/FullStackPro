import { Layers, Code, Database, Cpu, Sparkles, HelpCircle } from 'lucide-react'
import { ReactNode } from 'react'

export interface Section {
    id: string;
    title: string;
}

export interface Chapter {
    title: string;
    icon: string; // Use string for icon name to avoid serializing React nodes if needed, but here we can use ReactNode if it's just for the app
    sections: Section[];
}

// Helper to provide icons since we can't easily export React nodes from data if we want it pure, 
// but for this simple app it's fine.
export const chapterList = [
    {
        title: 'DATA STRUCTURES & ALGORITHMS',
        iconName: 'BrainCircuit',
        sections: [
            { id: 'dsa-arrays', title: '1. Arrays' },
            { id: 'dsa-strings', title: '2. Strings' },
            { id: 'dsa-linked', title: '3. Linked Lists' },
            { id: 'dsa-stacks', title: '4. Stacks & Queues' },
            { id: 'dsa-hashtables', title: '5. Hash Tables' },
            { id: 'dsa-trees', title: '6. Trees' },
            { id: 'dsa-heaps', title: '7. Heaps' },
            { id: 'dsa-graphs', title: '8. Graphs' },
            { id: 'dsa-tries', title: '9. Tries' },
        ]
    },
    {
        title: 'PART 1: FOUNDATIONAL',
        iconName: 'Layers',
        sections: [
            { id: 'preface', title: 'Preface' },
            { id: 'ch1', title: '1. Core CS Fundamentals' },
            { id: 'ch2', title: '2. Software Design Principles' },
            { id: 'ch3', title: '3. SDLC' },
            { id: 'ch4', title: '4. System Design' },
            { id: 'ch5', title: '5. Security & Performance' },
        ]
    },
    {
        title: 'PART 2: FRONTEND (REACT)',
        iconName: 'Code',
        sections: [
            { id: 'ch6', title: '6. JS/TS Essentials' },
            { id: 'ch7', title: '7. React Fundamentals' },
            { id: 'ch8', title: '8. Advanced React' },
            { id: 'ch9', title: '9. Testing React' },
            { id: 'ch10', title: '10. React Ecosystem' },
        ]
    },
    {
        title: 'PART 3: BACKEND (FASTAPI)',
        iconName: 'Database',
        sections: [
            { id: 'ch11', title: '11. Python Fundamentals' },
            { id: 'ch12', title: '12. FastAPI Fundamentals' },
            { id: 'ch13', title: '13. Advanced FastAPI' },
            { id: 'ch14', title: '14. Testing FastAPI' },
            { id: 'ch15', title: '15. FastAPI Ecosystem' },
        ]
    },
    {
        title: 'PART 4: PYTHON MASTERY',
        iconName: 'Cpu',
        sections: [
            { id: 'ch16', title: '16. Other Frameworks' },
            { id: 'ch17', title: '17. Database Advanced' },
            { id: 'ch18', title: '18. API Design Patterns' },
            { id: 'ch19', title: '19. Security Advanced' },
            { id: 'ch20', title: '20. Python Performance' },
            { id: 'ch21', title: '21. DevOps for Python' },
        ]
    },
    {
        title: 'PART 5: FULLSTACK INTEGRATION',
        iconName: 'Layers',
        sections: [
            { id: 'ch22', title: '22. Bridging FE & BE' },
            { id: 'ch23', title: '23. Fullstack Workflow' },
            { id: 'ch24', title: '24. Testing Fullstack' },
            { id: 'ch25', title: '25. DevOps for Fullstack' },
        ]
    },
    {
        title: 'PART 6: ADVANCED TOPICS',
        iconName: 'Sparkles',
        sections: [
            { id: 'ch26', title: '26. Cloud & Serverless' },
            { id: 'ch27', title: '27. PWAs' },
            { id: 'ch28', title: '28. Mobile Development' },
            { id: 'ch29', title: '29. Real-time Apps' },
            { id: 'ch30', title: '30. GraphQL' },
            { id: 'ch31', title: '31. Machine Learning & AI' },
            { id: 'ch32', title: '32. DevOps & SRE' },
        ]
    },
    {
        title: 'PART 7: CAREER GROWTH',
        iconName: 'HelpCircle',
        sections: [
            { id: 'ch33', title: '33. Professional Identity' },
            { id: 'ch34', title: '34. Continuous Learning' },
            { id: 'ch35', title: '35. Career Advancement' },
            { id: 'ch36', title: '36. Soft Skills' },
            { id: 'ch37', title: '37. Work-Life Balance' },
            { id: 'ch38', title: '38. Career Roadmap' },
            { id: 'ch39', title: '39. Thought Leadership' },
            { id: 'ch40', title: '40. Innovation & Entr.' },
        ]
    }
];

export const allSections = chapterList.flatMap(c => c.sections);
