import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Star, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PricingTier {
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  description: string;
  features: string[];
  cta: string;
  recommended?: boolean;
  isEnterprise?: boolean;
}

const pricingTiers: PricingTier[] = [
  {
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: "Perfect for getting started",
    features: [
      "Up to 50 SKUs",
      "20 AI images/day",
      "Listing generations included",
      "ASIN scraping + validations",
      "Business reports (analyze up to 50 SKUs)"
    ],
    cta: "Get Started"
  },
  {
    name: "Growth Plan",
    monthlyPrice: 3999,
    yearlyPrice: 3199,
    description: "Most popular for growing businesses",
    recommended: true,
    features: [
      "Up to 500 SKUs",
      "100 AI images/day",
      "Listing generations",
      "Business report tracking",
      "Custom brand store audit (quarterly)",
      "Amazon template assistance",
      "On-call ecommerce expert (limited hrs/month)"
    ],
    cta: "Upgrade"
  },
  {
    name: "Pro Plan",
    monthlyPrice: 9999,
    yearlyPrice: 7999,
    description: "Advanced features for professionals",
    features: [
      "Up to 2,000 SKUs",
      "300 AI images/day",
      "Business report tracking",
      "Advanced brand store audits",
      "Priority ecommerce expert access",
      "Bulk uploads + template automation",
      "Advanced dashboards"
    ],
    cta: "Upgrade"
  },
  {
    name: "Enterprise",
    monthlyPrice: 25000,
    yearlyPrice: 20000,
    description: "Custom solutions for large businesses",
    isEnterprise: true,
    features: [
      "Unlimited SKUs (or per 5,000 SKU blocks)",
      "500+ AI images/day",
      "Dedicated ecommerce consultant",
      "Custom workflows + integrations",
      "Multi-channel reporting"
    ],
    cta: "Contact Sales"
  }
];

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const navigate = useNavigate();

  const formatPrice = (price: number, isEnterprise?: boolean) => {
    if (price === 0) return 'Free';
    if (isEnterprise) return `₹${price.toLocaleString()}+`;
    return `₹${price.toLocaleString()}`;
  };

  const getPrice = (tier: PricingTier) => {
    return billingCycle === 'monthly' ? tier.monthlyPrice : tier.yearlyPrice;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Back Button */}
      <div className="px-4 md:px-6 lg:px-8 pt-6">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>
      
      <section className="py-16 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Choose the perfect plan for your Amazon listing optimization needs
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                Monthly
              </span>
              <div className="relative">
                <button
                  onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    billingCycle === 'yearly' ? 'bg-[#ee8245]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Yearly
                </span>
                <Badge className="text-xs bg-[#ee8245] text-white hover:bg-[#f9792f]">
                  Save 20%
                </Badge>
              </div>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pricingTiers.map((tier, index) => (
              <Card 
                key={tier.name}
              className={`relative flex flex-col h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                tier.recommended 
                  ? 'ring-2 ring-[#ee8245] shadow-lg' 
                  : 'hover:shadow-md'
              }`}
              >
                {tier.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#ee8245] text-white px-3 py-1 flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-xl font-bold text-foreground">
                    {tier.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {tier.description}
                  </CardDescription>
                  <div className="mt-4">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-foreground">
                        {formatPrice(getPrice(tier), tier.isEnterprise)}
                      </span>
                      {!tier.isEnterprise && tier.monthlyPrice > 0 && (
                        <span className="text-muted-foreground ml-1">
                          /month
                        </span>
                      )}
                    </div>
                    {billingCycle === 'yearly' && tier.monthlyPrice > 0 && !tier.isEnterprise && (
                      <p className="text-sm text-muted-foreground mt-1">
                        billed annually
                      </p>
                    )}
                    {tier.isEnterprise && (
                      <p className="text-sm text-muted-foreground mt-1">
                        starts at ₹25,000/month
                      </p>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col flex-grow">
                  <div className="flex-grow">
                    <ul className="space-y-3 mb-6">
                      {tier.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-muted-foreground leading-relaxed">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button 
                    className={`w-full mt-auto ${
                      tier.recommended 
                        ? 'bg-[#ee8245] text-white hover:bg-[#f9792f]' 
                        : tier.name === 'Free'
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        : 'bg-[#ee8245] text-white hover:bg-[#f9792f]'
                    }`}
                    size="lg"
                  >
                    {tier.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <p className="text-muted-foreground text-sm">
              All plans include 24/7 support and a 30-day money-back guarantee
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
