import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Clock, CheckCircle2, PlayCircle, Lock, Trophy, Loader2 } from "lucide-react";
import { useState } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Participant, Programme, LearningModule, ModuleProgress } from "@shared/schema";

export default function MyLearning() {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("part-1");
  const { toast } = useToast();

  const { data: participants = [], isLoading: loadingParticipants } = useQuery<Participant[]>({
    queryKey: ["/api/participants"],
  });

  const { data: participant, isLoading: loadingParticipant } = useQuery<Participant>({
    queryKey: ["/api/participants", selectedParticipantId],
    enabled: !!selectedParticipantId,
  });

  const { data: programme, isLoading: loadingProgramme } = useQuery<Programme>({
    queryKey: ["/api/programmes", participant?.programmeId],
    enabled: !!participant?.programmeId,
  });

  const { data: modules = [], isLoading: loadingModules } = useQuery<LearningModule[]>({
    queryKey: ["/api/learning-modules", { programmeId: participant?.programmeId }],
    queryFn: async () => {
      if (!participant?.programmeId) return [];
      const res = await fetch(`/api/learning-modules?programmeId=${participant.programmeId}`);
      return res.json();
    },
    enabled: !!participant?.programmeId,
  });

  const { data: progress = [], isLoading: loadingProgress } = useQuery<ModuleProgress[]>({
    queryKey: ["/api/module-progress", { participantId: selectedParticipantId }],
    queryFn: async () => {
      const res = await fetch(`/api/module-progress?participantId=${selectedParticipantId}`);
      return res.json();
    },
    enabled: !!selectedParticipantId,
  });

  const isLoading = loadingParticipants || loadingParticipant || loadingProgramme || loadingModules || loadingProgress;

  const startModuleMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      const res = await apiRequest("POST", "/api/module-progress", {
        participantId: selectedParticipantId,
        moduleId,
        status: "in_progress",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/module-progress"] });
      toast({ title: "Module started", description: "Good luck with your learning!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start module. Please try again.", variant: "destructive" });
    },
  });

  const completeModuleMutation = useMutation({
    mutationFn: async ({ progressId, score }: { progressId: string; score: number }) => {
      const res = await apiRequest("PATCH", `/api/module-progress/${progressId}`, {
        status: "completed",
        completedAt: new Date().toISOString().split("T")[0],
        score,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/module-progress"] });
      toast({ title: "Module completed!", description: "Well done! Keep up the great work." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete module. Please try again.", variant: "destructive" });
    },
  });

  const getModuleProgress = (moduleId: string) => {
    return progress.find(p => p.moduleId === moduleId);
  };

  const completedCount = progress.filter(p => p.status === "completed").length;
  const totalModules = modules.length;
  const overallProgress = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const getStatusIcon = (status: string | undefined) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "in_progress":
        return <PlayCircle className="h-5 w-5 text-primary" />;
      default:
        return <Lock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      intro: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      core: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      advanced: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      project: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    };
    return colors[category] || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Learning</h1>
            <p className="text-muted-foreground">Track your progress and complete learning modules</p>
          </div>
          <Skeleton className="h-10 w-[250px]" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-96" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">My Learning</h1>
          <p className="text-muted-foreground">Track your progress and complete learning modules</p>
        </div>
        <Select value={selectedParticipantId} onValueChange={setSelectedParticipantId}>
          <SelectTrigger className="w-[250px]" data-testid="select-participant">
            <SelectValue placeholder="Select participant" />
          </SelectTrigger>
          <SelectContent>
            {participants.filter(p => p.programmeId).map(p => (
              <SelectItem key={p.id} value={p.id} data-testid={`select-participant-${p.id}`}>
                {p.firstName} {p.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {participant && programme && (
        <>
          <Card data-testid="card-programme-overview">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <CardTitle>{programme.name}</CardTitle>
              </div>
              <CardDescription>{programme.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-muted-foreground" data-testid="text-progress-percent">
                    {completedCount} of {totalModules} modules completed ({overallProgress}%)
                  </span>
                </div>
                <Progress value={overallProgress} className="h-3" data-testid="progress-bar" />
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{programme.duration}</span>
                  </div>
                  <Badge variant="secondary">{programme.category}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <h2 className="text-xl font-semibold">Learning Modules</h2>
            {modules.map((module, index) => {
              const moduleProgress = getModuleProgress(module.id);
              const isLocked = !moduleProgress && index > 0 && !getModuleProgress(modules[index - 1]?.id);
              
              return (
                <Card 
                  key={module.id} 
                  className={`transition-all ${moduleProgress?.status === "completed" ? "border-green-200 dark:border-green-800" : ""}`}
                  data-testid={`card-module-${module.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                          {getStatusIcon(moduleProgress?.status)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium" data-testid={`text-module-title-${module.id}`}>
                              {module.order}. {module.title}
                            </h3>
                            <Badge className={getCategoryBadge(module.category)}>
                              {module.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{module.description}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {module.estimatedHours} hours
                            </span>
                            {moduleProgress?.score && (
                              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                <Trophy className="h-3 w-3" />
                                Score: {moduleProgress.score}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!moduleProgress && !isLocked && (
                          <Button
                            onClick={() => startModuleMutation.mutate(module.id)}
                            disabled={startModuleMutation.isPending}
                            data-testid={`button-start-module-${module.id}`}
                          >
                            Start Module
                          </Button>
                        )}
                        {moduleProgress?.status === "in_progress" && (
                          <Button
                            onClick={() => completeModuleMutation.mutate({ 
                              progressId: moduleProgress.id, 
                              score: Math.floor(Math.random() * 20) + 80 
                            })}
                            disabled={completeModuleMutation.isPending}
                            data-testid={`button-complete-module-${module.id}`}
                          >
                            Mark Complete
                          </Button>
                        )}
                        {moduleProgress?.status === "completed" && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            Completed
                          </Badge>
                        )}
                        {isLocked && (
                          <Badge variant="outline" className="text-muted-foreground">
                            Complete previous module first
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {!participant?.programmeId && (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Programme Enrolled</h3>
            <p className="mt-2 text-muted-foreground">
              Select a participant who is enrolled in a programme to view their learning modules.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
