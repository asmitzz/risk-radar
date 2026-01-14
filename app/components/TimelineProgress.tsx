interface TimelineStage {
  stage: string;
  status: 'pending' | 'at-risk' | 'completed';
  estimatedDays: number;
  notes?: string;
}

interface TimelineProgressProps {
  stages: TimelineStage[];
}

export default function TimelineProgress({ stages }: TimelineProgressProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500 border-green-600';
      case 'at-risk':
        return 'bg-yellow-500 border-yellow-600';
      case 'pending':
      default:
        return 'bg-gray-300 border-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'at-risk':
        return '⚠';
      case 'pending':
      default:
        return '○';
    }
  };

  return (
    <div className="w-full">
      {/* Desktop: Horizontal Timeline */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between relative">
          {/* Connection Line */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 -z-10" />
          
          {stages.map((stage, index) => (
            <div key={index} className="flex flex-col items-center flex-1 relative">
              {/* Stage Circle */}
              <div className={`w-12 h-12 rounded-full border-4 ${getStatusColor(stage.status)} flex items-center justify-center text-white font-bold text-xl shadow-md bg-white`}>
                <span className={stage.status === 'completed' ? 'text-green-600' : stage.status === 'at-risk' ? 'text-yellow-600' : 'text-gray-400'}>
                  {getStatusIcon(stage.status)}
                </span>
              </div>
              
              {/* Stage Label */}
              <div className="mt-3 text-center">
                <div className="font-semibold text-sm text-gray-900">{stage.stage}</div>
                <div className="text-xs text-gray-600 mt-1">
                  {stage.estimatedDays} {stage.estimatedDays === 1 ? 'day' : 'days'}
                </div>
                {stage.notes && (
                  <div className="text-xs text-gray-500 mt-1 max-w-[120px]">
                    {stage.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: Vertical Timeline */}
      <div className="md:hidden space-y-4">
        {stages.map((stage, index) => (
          <div key={index} className="flex items-start gap-3">
            {/* Stage Circle */}
            <div className={`w-10 h-10 rounded-full border-4 ${getStatusColor(stage.status)} flex items-center justify-center text-white font-bold shadow-md flex-shrink-0 bg-white`}>
              <span className={stage.status === 'completed' ? 'text-green-600' : stage.status === 'at-risk' ? 'text-yellow-600' : 'text-gray-400'}>
                {getStatusIcon(stage.status)}
              </span>
            </div>
            
            {/* Stage Info */}
            <div className="flex-1 pt-1">
              <div className="font-semibold text-sm text-gray-900">{stage.stage}</div>
              <div className="text-xs text-gray-600 mt-1">
                {stage.estimatedDays} {stage.estimatedDays === 1 ? 'day' : 'days'}
              </div>
              {stage.notes && (
                <div className="text-xs text-gray-500 mt-1">
                  {stage.notes}
                </div>
              )}
            </div>
            
            {/* Connecting Line (except for last item) */}
            {index < stages.length - 1 && (
              <div className="absolute left-[19px] mt-10 w-0.5 h-8 bg-gray-200 -z-10" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

