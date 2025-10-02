// src/components/onboarding/LearningStyleStep.tsx (Updated)

interface Props {
  onSelect: (style: string) => void;
}

const styleOptions = [
  {
    id: 'step-by-step',
    title: 'Step-by-Step',
    description: 'Simple, beginner-friendly explanations with lots of examples.',
  },
  {
    id: 'quite-detailed',
    title: 'Quite Detailed',
    description: 'More than the basics, with extra examples and clear explanations.',
  },
  {
    id: 'visual',
    title: 'Visual & Interactive',
    description: 'Diagrams, flowcharts, and interactive code snippets.',
  },
  {
    id: 'in-depth',
    title: 'In-Depth & Detailed',
    description: 'For mastering concepts. Explores edge cases and best practices.',
  },
  {
    id: 'concise',
    title: 'Concise & To-the-Point',
    description: 'Code-first with little theory, ideal for revision.',
  },
  {
    id: 'hands-on',
    title: 'Hands-On & Challenge-Based',
    description: 'Minimum theory, maximum practice, and learning through tasks.',
  },
];

export default function LearningStyleStep({ onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">How do you prefer to learn?</h2>
      <div className="grid grid-cols-1 gap-4">
        {styleOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.id)}
            className="p-4 border rounded-lg text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <h3 className="font-bold">{option.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{option.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}