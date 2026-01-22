import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Crown, Headphones, Download, Zap, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePlayer } from "@/context/PlayerContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const features = [
  {
    icon: Headphones,
    title: "Ad-free music listening",
    description: "Enjoy uninterrupted music without any advertisements",
  },
  {
    icon: Download,
    title: "Download to listen offline",
    description: "Save your favorites so you can listen even without internet",
  },
  {
    icon: Zap,
    title: "Unlimited skips",
    description: "Skip as many songs as you want, whenever you want",
  },
];

const plans = [
  {
    id: "monthly",
    name: "Premium",
    price: 9.99,
    period: "month",
    description: "For individuals",
    features: ["1 account", "Ad-free music", "Unlimited skips", "Offline listening"],
  },
  {
    id: "yearly",
    name: "Premium Yearly",
    price: 99.99,
    period: "year",
    description: "Save 17% with annual billing",
    features: ["1 account", "Ad-free music", "Unlimited skips", "Offline listening", "2 months free"],
    popular: true,
  },
  {
    id: "family",
    name: "Premium Family",
    price: 15.99,
    period: "month",
    description: "For families",
    features: ["Up to 6 accounts", "Ad-free music", "Unlimited skips", "Offline listening", "Family mix playlist"],
  },
];

export function Premium() {
  const [selectedPlan, setSelectedPlan] = useState("yearly");
  const { currentUser, setCurrentUser } = usePlayer();
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: (planId: string) => apiRequest("POST", "/api/subscribe", { planId }),
    onSuccess: () => {
      setCurrentUser(currentUser ? { ...currentUser, tier: "premium" } : null);
      toast({
        title: "Welcome to Premium!",
        description: "Enjoy ad-free music with unlimited skips.",
      });
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = () => {
    subscribeMutation.mutate(selectedPlan);
  };

  if (currentUser?.tier === "premium") {
    return (
      <div className="p-6 pb-32 overflow-y-auto h-full scrollbar-thin">
        <div className="max-w-2xl mx-auto text-center py-16">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
            <Crown className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-4">You're a Premium member!</h1>
          <p className="text-muted-foreground mb-8">
            Enjoy all the benefits of SoundWave Premium including ad-free listening,
            unlimited skips, and offline downloads.
          </p>
          <Card className="p-6 text-left">
            <h2 className="font-semibold mb-4">Your Premium benefits:</h2>
            <ul className="space-y-3">
              {features.map((feature) => (
                <li key={feature.title} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">{feature.title}</p>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-32 overflow-y-auto h-full scrollbar-thin">
      <div 
        className="relative py-20 px-6 text-center"
        style={{
          background: `linear-gradient(135deg, hsl(var(--primary) / 0.3) 0%, hsl(var(--background)) 70%)`,
        }}
      >
        <h1 className="text-5xl font-bold mb-4">
          Get Premium free for 1 month
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Just $9.99/month after. Cancel anytime.
        </p>
        <div className="flex flex-wrap justify-center gap-8 max-w-4xl mx-auto">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">{feature.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6">
        <h2 className="text-2xl font-bold text-center mb-8">Pick your Premium</h2>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative p-6 cursor-pointer transition-all ${
                selectedPlan === plan.id
                  ? "ring-2 ring-primary"
                  : "hover-elevate"
              }`}
              onClick={() => setSelectedPlan(plan.id)}
              data-testid={`card-plan-${plan.id}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === plan.id
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  }`}
                >
                  {selectedPlan === plan.id && (
                    <Check className="w-3 h-3 text-primary-foreground" />
                  )}
                </div>
              </div>
              <div className="mb-6">
                <span className="text-3xl font-bold">${plan.price}</span>
                <span className="text-muted-foreground">/{plan.period}</span>
              </div>
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <Button
            size="lg"
            className="min-w-64"
            onClick={handleSubscribe}
            disabled={subscribeMutation.isPending}
            data-testid="button-subscribe"
          >
            {subscribeMutation.isPending ? "Processing..." : "Get Premium"}
          </Button>
          <p className="text-xs text-muted-foreground mt-4 max-w-md mx-auto">
            By subscribing, you agree to our Terms of Service. Subscription automatically
            renews monthly until cancelled. Cancel anytime.
          </p>
        </div>

        <div className="mt-16 max-w-2xl mx-auto">
          <h3 className="text-xl font-bold text-center mb-6">
            Free vs Premium
          </h3>
          <div className="rounded-md border overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left p-4 font-medium">Feature</th>
                  <th className="text-center p-4 font-medium">Free</th>
                  <th className="text-center p-4 font-medium text-primary">Premium</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-4">Ad-free listening</td>
                  <td className="p-4 text-center">
                    <X className="w-5 h-5 text-muted-foreground mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Unlimited skips</td>
                  <td className="p-4 text-center">
                    <X className="w-5 h-5 text-muted-foreground mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Offline listening</td>
                  <td className="p-4 text-center">
                    <X className="w-5 h-5 text-muted-foreground mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">High quality audio</td>
                  <td className="p-4 text-center">
                    <X className="w-5 h-5 text-muted-foreground mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Listen with friends</td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                  <td className="p-4 text-center">
                    <Check className="w-5 h-5 text-primary mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
