import { useEffect, useState } from "react";
import { User, Building2, Globe, Phone, MapPin, Clock3, Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBusiness } from "@/hooks/use-business";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { business } = useBusiness();
  const { user } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [industry, setIndustry] = useState("");
  const [timezone, setTimezone] = useState("");

  useEffect(() => {
    if (!business) return;
    setBusinessName(business.name || "");
    setWebsiteUrl(business.website_url || "");
    setPhone(business.phone || "");
    setAddress(business.address || "");
    setIndustry(business.industry || "");
    setTimezone(business.timezone || "");
  }, [business]);

  useEffect(() => {
    if (!user) return;

    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.full_name) setFullName(data.full_name);
      });
  }, [user]);

  const saveProfile = async () => {
    if (!user || !business) return;
    setSaving(true);

    const [profileRes, businessRes] = await Promise.all([
      supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName.trim() || null,
        updated_at: new Date().toISOString(),
      }),
      supabase.from("businesses").update({
        name: businessName.trim() || business.name,
        website_url: websiteUrl.trim() || null,
        phone: phone.trim() || null,
        address: address.trim() || null,
        industry: industry.trim() || null,
        timezone: timezone.trim() || null,
      }).eq("id", business.id),
    ]);

    setSaving(false);

    if (profileRes.error || businessRes.error) {
      toast({
        title: "Profile save failed",
        description: profileRes.error?.message || businessRes.error?.message || "Please try again.",
        variant: "destructive",
      });
      return;
    }

    toast({ title: "Profile updated", description: "Your business details are saved." });
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-border/60">
        <CardHeader>
          <CardTitle className="text-xl font-heading">Profile</CardTitle>
          <CardDescription>Essential business details used across your agent, widget and onboarding.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><User className="h-3.5 w-3.5" /> Full Name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="rounded-xl" placeholder="Your name" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> Business Name</Label>
              <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="rounded-xl" placeholder="Business name" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Website</Label>
              <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="rounded-xl" placeholder="https://example.com" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl" placeholder="+91..." />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} className="rounded-xl" placeholder="Business address" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Industry</Label>
              <Input value={industry} onChange={(e) => setIndustry(e.target.value)} className="rounded-xl" placeholder="Salon, clinic, gym..." />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> Timezone</Label>
              <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} className="rounded-xl" placeholder="Asia/Kolkata" />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={saveProfile} disabled={saving} className="rounded-xl gap-2">
              <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
