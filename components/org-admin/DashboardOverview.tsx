import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { Progress } from "./ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Users, FileText, Briefcase, BarChart3 } from "lucide-react";
import { InterviewVolumeChart } from "./InterviewVolumeChart";
import { OverviewProps } from "@/types";

export const DashboardOverview = ({
  planName,
  interviewsUsed,
  interviewsLimit,
  usersCount,
  usersLimit,
  endDate,
  interviewsThisMonth,
  monthlyChangePercentage,
  recentInterviews,
}: OverviewProps) => {
  const interviewQuotaPercentage =
    interviewsLimit > 0 ? (interviewsUsed / interviewsLimit) * 100 : 0;
  const userQuotaPercentage =
    usersLimit > 0 ? (usersCount / usersLimit) * 100 : 0;

  return (
    <div className="space-y-8">
      <div>
        <h5 className="text-3xl font-bold text-slate-900 dark:text-white">
          Overview
        </h5>
        <p className="mt-1 text-slate-600 dark:text-gray-400">
          A summary of your organization's activity.
        </p>
      </div>

      {/* Key Metric Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 theme-text">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quota Usage</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {interviewsUsed} / {interviewsLimit}
            </div>
            <p className="text-xs text-muted-foreground">Interviews Used</p>
            <Progress value={interviewQuotaPercentage} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 theme-text">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usersCount} / {usersLimit}
            </div>
            <p className="text-xs text-muted-foreground">User seats filled</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{planName}</div>
            <p className="text-xs text-muted-foreground theme-text">
              {endDate
                ? `Renews on ${new Date(endDate).toLocaleDateString()}`
                : "Status: Pending"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Interviews This Month
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{interviewsThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              {monthlyChangePercentage >= 0
                ? `+${monthlyChangePercentage}%`
                : `${monthlyChangePercentage}%`}{" "}
              from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3 theme-text">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Interview Volume</CardTitle>
            <CardDescription>
              Number of interviews conducted in the last 30 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <InterviewVolumeChart />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInterviews.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center">
                      No recent interviews
                    </TableCell>
                  </TableRow>
                ) : (
                  recentInterviews.map((interview) => (
                    <TableRow key={interview.id}>
                      <TableCell>
                        <div className="font-medium">{interview.candidate}</div>
                        <div className="text-xs text-muted-foreground">
                          {interview.date}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            interview.status === "Completed"
                              ? "default"
                              : "outline"
                          }
                        >
                          {interview.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
