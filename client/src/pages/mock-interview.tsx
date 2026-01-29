import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  MessageCircle, 
  Send, 
  PlayCircle, 
  CheckCircle2, 
  User, 
  Bot,
  Trophy,
  TrendingUp,
  AlertCircle,
  History,
  Loader2
} from "lucide-react";
import { useState } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Participant, Programme, MockInterview, InterviewMessage } from "@shared/schema";

interface InterviewWithMessages extends MockInterview {
  messages: InterviewMessage[];
}

interface InterviewResponse {
  interview: MockInterview;
  messages: InterviewMessage[];
  feedback: string;
  strengths: string[];
  improvements: string[];
  score: number;
  isComplete: boolean;
}

export default function MockInterviewPage() {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("part-1");
  const [roleTitle, setRoleTitle] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [activeInterviewId, setActiveInterviewId] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<{
    feedback: string;
    strengths: string[];
    improvements: string[];
    score: number;
  } | null>(null);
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

  const { data: interviews = [], isLoading: loadingInterviews } = useQuery<MockInterview[]>({
    queryKey: ["/api/mock-interviews", { participantId: selectedParticipantId }],
    queryFn: async () => {
      const res = await fetch(`/api/mock-interviews?participantId=${selectedParticipantId}`);
      return res.json();
    },
    enabled: !!selectedParticipantId,
  });

  const { data: activeInterview, isLoading: loadingActiveInterview } = useQuery<InterviewWithMessages>({
    queryKey: ["/api/mock-interviews", activeInterviewId],
    enabled: !!activeInterviewId,
  });

  const isLoading = loadingParticipants || loadingParticipant || loadingProgramme || loadingInterviews;

  const startInterviewMutation = useMutation({
    mutationFn: async () => {
      if (!participant?.programmeId) throw new Error("No programme selected");
      const res = await apiRequest("POST", "/api/mock-interviews", {
        participantId: selectedParticipantId,
        programmeId: participant.programmeId,
        roleTitle: roleTitle || "Junior Creative",
        createdAt: new Date().toISOString(),
      });
      return res.json() as Promise<InterviewWithMessages>;
    },
    onSuccess: (data) => {
      setActiveInterviewId(data.id);
      setLastFeedback(null);
      queryClient.invalidateQueries({ queryKey: ["/api/mock-interviews"] });
      toast({ title: "Interview started", description: "Good luck with your practice!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start interview. Please try again.", variant: "destructive" });
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (answer: string) => {
      if (!activeInterviewId) throw new Error("No active interview");
      const res = await apiRequest("POST", `/api/mock-interviews/${activeInterviewId}/respond`, { answer });
      return res.json() as Promise<InterviewResponse>;
    },
    onSuccess: (data) => {
      setCurrentAnswer("");
      setLastFeedback({
        feedback: data.feedback,
        strengths: data.strengths,
        improvements: data.improvements,
        score: data.score,
      });
      if (data.isComplete) {
        setActiveInterviewId(null);
        toast({ title: "Interview complete!", description: "Check your results below." });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/mock-interviews"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit answer. Please try again.", variant: "destructive" });
    },
  });

  const endInterviewMutation = useMutation({
    mutationFn: async () => {
      if (!activeInterviewId) throw new Error("No active interview");
      const res = await apiRequest("POST", `/api/mock-interviews/${activeInterviewId}/complete`, {});
      return res.json();
    },
    onSuccess: () => {
      setActiveInterviewId(null);
      setLastFeedback(null);
      queryClient.invalidateQueries({ queryKey: ["/api/mock-interviews"] });
      toast({ title: "Interview ended", description: "Your progress has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to end interview. Please try again.", variant: "destructive" });
    },
  });

  const getRoleOptions = () => {
    if (!programme) return [];
    const rolesByCategory: Record<string, string[]> = {
      "digital-art": ["Junior Graphic Designer", "UI/UX Designer", "Digital Illustrator", "Creative Assistant"],
      "music": ["Junior Music Producer", "Audio Engineer", "Sound Designer", "Studio Assistant"],
      "video": ["Video Editor", "Content Creator", "Videographer", "Motion Graphics Designer"],
      "coding": ["Junior Developer", "Web Developer", "Game Developer", "Tech Apprentice"],
    };
    return rolesByCategory[programme.category] || ["Junior Creative", "Creative Assistant"];
  };

  const completedInterviews = interviews.filter(i => i.status === "completed");
  const averageScore = completedInterviews.length > 0 
    ? Math.round(completedInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) / completedInterviews.length)
    : 0;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mock Interviews</h1>
            <p className="text-muted-foreground">Practice interview skills with AI-powered feedback</p>
          </div>
          <Skeleton className="h-10 w-[250px]" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Mock Interviews</h1>
          <p className="text-muted-foreground">Practice interview skills with AI-powered feedback</p>
        </div>
        <Select value={selectedParticipantId} onValueChange={(val) => {
          setSelectedParticipantId(val);
          setActiveInterviewId(null);
        }}>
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

      {participant && programme && !activeInterviewId && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-start-interview">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-primary" />
                Start New Interview
              </CardTitle>
              <CardDescription>
                Practice interviewing for roles in {programme.category.replace("-", " ")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role you're applying for</Label>
                <Select value={roleTitle} onValueChange={setRoleTitle}>
                  <SelectTrigger data-testid="select-role">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {getRoleOptions().map(role => (
                      <SelectItem key={role} value={role} data-testid={`select-role-${role}`}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="custom-role">Or enter a custom role</Label>
                <Input
                  id="custom-role"
                  placeholder="e.g., Junior Motion Designer"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  data-testid="input-custom-role"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                onClick={() => startInterviewMutation.mutate()}
                disabled={!roleTitle || startInterviewMutation.isPending}
                data-testid="button-start-interview"
              >
                {startInterviewMutation.isPending ? "Starting..." : "Start Interview"}
              </Button>
            </CardFooter>
          </Card>

          <Card data-testid="card-stats">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Your Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted">
                  <div className="text-3xl font-bold text-primary" data-testid="text-interview-count">
                    {completedInterviews.length}
                  </div>
                  <div className="text-sm text-muted-foreground">Interviews Completed</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400" data-testid="text-average-score">
                    {averageScore}%
                  </div>
                  <div className="text-sm text-muted-foreground">Average Score</div>
                </div>
              </div>
              {completedInterviews.length === 0 && (
                <p className="text-sm text-muted-foreground text-center">
                  Complete your first interview to start tracking your progress!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeInterview && (
        <Card data-testid="card-active-interview">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  Interview: {activeInterview.roleTitle}
                </CardTitle>
                <CardDescription>Answer each question thoughtfully. You'll receive feedback after each response.</CardDescription>
              </div>
              <Button 
                variant="outline" 
                onClick={() => endInterviewMutation.mutate()}
                disabled={endInterviewMutation.isPending}
                data-testid="button-end-interview"
              >
                End Interview
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {activeInterview.messages?.map((message, index) => (
                <div 
                  key={message.id || index}
                  className={`flex gap-3 ${message.role === "candidate" ? "justify-end" : ""}`}
                  data-testid={`message-${message.role}-${index}`}
                >
                  {message.role === "interviewer" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === "interviewer" 
                      ? "bg-muted" 
                      : "bg-primary text-primary-foreground"
                  }`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                  {message.role === "candidate" && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {lastFeedback && (
              <div className="mt-4 p-4 rounded-lg bg-muted/50 border space-y-3" data-testid="div-feedback">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="font-medium">Feedback on your answer</span>
                  <Badge variant="secondary" data-testid="badge-score">Score: {lastFeedback.score}/10</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{lastFeedback.feedback}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Strengths
                    </span>
                    <ul className="text-sm text-muted-foreground list-disc list-inside">
                      {lastFeedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-orange-600 dark:text-orange-400 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> Areas to Improve
                    </span>
                    <ul className="text-sm text-muted-foreground list-disc list-inside">
                      {lastFeedback.improvements.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <Separator />

            <div className="flex gap-2">
              <Textarea
                placeholder="Type your answer here..."
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                className="min-h-[100px]"
                data-testid="textarea-answer"
              />
            </div>
            <Button 
              className="w-full" 
              onClick={() => submitAnswerMutation.mutate(currentAnswer)}
              disabled={!currentAnswer.trim() || submitAnswerMutation.isPending}
              data-testid="button-submit-answer"
            >
              {submitAnswerMutation.isPending ? (
                "Getting feedback..."
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Answer
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {completedInterviews.length > 0 && !activeInterviewId && (
        <Card data-testid="card-interview-history">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Interview History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {completedInterviews.map(interview => (
                <div 
                  key={interview.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted"
                  data-testid={`interview-history-${interview.id}`}
                >
                  <div>
                    <p className="font-medium">{interview.roleTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {interview.completedAt ? new Date(interview.completedAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge 
                      variant={interview.overallScore && interview.overallScore >= 70 ? "default" : "secondary"}
                      data-testid={`badge-score-${interview.id}`}
                    >
                      Score: {interview.overallScore}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!participant?.programmeId && (
        <Card>
          <CardContent className="p-8 text-center">
            <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Programme Enrolled</h3>
            <p className="mt-2 text-muted-foreground">
              Select a participant who is enrolled in a programme to start mock interviews.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
