// src/components/auth/ReferralDialog.tsx
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Copy, Gift } from 'lucide-react';

export default function ReferralDialog({ children }: { children: React.ReactNode }) {
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    // Ensure window.location.origin is only accessed on the client side
    setOrigin(window.location.origin);
  }, []);

  const handleFetchCode = async () => {
    if (referralCode) return; // Don't fetch if we already have it
    setIsLoading(true);
    try {
      const response = await fetch('/api/referral-code');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setReferralCode(data.referralCode);
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : String(error)) || "Could not load your referral link.");
    } finally {
      setIsLoading(false);
    }
  };

  const referralLink = referralCode ? `${origin}/login?ref=${referralCode}` : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied to clipboard!');
  };

  return (
    <Dialog onOpenChange={(open) => open && handleFetchCode()}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Refer a Friend & Earn 50 XP
          </DialogTitle>
          <DialogDescription>
            Share this link with your friends. You&apos;ll receive 50 XP for every friend who signs up!
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="referral-link">Your Unique Referral Link</Label>
              <div className="flex items-center space-x-2">
                <Input id="referral-link" value={referralLink} readOnly />
                <Button type="button" size="icon" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}