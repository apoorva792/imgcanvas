
import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import parse from 'html-react-parser';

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
  // Helper functions for new best practice checks
  const containsSymbolsOrEmojis = (str: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(str);
  const hasSameWordMoreThanTwice = (str: string) => {
    const words = str.toLowerCase().replace(/[^a-z0-9\s]/gi, '').split(/\s+/);
    const freq: Record<string, number> = {};
    for (const w of words) {
      if (!w) continue;
      freq[w] = (freq[w] || 0) + 1;
      if (freq[w] > 2) return true;
    }
    return false;
  };
  const isCapitalized = (s: string) => /^[A-Z]/.test(s.trim());
  const isAllCaps = (s: string) => {
    const letters = s.replace(/[^A-Za-z]/g, '');
    return letters.length > 0 && letters === letters.toUpperCase();
  };
  const hasIcons = (s: string) =>
    /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(s);

  const allBullets150Chars = bulletPoints.length > 0 && bulletPoints.every(bp => bp.length >= 150);
  const allBulletsCapitalized = bulletPoints.length > 0 && bulletPoints.every(isCapitalized);
  const noBulletsAllCapsOrIcons =
    bulletPoints.length > 0 &&
    bulletPoints.every(bp => !isAllCaps(bp) && !hasIcons(bp));

  // Only use the new best practice rules, remove the old/original rules below
  const rules: ValidationRule[] = [
    {
      id: 'title-symbols',
      label: 'Title does not contain symbols or emojis',
      status: containsSymbolsOrEmojis(title) ? 'fail' : 'pass',
      message: containsSymbolsOrEmojis(title) ? 'Contains symbols or emojis' : 'No symbols or emojis',
      tooltip: 'Avoid using symbols or emojis in the title for professionalism and compliance.'
    },
    {
      id: 'title-150',
      label: 'Title contains 150+ characters',
      status: title.length >= 150 ? 'pass' : 'fail',
      message: `${title.length} characters ${title.length >= 150 ? '— Good' : '— Too short'}`,
      tooltip: 'Longer titles (150+ chars) can improve SEO and discoverability.'
    },
    {
      id: 'title-repeat',
      label: 'Title does not contain same word >2 times',
      status: hasSameWordMoreThanTwice(title) ? 'fail' : 'pass',
      message: hasSameWordMoreThanTwice(title) ? 'A word repeats more than twice' : 'No word repeats >2 times',
      tooltip: 'Avoid keyword stuffing by not repeating the same word more than twice.'
    },
    {
      id: 'bullets-5',
      label: '5+ bullet points',
      status: bulletPoints.length >= 5 ? 'pass' : 'fail',
      message: `${bulletPoints.length} bullet points ${bulletPoints.length >= 5 ? '— Good' : '— Add more'}`,
      tooltip: 'Include at least 5 bullet points to highlight key features.'
    },
    {
      id: 'bullets-150',
      label: '150+ characters in each bullet point',
      status: allBullets150Chars ? 'pass' : 'fail',
      message: allBullets150Chars ? 'All bullet points are 150+ chars' : 'Some bullet points are too short',
      tooltip: 'Each bullet point should be detailed (150+ chars) for better conversion.'
    },
    {
      id: 'bullets-capitalized',
      label: 'First letter of bullet points is capitalized',
      status: allBulletsCapitalized ? 'pass' : 'fail',
      message: allBulletsCapitalized ? 'All bullet points start with a capital letter' : 'Some bullet points do not start with a capital letter',
      tooltip: 'Start each bullet point with a capital letter for readability.'
    },
    {
      id: 'bullets-not-all-caps',
      label: 'Bullet points are not in all caps or contain icons',
      status: noBulletsAllCapsOrIcons ? 'pass' : 'fail',
      message: noBulletsAllCapsOrIcons ? 'No bullet points in all caps or with icons' : 'Some bullet points are in all caps or have icons',
      tooltip: 'Avoid all caps and icons for a professional appearance.'
    },
    {
      id: 'desc-1000',
      label: '1000+ characters in description or A+ content',
      status: description.length >= 1000 ? 'pass' : 'fail',
      message: `${description.length} chars ${description.length >= 1000 ? '— Good' : '— Too short'}`,
      tooltip: 'Detailed descriptions (1000+ chars) or A+ content improve conversion rates.'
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
