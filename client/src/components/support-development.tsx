import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart } from 'lucide-react';

export function SupportDevelopment() {
  return (
      <Card className="w-full max-w-3xl mx-auto" data-testid="card-support-development">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <CardTitle>Community Tool</CardTitle>
          </div>
          <CardDescription>
            This tool is completely free and open source for the Cardano community. No donations or payments required.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              This is a genuine community tool built to help Scavenger participants consolidate their solutions.
              The tool is provided free of charge with no hidden fees, donations, or monetization.
            </p>
            <p className="text-sm text-muted-foreground">
              If you'd like to support similar community tools, consider contributing to open source Cardano projects
              or helping other community members in forums and discussions.
            </p>
          </div>
        </CardContent>
      </Card>
  );
}
