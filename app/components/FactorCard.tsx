interface FactorCardProps {
  factor: string;
  impact: 'high' | 'medium' | 'low';
  description: string;
  icon?: string;
}

export default function FactorCard({ factor, impact, description, icon }: FactorCardProps) {
  const impactColors = {
    high: {
      bg: 'bg-red-50',
      border: 'border-red-300',
      badge: 'bg-red-100 text-red-800',
      text: 'text-red-900'
    },
    medium: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      badge: 'bg-yellow-100 text-yellow-800',
      text: 'text-yellow-900'
    },
    low: {
      bg: 'bg-blue-50',
      border: 'border-blue-300',
      badge: 'bg-blue-100 text-blue-800',
      text: 'text-blue-900'
    }
  };

  const iconMap: Record<string, string> = {
    calendar: '📅',
    users: '👥',
    clock: '⏰',
    alert: '⚠️',
    volume: '📊',
    holiday: '🎄',
    weekend: '📆',
    staff: '👥',
    system: '💻',
    weather: '🌤️'
  };

  const colors = impactColors[impact];
  const displayIcon = icon ? (iconMap[icon] || icon) : '📌';

  return (
    <div className={`p-4 rounded-lg border-2 ${colors.bg} ${colors.border} transition-all hover:shadow-md`}>
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="text-3xl flex-shrink-0">
          {displayIcon}
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h4 className={`font-semibold text-sm ${colors.text}`}>
              {factor}
            </h4>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase ${colors.badge}`}>
              {impact}
            </span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

