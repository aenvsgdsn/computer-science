import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Plus, BookOpen, Video, FileText, ExternalLink, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LevelType, Material } from "@/lib/supabase-helpers";
import { useToast } from "@/hooks/use-toast";

type MaterialType = "video" | "document" | "link" | "flashcard";

interface MaterialsManagerProps {
  courseId: string;
  beginnerMaterials: Material[];
  intermediateMaterials: Material[];
  advancedMaterials: Material[];
  onUpdate: () => void;
}

export const MaterialsManager = ({
  courseId,
  beginnerMaterials,
  intermediateMaterials,
  advancedMaterials,
  onUpdate,
}: MaterialsManagerProps) => {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [activeLevel, setActiveLevel] = useState<LevelType>("beginner");
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState<MaterialType>("document");
  const [newUrl, setNewUrl] = useState("");

  const getMaterialsByLevel = (level: LevelType): Material[] => {
    switch (level) {
      case "beginner":
        return beginnerMaterials;
      case "intermediate":
        return intermediateMaterials;
      case "advanced":
        return advancedMaterials;
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4 text-destructive" />;
      case "document":
        return <FileText className="w-4 h-4 text-primary" />;
      case "link":
        return <ExternalLink className="w-4 h-4 text-accent" />;
      case "flashcard":
        return <BookOpen className="w-4 h-4 text-success" />;
    }
  };

  const handleAddMaterial = async () => {
    if (!newTitle.trim()) {
      toast({
        title: "Missing title",
        description: "Please enter a material title.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const newMaterial: Material = {
        title: newTitle.trim(),
        type: newType,
        url: newUrl.trim() || undefined,
        content: newDescription.trim() || undefined,
      };

      const currentMaterials = getMaterialsByLevel(activeLevel);
      const updatedMaterials = [...currentMaterials, newMaterial];

      const updateField = `${activeLevel}_materials`;
      const { error } = await supabase
        .from("courses")
        .update({ [updateField]: updatedMaterials })
        .eq("id", courseId);

      if (error) throw error;

      toast({
        title: "Material added!",
        description: `Added to ${activeLevel} level materials.`,
      });

      setIsAddOpen(false);
      setNewTitle("");
      setNewDescription("");
      setNewType("document");
      setNewUrl("");
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add material.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMaterial = async (level: LevelType, index: number) => {
    try {
      const currentMaterials = getMaterialsByLevel(level);
      const updatedMaterials = currentMaterials.filter((_, i) => i !== index);

      const updateField = `${level}_materials`;
      const { error } = await supabase
        .from("courses")
        .update({ [updateField]: updatedMaterials })
        .eq("id", courseId);

      if (error) throw error;

      toast({
        title: "Material removed",
        description: "The material has been removed from the course.",
      });

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove material.",
        variant: "destructive",
      });
    }
  };

  const renderMaterialsList = (level: LevelType) => {
    const materials = getMaterialsByLevel(level);
    
    if (materials.length === 0) {
      return (
        <div className="text-center py-8">
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            No materials added yet for {level} level.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setActiveLevel(level);
              setIsAddOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add First Material
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {materials.map((material, index) => (
          <div
            key={index}
            className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-primary/30 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              {getMaterialIcon(material.type)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium truncate">{material.title}</h4>
              <p className="text-xs text-muted-foreground capitalize">{material.type}</p>
            </div>
            {material.url && (
              <Button variant="ghost" size="sm" asChild>
                <a href={material.url} target="_blank" rel="noopener noreferrer">
                  Open
                </a>
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleRemoveMaterial(level, index)}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Course Materials</CardTitle>
            <CardDescription>
              Add learning materials for each level
            </CardDescription>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Material
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Course Material</DialogTitle>
                <DialogDescription>
                  Add a new learning resource for students
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Level</Label>
                  <Select value={activeLevel} onValueChange={(v) => setActiveLevel(v as LevelType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Material title"
                  />
                </div>
                <div>
                  <Label>Type</Label>
                  <Select value={newType} onValueChange={(v) => setNewType(v as MaterialType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="document">Document</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="link">External Link</SelectItem>
                      <SelectItem value="flashcard">Flashcard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>URL (optional)</Label>
                  <Input
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>Description (optional)</Label>
                  <Textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Brief description..."
                    rows={2}
                  />
                </div>
                <Button onClick={handleAddMaterial} className="w-full" disabled={isSaving}>
                  {isSaving ? "Adding..." : "Add Material"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="beginner">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="beginner" className="flex items-center gap-2">
              <span className="hidden sm:inline">Beginner</span>
              <span className="text-xs">({beginnerMaterials.length})</span>
            </TabsTrigger>
            <TabsTrigger value="intermediate" className="flex items-center gap-2">
              <span className="hidden sm:inline">Intermediate</span>
              <span className="text-xs">({intermediateMaterials.length})</span>
            </TabsTrigger>
            <TabsTrigger value="advanced" className="flex items-center gap-2">
              <span className="hidden sm:inline">Advanced</span>
              <span className="text-xs">({advancedMaterials.length})</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="beginner" className="mt-4">
            {renderMaterialsList("beginner")}
          </TabsContent>
          <TabsContent value="intermediate" className="mt-4">
            {renderMaterialsList("intermediate")}
          </TabsContent>
          <TabsContent value="advanced" className="mt-4">
            {renderMaterialsList("advanced")}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
