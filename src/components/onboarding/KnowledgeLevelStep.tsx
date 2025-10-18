type KnowledgeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface Props {
  onSelect: (level: KnowledgeLevel) => void;
}

const knowledgeOptions = [
  { id: 1, icon: '🍼', text: 'I’ve never coded before' },
  { id: 2, icon: '👶', text: 'I know coding basics, but not Python' },
  { id: 3, icon: '🐍', text: 'I’ve just started Python' },
  { id: 4, icon: '🔑', text: 'I know Python basics' },
  { id: 5, icon: '⚡', text: 'Intermediate' },
  { id: 6, icon: '🚀', text: 'Advanced' },
  { id: 7, icon: '🏆', text: 'Expert' },
  { id: 8, icon: '🥇', text: 'Master' },
];

export default function KnowledgeLevelStep({ onSelect }: Props) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-center">What is your current Python knowledge?</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {knowledgeOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.id as KnowledgeLevel)}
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