type PrimaryGoal = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i';

interface Props {
  onSelect: (goal: PrimaryGoal) => void;
}

const goalOptions = [
  { id: 'a', icon: '📖', text: 'Learn Python as a complete skill' },
  { id: 'b', icon: '💼', text: 'Prepare for interviews / job tests' },
  { id: 'c', icon: '🤖', text: 'Use Python for AI/ML/Data Science' },
  { id: 'd', icon: '🧑‍🎓', text: 'Revise for exams' },
  { id: 'e', icon: '⚙️', text: 'Automate tasks / scripting' },
  { id: 'f', icon: '🌐', text: 'Use Python for Web Development' },
  { id: 'g', icon: '🏗️', text: 'Data Engineering' },
  { id: 'h', icon: '🛡️', text: 'Cybersecurity' },
  { id: 'i', icon: '🎮', text: 'Game Development' },
];

export default function PrimaryGoalStep({ onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-center">What is your primary goal with Python?</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goalOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.id as PrimaryGoal)}
            className="p-4 border rounded-lg text-left hover:bg-gray-50 flex items-center gap-4 transition-colors"
          >
            <span className="text-2xl">{option.icon}</span>
            <span>{option.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}