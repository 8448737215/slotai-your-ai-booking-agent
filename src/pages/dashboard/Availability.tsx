import { useEffect, useState, useCallback } from "react";
import { Calendar, Clock, Plus, Trash2, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useBusiness } from "@/hooks/use-business";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface BlockedSlot {
    id: string;
    slot_date: string;
    slot_time: string;
    reason: string | null;
    created_at: string;
}

export default function Availability() {
    const { business } = useBusiness();
    const { toast } = useToast();
    const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchBlockedSlots = useCallback(async () => {
        if (!business?.id) return;
        setLoading(true);
        const { data, error } = await supabase
            .from("blocked_slots")
            .select("*")
            .eq("business_id", business.id)
            .order("slot_date", { ascending: true })
            .order("slot_time", { ascending: true });

        if (error) console.error("Fetch blocked slots error:", error);
        setBlockedSlots((data as BlockedSlot[]) || []);
        setLoading(false);
    }, [business?.id]);

    useEffect(() => {
        fetchBlockedSlots();
    }, [fetchBlockedSlots]);

    const blockSlot = async () => {
        if (!business?.id || !date || !time) {
            toast({ title: "Missing fields", description: "Please select a date and time", variant: "destructive" });
            return;
        }

        setSubmitting(true);
        const { error } = await supabase.from("blocked_slots").insert({
            business_id: business.id,
            slot_date: date,
            slot_time: time,
            reason: reason || null,
        });

        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Slot blocked", description: `Blocked ${date} at ${time}` });
            setDate("");
            setTime("");
            setReason("");
            fetchBlockedSlots();
        }
        setSubmitting(false);
    };

    const unblockSlot = async (id: string) => {
        const { error } = await supabase.from("blocked_slots").delete().eq("id", id);
        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Unblocked", description: "Slot is now available again" });
            fetchBlockedSlots();
        }
    };

    const formatDate = (d: string) => {
        try {
            return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        } catch { return d; }
    };

    const formatTime = (t: string) => {
        if (!t) return "";
        const [h, m] = t.split(":");
        const hour = parseInt(h);
        const ampm = hour >= 12 ? "PM" : "AM";
        const h12 = hour % 12 || 12;
        return `${h12}:${m} ${ampm}`;
    };

    const timeSlots = [
        "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
        "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
        "17:00", "17:30", "18:00", "18:30", "19:00",
    ];

    // Split into upcoming and past
    const today = new Date().toISOString().split("T")[0];
    const upcoming = blockedSlots.filter((s) => s.slot_date >= today);
    const past = blockedSlots.filter((s) => s.slot_date < today);

    return (
        <div className="space-y-6">
            {/* Block a slot form */}
            <Card className="rounded-2xl">
                <CardHeader>
                    <CardTitle className="font-heading text-lg flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Block a Time Slot
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                        Block specific time slots so the AI agent won't book appointments during those times.
                    </p>
                    <div className="grid sm:grid-cols-[1fr_1fr_1.5fr_auto] gap-3 items-end">
                        <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                min={today}
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Time</label>
                            <select
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                            >
                                <option value="">Select time</option>
                                {timeSlots.map((t) => (
                                    <option key={t} value={t}>{formatTime(t)}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Reason (optional)</label>
                            <input
                                type="text"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="e.g., Lunch break, Holiday"
                                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                            />
                        </div>
                        <Button
                            size="sm"
                            className="rounded-xl gap-1"
                            onClick={blockSlot}
                            disabled={submitting || !date || !time}
                        >
                            <Plus className="h-4 w-4" /> Block
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Blocked slots list */}
            <Card className="rounded-2xl">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-heading text-lg flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Blocked Slots
                    </CardTitle>
                    <Button variant="outline" size="sm" className="rounded-xl gap-1" onClick={fetchBlockedSlots}>
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </Button>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p className="text-muted-foreground text-sm">Loading...</p>
                    ) : upcoming.length === 0 && past.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground text-sm">No blocked slots. All times are available for booking.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {upcoming.length > 0 && (
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Upcoming</p>
                                    <div className="space-y-2">
                                        {upcoming.map((slot) => (
                                            <div
                                                key={slot.id}
                                                className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        <span className="text-sm font-medium">{formatDate(slot.slot_date)}</span>
                                                        <span className="text-sm text-muted-foreground ml-2">at {formatTime(slot.slot_time)}</span>
                                                    </div>
                                                    {slot.reason && (
                                                        <Badge variant="secondary" className="text-xs">{slot.reason}</Badge>
                                                    )}
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="rounded-xl text-destructive hover:text-destructive"
                                                    onClick={() => unblockSlot(slot.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {past.length > 0 && (
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Past</p>
                                    <div className="space-y-2 opacity-50">
                                        {past.slice(0, 5).map((slot) => (
                                            <div
                                                key={slot.id}
                                                className="flex items-center justify-between p-3 rounded-xl bg-muted/30"
                                            >
                                                <div>
                                                    <span className="text-sm">{formatDate(slot.slot_date)}</span>
                                                    <span className="text-sm text-muted-foreground ml-2">at {formatTime(slot.slot_time)}</span>
                                                    {slot.reason && <span className="text-xs text-muted-foreground ml-2">· {slot.reason}</span>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
