
import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
      message: `${title.length} characters ${title.length >= 80 && title.length <= 200 ? '— Good' : title.length < 80 ? '— Too short' : '— Too long'}`,
      tooltip: 'Amazon recommends titles between 80-200 characters for better visibility'
    },
    {
      id: 'bullets',
      label: 'Bullet Points',
      status: bulletPoints.length >= 5 ? 'pass' : bulletPoints.length >= 3 ? 'warning' : 'fail',
      message: `${bulletPoints.length} bullet points ${bulletPoints.length >= 5 ? '— Perfect' : bulletPoints.length >= 3 ? '— Could add more' : '— Add more'}`,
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
      case 'pass': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'fail': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const passedCount = rules.filter(rule => rule.status === 'pass').length;
  const totalCount = rules.length;
  const scoreColor = passedCount === totalCount ? 'bg-green-100 text-green-800 border-green-200' : 
                     passedCount >= totalCount * 0.6 ? 'bg-orange-100 text-orange-800 border-orange-200' : 
                     'bg-red-100 text-red-800 border-red-200';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Validation Score</CardTitle>
          <Badge className={`${scoreColor} font-medium`}>
            {passedCount}/{totalCount} Passed
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="space-y-4">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-start gap-3">
                {getStatusIcon(rule.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{rule.label}</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-3 h-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">{rule.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <p className="text-sm text-muted-foreground">{rule.message}</p>
                </div>
              </div>
            ))}
          </div>
        </TooltipProvider>
        
        {isImproved && passedCount === totalCount && (
          <div className="text-center py-4 mt-4 border-t">
            <span className="text-2xl mb-2 block">🎉</span>
            <p className="text-sm font-medium text-green-700">All checks passed!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ValidationScorecard;
