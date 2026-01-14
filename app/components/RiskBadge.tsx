interface RiskBadgeProps {
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function RiskBadge({ level, score, size = 'md' }: RiskBadgeProps) {
  const colors = {
    HIGH: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border-red-300',
      icon: '🔴'
    },
    MEDIUM: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border-yellow-300',
      icon: '🟡'
    },
    LOW: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      border: 'border-green-300',
      icon: '🟢'
    }
  };

  const sizes = {
    sm: {
      container: 'px-3 py-1.5 text-sm',
      score: 'text-lg',
      label: 'text-xs'
    },
    md: {
      container: 'px-4 py-2 text-base',
      score: 'text-2xl',
      label: 'text-sm'
    },
    lg: {
      container: 'px-6 py-3 text-lg',
      score: 'text-3xl',
      label: 'text-base'
    }
  };

  const color = colors[level];
  const sizeClasses = sizes[size];

  return (
    <div className={`inline-flex items-center gap-3 rounded-lg border-2 ${color.bg} ${color.border} ${sizeClasses.container}`}>
      <span className="text-2xl">{color.icon}</span>
      <div className="flex flex-col">
        <div className={`font-bold ${color.text} ${sizeClasses.score}`}>
          {score}/100
        </div>
        <div className={`font-semibold ${color.text} uppercase tracking-wide ${sizeClasses.label}`}>
          {level} Risk
        </div>
      </div>
    </div>
  );
}

