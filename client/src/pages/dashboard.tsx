import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  BookOpen, 
  FolderOpen, 
  TrendingUp,
  Award,
  Clock
} from "lucide-react";
import type { Participant, Programme, Resource } from "@shared/schema";

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  trend 
}: { 
  title: string; 
  value: string | number; 
  description: string; 
  icon: typeof Users;
  trend?: string;
}) {
  return (
    <Card data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">
          {description}
          {trend && (
            <span className="text-accent ml-1 font-medium">{trend}</span>
          )}
        </p>
      </CardContent>
    </Card>
  );
}

function RecentParticipants({ participants }: { participants: Participant[] }) {
  const recent = participants
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
    .slice(0, 5);

  return (
    <Card className="col-span-full lg:col-span-2" data-testid="card-recent-participants">
      <CardHeader>
        <CardTitle className="text-lg">Recent Participants</CardTitle>
        <CardDescription>Newest members of our creative community</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recent.map((participant) => (
            <div 
              key={participant.id} 
              className="flex items-center justify-between gap-4"
              data-testid={`participant-row-${participant.id}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-medium text-primary">
                    {participant.firstName[0]}{participant.lastName[0]}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {participant.firstName} {participant.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">Age {participant.age}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="w-24 hidden sm:block">
                  <Progress value={participant.progressPercent} className="h-2" />
                </div>
                <Badge 
                  variant={participant.status === "active" ? "default" : participant.status === "graduated" ? "secondary" : "outline"}
                  className="capitalize"
                >
                  {participant.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ActiveProgrammes({ programmes }: { programmes: Programme[] }) {
  const active = programmes.filter(p => p.status === "active").slice(0, 4);

  return (
    <Card className="col-span-full lg:col-span-1" data-testid="card-active-programmes">
      <CardHeader>
        <CardTitle className="text-lg">Active Programmes</CardTitle>
        <CardDescription>Currently running creative tracks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {active.map((programme) => (
            <div 
              key={programme.id}
              className="p-3 rounded-md bg-muted/50"
              data-testid={`programme-card-${programme.id}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="text-sm font-medium truncate">{programme.name}</h4>
                <Badge variant="outline" className="flex-shrink-0">
                  <Clock className="h-3 w-3 mr-1" />
                  {programme.duration}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{programme.participantCount} participants</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function FeaturedResources({ resources }: { resources: Resource[] }) {
  const featured = resources.filter(r => r.isFeatured).slice(0, 3);

  const typeColors: Record<string, string> = {
    guide: "bg-chart-1/10 text-chart-1",
    tutorial: "bg-chart-2/10 text-chart-2",
    tool: "bg-chart-3/10 text-chart-3",
    template: "bg-chart-4/10 text-chart-4",
  };

  return (
    <Card className="col-span-full" data-testid="card-featured-resources">
      <CardHeader>
        <CardTitle className="text-lg">Featured Resources</CardTitle>
        <CardDescription>Essential tools and guides for creative learning</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((resource) => (
            <div 
              key={resource.id}
              className="p-4 rounded-md border hover-elevate cursor-pointer"
              data-testid={`resource-card-${resource.id}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="text-sm font-medium">{resource.title}</h4>
                <Badge 
                  variant="secondary" 
                  className={`capitalize flex-shrink-0 ${typeColors[resource.type] || ""}`}
                >
                  {resource.type}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {resource.description}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <Skeleton className="h-5 w-40 mb-2" />
            <Skeleton className="h-4 w-60" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: participants, isLoading: loadingParticipants } = useQuery<Participant[]>({
    queryKey: ["/api/participants"],
  });

  const { data: programmes, isLoading: loadingProgrammes } = useQuery<Programme[]>({
    queryKey: ["/api/programmes"],
  });

  const { data: resources, isLoading: loadingResources } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  const isLoading = loadingParticipants || loadingProgrammes || loadingResources;

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to Better Youth</p>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  const activeParticipants = participants?.filter(p => p.status === "active").length || 0;
  const activeProgrammes = programmes?.filter(p => p.status === "active").length || 0;
  const totalResources = resources?.length || 0;
  const avgProgress = participants?.length 
    ? Math.round(participants.reduce((sum, p) => sum + p.progressPercent, 0) / participants.length)
    : 0;

  return (
    <div className="p-6" data-testid="page-dashboard">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Better Youth - Empowering young creatives</p>
      </div>

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Active Participants"
            value={activeParticipants}
            description="Young creatives in programmes"
            icon={Users}
            trend="+12% this month"
          />
          <StatCard
            title="Active Programmes"
            value={activeProgrammes}
            description="Currently running tracks"
            icon={BookOpen}
          />
          <StatCard
            title="Resources"
            value={totalResources}
            description="Learning materials available"
            icon={FolderOpen}
          />
          <StatCard
            title="Avg Progress"
            value={`${avgProgress}%`}
            description="Across all participants"
            icon={TrendingUp}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <RecentParticipants participants={participants || []} />
          <ActiveProgrammes programmes={programmes || []} />
        </div>

        <FeaturedResources resources={resources || []} />
      </div>
    </div>
  );
}
