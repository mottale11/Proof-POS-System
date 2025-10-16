
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-headline">Settings</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Taxes</CardTitle>
            <CardDescription>Manage tax rates and settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tax-rate">Default Tax Rate (%)</Label>
              <Input id="tax-rate" name="tax-rate" type="number" defaultValue="8" />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4 shadow-sm">
              <div className="space-y-0.5">
                  <Label htmlFor="tax-timing">Apply Tax Before Discount</Label>
                  <p className="text-xs text-muted-foreground">
                    Calculate tax on the pre-discount subtotal.
                  </p>
              </div>
              <Switch id="tax-timing" name="tax-timing" />
            </div>
            <Button className="w-full">Save Tax Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Discounts</CardTitle>
            <CardDescription>Manage automatic discount rules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="happy-hour">Happy Hour Discount (%)</Label>
                <Input id="happy-hour" name="happy-hour" type="number" defaultValue="15" />
            </div>
             <div className="flex items-center justify-between rounded-lg border p-4 shadow-sm">
               <div className="space-y-0.5">
                  <Label htmlFor="enable-happy-hour">Enable Happy Hour</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically apply happy hour discount.
                  </p>
              </div>
              <Switch id="enable-happy-hour" name="enable-happy-hour" defaultChecked />
            </div>
            <Button className="w-full">Save Discount Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System</CardTitle>
            <CardDescription>General system settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between rounded-lg border p-4 shadow-sm">
              <p className="text-sm font-medium">Dark Mode</p>
              <Switch id="dark-mode" name="dark-mode" defaultChecked disabled />
            </div>
            <div className="pt-4 text-center text-xs text-muted-foreground">
                <p>Proof POS v1.0.0</p>
                <p>Sophistication in every sale.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
