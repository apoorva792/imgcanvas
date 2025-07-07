
import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ValidationRule {
  id: string;
  label: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  tooltip: string;
}

interface ValidationScorecardProps {
  title: string;
  bulletPoints: string[];
  description: string;
  imageUrl: string;
  isImproved?: boolean;
}

const ValidationScorecard: React.FC<ValidationScorecardProps> = ({
  title,
  bulletPoints,
  description,
  imageUrl,
  isImproved = false
}) => {
  const rules: ValidationRule[] = [
    {
      id: 'title',
      label: 'Title Length',
      status: title.length >= 80 && title.length <= 200 ? 'pass' : title.length < 80 ? 'fail' : 'warning',
      message: `${title.length} characters ${title.length >= 80 && title.length <= 200 ? '— Good!' : title.length < 80 ? '— Too short' : '— Too long'}`,
      tooltip: 'Amazon recommends titles between 80-200 characters for better visibility'
    },
    {
      id: 'bullets',
      label: 'Bullet Points',
      status: bulletPoints.length >= 5 ? 'pass' : bulletPoints.length >= 3 ? 'warning' : 'fail',
      message: `${bulletPoints.length} bullet points ${bulletPoints.length >= 5 ? '— Perfect!' : bulletPoints.length >= 3 ? '— Could add more' : '— Add more'}`,
      tooltip: 'Include 5 compelling bullet points to highlight key features'
    },
    {
      id: 'description',
      label: 'Description',
      status: description.length >= 500 ? 'pass' : description.length >= 200 ? 'warning' : 'fail',
      message: `${description.length} chars ${description.length >= 500 ? '— Looks great' : description.length >= 200 ? '— Could expand' : '— Too brief'}`,
      tooltip: 'Detailed descriptions (500+ chars) improve conversion rates'
    },
    {
      id: 'images',
      label: 'Product Images',
      status: imageUrl ? 'pass' : 'fail',
      message: imageUrl ? '1 image — Good start' : 'No images — Critical',
      tooltip: 'High-quality images are essential for customer trust'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'fail': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const passedCount = rules.filter(rule => rule.status === 'pass').length;
  const totalCount = rules.length;
  const scoreColor = passedCount === totalCount ? 'bg-green-100 text-green-800' : 
                     passedCount >= totalCount * 0.6 ? 'bg-orange-100 text-orange-800' : 
                     'bg-red-100 text-red-800';

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Validation Score</h3>
        <Badge className={`${scoreColor} px-3 py-1`}>
          {passedCount}/{totalCount} Passed
        </Badge>
      </div>
      
      <TooltipProvider>
        <div className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start gap-3">
              {getStatusIcon(rule.status)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{rule.label}:</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-3 h-3 text-gray-400" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{rule.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-sm text-gray-600">{rule.message}</p>
              </div>
            </div>
          ))}
        </div>
      </TooltipProvider>
      
      {isImproved && passedCount === totalCount && (
        <div className="text-center py-2">
          <span className="text-2xl">🎉</span>
          <p className="text-sm font-medium text-green-700 mt-1">All checks passed!</p>
        </div>
      )}
    </Card>
  );
};

export default ValidationScorecard;
