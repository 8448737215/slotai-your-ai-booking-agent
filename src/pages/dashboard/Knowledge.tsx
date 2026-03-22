import { useState, useEffect } from "react";
import { useBusiness } from "@/hooks/use-business";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, FileText, Globe, RefreshCw, Database, File, Trash2, ShieldCheck, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TrainingSource {
  id: string;
  type: string;
  source_url: string | null;
  file_name: string | null;
  status: string;
  created_at: string;
}

export default function Knowledge() {
  const { business, chatbot, refetchChatbot } = useBusiness();
  const { toast } = useToast();
  
  const [sources, setSources] = useState<TrainingSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (chatbot?.id) {
      fetchSources();
    }
  }, [chatbot?.id]);

  const fetchSources = async () => {
    if (!chatbot) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("training_sources")
      .select("id, type, source_url, file_name, status, created_at")
      .eq("chatbot_id", chatbot.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching sources:", error);
    } else {
      setSources(data || []);
    }
    setLoading(false);
  };

  const handleAddKnowledge = async () => {
    if (!business || !chatbot) return;
    if (!newTitle.trim()) return toast({ title: "Title Required", variant: "destructive" });
    if (!newText.trim() || newText.length < 50) {
      return toast({ title: "Content too short", description: "Please provide at least 50 characters of text.", variant: "destructive" });
    }

    setIsAdding(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-train", {
        body: {
          business_id: business.id,
          chatbot_id: chatbot.id,
          phase: "add-knowledge",
          title: newTitle,
          raw_text: newText,
        },
      });

      if (error) throw new Error(error.message || "Failed to add knowledge");
      if (data?.error) throw new Error(data.error);

      toast({ title: "Knowledge Added!", description: `Successfully embedded ${data?.chunks_added || 0} chunks.` });
      setNewTitle("");
      setNewText("");
      setShowAddForm(false);
      fetchSources();
      refetchChatbot(); // Updates total chunks
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteSource = async (id: string, type: string) => {
    if (type === "url") {
      return toast({ title: "Cannot delete base URL", description: "The main website source cannot be deleted individually. Retrain the agent to replace it.", variant: "destructive" });
    }

    if (!confirm("Are you sure you want to delete this custom knowledge source?")) return;

    setIsDeleting(id);
    try {
      // Delete from training_sources. Documents cascade or sit orphaned (we should delete associated documents manually since we used source_url)
      const source = sources.find(s => s.id === id);
      if (source?.source_url) {
        await supabase.from("documents").delete().eq("chatbot_id", chatbot!.id).eq("source_url", source.source_url);
      }
      await supabase.from("training_sources").delete().eq("id", id);
      
      toast({ title: "Knowledge Source Deleted" });
      fetchSources();
      refetchChatbot();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-heading font-semibold text-foreground">Knowledge Base</h1>
        <p className="text-muted-foreground mt-2">Manage the data sources your AI uses to form its memory.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Memory Stats Card */}
        <Card className="md:col-span-1 h-fit shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              AI Memory Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-bold">{chatbot?.total_chunks || 0}</p>
              <p className="text-xs text-muted-foreground">Total Vector Chunks</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{sources.length}</p>
              <p className="text-xs text-muted-foreground">Active Sources</p>
            </div>
          </CardContent>
        </Card>

        {/* Sources List & Add Form */}
        <div className="md:col-span-3 space-y-6">
          {!showAddForm ? (
            <Card className="shadow-sm border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-lg">Active Sources</CardTitle>
                  <CardDescription>All indexed websites and documents</CardDescription>
                </div>
                <Button onClick={() => setShowAddForm(true)} className="rounded-xl gap-2 font-medium">
                  <Plus className="h-4 w-4" /> Add Source
                </Button>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : sources.length === 0 ? (
                  <div className="text-center p-8 border border-dashed rounded-xl bg-muted/30">
                    <FileText className="h-8 w-8 mx-auto text-muted-foreground mb-3 opacity-50" />
                    <p className="text-sm text-foreground font-medium">No custom sources added</p>
                    <p className="text-xs text-muted-foreground mt-1">Add raw documentation, pricing tables, or policies.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sources.map((source) => (
                      <div key={source.id} className="flex items-center justify-between p-4 rounded-xl border border-border/60 bg-card hover:border-border transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center ${source.type === 'url' ? 'bg-blue-500/10 text-blue-500' : 'bg-primary/10 text-primary'}`}>
                            {source.type === 'url' ? <Globe className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm flex items-center gap-2">
                              {source.type === 'url' ? source.source_url : source.file_name}
                              {source.type === 'url' && <Badge variant="secondary" className="text-[9px]">PRIMARY</Badge>}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-muted-foreground">
                                Added {new Date(source.created_at).toLocaleDateString()}
                              </span>
                              <span className="text-muted-foreground/30">•</span>
                              <span className="text-xs text-green font-medium flex items-center gap-1">
                                <ShieldCheck className="h-3 w-3" /> Indexed
                              </span>
                            </div>
                          </div>
                        </div>
                        {source.type !== 'url' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteSource(source.id, source.type)}
                            disabled={isDeleting === source.id}
                          >
                            {isDeleting === source.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-sm border-border animate-in slide-in-from-bottom-2 fade-in">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Add Knowledge Source</CardTitle>
                <CardDescription>Paste raw text, pricing info, rules, or internal documentation.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex gap-3 text-sm text-foreground/80 mb-2 mt-[-10px]">
                  <Info className="h-5 w-5 text-primary shrink-0" />
                  <p>When you add custom knowledge, the AI immediately vectorizes and learns it. <strong className="text-foreground">Custom documents are safely preserved</strong> even if you re-train your AI on your website later.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Source Title</label>
                  <Input 
                    placeholder="e.g., Return Policy Fall 2026" 
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)} 
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Raw Text Content</label>
                    <span className="text-xs text-muted-foreground">{newText.length} / 20,000 chars</span>
                  </div>
                  <Textarea 
                    placeholder="Paste your text here. The more detailed and structured, the better the AI can answer."
                    className="min-h-[250px] rounded-xl font-mono text-xs p-4"
                    value={newText}
                    onChange={e => setNewText(e.target.value.slice(0, 20000))} // limit to 20k to avoid huge payloads
                  />
                </div>
                
                <div className="pt-2 flex items-center gap-3">
                  <Button onClick={handleAddKnowledge} disabled={isAdding} className="rounded-xl px-8 gap-2">
                    {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                    {isAdding ? "Vectorizing..." : "Learn Knowledge"}
                  </Button>
                  <Button variant="ghost" className="rounded-xl" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
