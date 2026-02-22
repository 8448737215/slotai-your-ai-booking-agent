import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, X } from "lucide-react";

const defaultServices = [
  { name: "Haircut", duration: "30 min", price: "₹300" },
  { name: "Hair Color", duration: "90 min", price: "₹1500" },
  { name: "Facial", duration: "45 min", price: "₹800" },
  { name: "Beard Trim", duration: "20 min", price: "₹200" },
];

const defaultAvailability = [
  { day: "Mon", enabled: true, from: "10:00 AM", to: "07:00 PM" },
  { day: "Tue", enabled: true, from: "10:00 AM", to: "07:00 PM" },
  { day: "Wed", enabled: true, from: "10:00 AM", to: "07:00 PM" },
  { day: "Thu", enabled: true, from: "10:00 AM", to: "07:00 PM" },
  { day: "Fri", enabled: true, from: "10:00 AM", to: "07:00 PM" },
  { day: "Sat", enabled: true, from: "10:00 AM", to: "06:00 PM" },
  { day: "Sun", enabled: false, from: "", to: "" },
];

export default function Settings() {
  const [services, setServices] = useState(defaultServices);
  const [availability, setAvailability] = useState(defaultAvailability);

  return (
    <Tabs defaultValue="business" className="space-y-6">
      <TabsList className="rounded-xl bg-muted flex-wrap">
        <TabsTrigger value="business" className="rounded-lg">Business Info</TabsTrigger>
        <TabsTrigger value="services" className="rounded-lg">Services</TabsTrigger>
        <TabsTrigger value="availability" className="rounded-lg">Availability</TabsTrigger>
        <TabsTrigger value="notifications" className="rounded-lg">Notifications</TabsTrigger>
        <TabsTrigger value="account" className="rounded-lg">Account</TabsTrigger>
      </TabsList>

      <TabsContent value="business">
        <Card className="rounded-2xl">
          <CardContent className="pt-6 space-y-4">
            {[
              { label: "Business name", value: "John's Salon" },
              { label: "Website URL", value: "https://johnssalon.com" },
              { label: "Phone number", value: "+91 98765 43210" },
              { label: "Address", value: "123 MG Road, Delhi" },
            ].map(f => (
              <div key={f.label} className="space-y-2">
                <Label className="text-sm">{f.label}</Label>
                <Input defaultValue={f.value} className="rounded-xl" />
              </div>
            ))}
            <div className="space-y-2">
              <Label className="text-sm">Industry</Label>
              <Select defaultValue="salon">
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="salon">Salon</SelectItem>
                  <SelectItem value="clinic">Clinic</SelectItem>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="fitness">Fitness</SelectItem>
                  <SelectItem value="coaching">Coaching</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="rounded-xl">Save Changes</Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="services">
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="space-y-3">
              {services.map((s, i) => (
                <div key={i} className="flex items-center gap-3 bg-muted rounded-xl p-3">
                  <Input defaultValue={s.name} className="rounded-lg flex-1" />
                  <Input defaultValue={s.duration} className="rounded-lg w-24" />
                  <Input defaultValue={s.price} className="rounded-lg w-20" />
                  <button onClick={() => setServices(prev => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="rounded-xl mt-4 gap-1">
              <Plus className="h-3 w-3" /> Add service
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="availability">
        <Card className="rounded-2xl">
          <CardContent className="pt-6 space-y-3">
            {availability.map((a, i) => (
              <div key={a.day} className="flex items-center gap-4">
                <span className="w-10 text-sm font-medium">{a.day}</span>
                <Switch checked={a.enabled} onCheckedChange={(v) => setAvailability(prev => prev.map((x, j) => j === i ? { ...x, enabled: v } : x))} />
                {a.enabled ? (
                  <>
                    <Input defaultValue={a.from} className="rounded-lg w-28 text-sm" />
                    <span className="text-sm text-muted-foreground">to</span>
                    <Input defaultValue={a.to} className="rounded-lg w-28 text-sm" />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </div>
            ))}
            <Button className="rounded-xl mt-4">Save Changes</Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notifications">
        <Card className="rounded-2xl">
          <CardContent className="pt-6 space-y-4">
            {[
              { label: "New booking received", checked: true },
              { label: "Appointment cancelled", checked: true },
              { label: "Daily summary (8am every day)", checked: true },
              { label: "Unanswered AI questions", checked: false },
            ].map(n => (
              <div key={n.label} className="flex items-center justify-between">
                <Label className="text-sm">{n.label}</Label>
                <Switch defaultChecked={n.checked} />
              </div>
            ))}
            <Button className="rounded-xl">Save</Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="account">
        <Card className="rounded-2xl">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">john@salon.com</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl">Change</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Password</p>
                <p className="text-sm text-muted-foreground">••••••••</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl">Change</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Plan</p>
                <p className="text-sm text-muted-foreground">Free</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl text-[hsl(var(--amber))]">Upgrade →</Button>
            </div>
            <div className="border-t pt-4 mt-4">
              <p className="text-sm font-medium text-destructive mb-2">Danger Zone</p>
              <Button variant="outline" size="sm" className="rounded-xl text-destructive border-destructive/30">
                <Trash2 className="h-4 w-4 mr-1" /> Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
