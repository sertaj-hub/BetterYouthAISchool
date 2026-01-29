import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Users, 
  Clock, 
  Palette, 
  Music, 
  Video, 
  Code,
  Trash2
} from "lucide-react";
import type { Programme, InsertProgramme } from "@shared/schema";

const categoryIcons: Record<string, typeof Palette> = {
  "digital-art": Palette,
  "music": Music,
  "video": Video,
  "design": Palette,
  "coding": Code,
};

const categoryColors: Record<string, string> = {
  "digital-art": "bg-chart-1/10 text-chart-1",
  "music": "bg-chart-2/10 text-chart-2",
  "video": "bg-chart-3/10 text-chart-3",
  "design": "bg-chart-4/10 text-chart-4",
  "coding": "bg-chart-5/10 text-chart-5",
};

function AddProgrammeDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    duration: "",
    status: "upcoming",
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertProgramme) => {
      return apiRequest("POST", "/api/programmes", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programmes"] });
      setOpen(false);
      setFormData({ name: "", description: "", category: "", duration: "", status: "upcoming" });
      toast({
        title: "Programme created",
        description: "The new programme has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create programme. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      name: formData.name,
      description: formData.description,
      category: formData.category,
      duration: formData.duration,
      status: formData.status,
      participantCount: 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-programme">
          <Plus className="h-4 w-4 mr-2" />
          Create Programme
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Programme</DialogTitle>
            <DialogDescription>
              Set up a new creative learning track for participants.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Programme Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter programme name"
                required
                data-testid="input-programme-name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the programme objectives and content"
                required
                data-testid="input-programme-description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger data-testid="select-programme-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="digital-art">Digital Art</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 8 weeks"
                  required
                  data-testid="input-programme-duration"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger data-testid="select-programme-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-programme">
              {mutation.isPending ? "Creating..." : "Create Programme"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProgrammeCard({ programme }: { programme: Programme }) {
  const { toast } = useToast();
  const Icon = categoryIcons[programme.category] || Palette;

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/programmes/${programme.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programmes"] });
      toast({
        title: "Programme deleted",
        description: "The programme has been removed.",
      });
    },
  });

  const statusColors: Record<string, string> = {
    active: "bg-accent text-accent-foreground",
    upcoming: "bg-chart-3/10 text-chart-3",
    completed: "bg-muted text-muted-foreground",
  };

  return (
    <Card className="hover-elevate" data-testid={`card-programme-${programme.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className={`w-10 h-10 rounded-md flex items-center justify-center ${categoryColors[programme.category] || "bg-muted"}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant="secondary"
              className={`capitalize ${statusColors[programme.status]}`}
            >
              {programme.status}
            </Badge>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              data-testid={`button-delete-programme-${programme.id}`}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
        <CardTitle className="text-lg mt-3">{programme.name}</CardTitle>
        <CardDescription className="line-clamp-2">{programme.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{programme.participantCount} participants</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{programme.duration}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Card key={i}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <Skeleton className="h-10 w-10 rounded-md" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-5 w-40 mt-3" />
            <Skeleton className="h-4 w-full mt-2" />
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Programmes() {
  const [filter, setFilter] = useState<string>("all");

  const { data: programmes, isLoading } = useQuery<Programme[]>({
    queryKey: ["/api/programmes"],
  });

  const filteredProgrammes = programmes?.filter((p) => {
    return filter === "all" || p.status === filter;
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Programmes</h1>
          <p className="text-muted-foreground">Creative learning tracks for young people</p>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="p-6" data-testid="page-programmes">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Programmes</h1>
          <p className="text-muted-foreground">Creative learning tracks for young people</p>
        </div>
        <AddProgrammeDialog />
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "active", "upcoming", "completed"].map((status) => (
          <Button
            key={status}
            variant={filter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(status)}
            className="capitalize"
            data-testid={`button-filter-${status}`}
          >
            {status === "all" ? "All Programmes" : status}
          </Button>
        ))}
      </div>

      {filteredProgrammes && filteredProgrammes.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProgrammes.map((programme) => (
            <ProgrammeCard key={programme.id} programme={programme} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No programmes found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {filter !== "all" 
                ? "Try a different filter" 
                : "Create your first programme to get started"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
