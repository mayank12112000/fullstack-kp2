import { useQuery } from "@tanstack/react-query";
import { Users, BookOpen, ClipboardCheck, Clock } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Sidebar from "../../components/layout/Sidebar";
import StatsCard from "../../components/dashboard/StatsCard";
import ScheduleCard from "../../components/dashboard/ScheduleCard";
import QuickActions from "../../components/dashboard/QuickActions";
import PerformanceChart from "../../components/dashboard/PerformanceChart";
import RecentActivity from "../../components/dashboard/RecentActivity";
import CourseOverview from "../../components/dashboard/CourseOverview";
import { useAuth } from "../../hooks/useAuth";
import { coursesAPI, submissionsAPI, attendanceAPI } from "../../lib/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

export default function TeacherDashboard() {
  const { user } = useAuth();

  // Fetch teacher courses
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["courses", "teacher", user?.id],
    enabled: !!user?.id,
    queryFn: () => coursesAPI.getCoursesByTeacher(user!.id),
  });

  // Fetch submissions for teacher's courses
  const { data: allSubmissions = [], isLoading: submissionsLoading } = useQuery({
    queryKey: ["submissions", "teacher", user?.id],
    enabled: !!user?.id && courses.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        courses.map((course) => submissionsAPI.getSubmissionsByCourse(course.id))
      );
      return results.flat();
    },
  });

  const isLoading = coursesLoading || submissionsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <LoadingSpinner size="lg" text="Loading your dashboard..." />
          </main>
        </div>
      </div>
    );
  }

  // Calculate stats
  const totalStudents = courses.reduce((sum, course) => {
    return sum + (course.students?.length || 0);
  }, 0);

  const activeCourses = courses.filter((course) => course.isActive).length;

  // For now: placeholder attendance + pending reviews
  const averageAttendance = 94;
  const pendingReviews = allSubmissions.filter((s) => s.status === "submitted").length;

  const stats = [
    {
      title: "Total Students",
      value: totalStudents.toString(),
      icon: Users,
      trend: "+5.2% from last month",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Active Courses",
      value: activeCourses.toString(),
      icon: BookOpen,
      trend: "+2 new this semester",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Avg. Attendance",
      value: `${averageAttendance}%`,
      icon: ClipboardCheck,
      trend: "+2.1% from last week",
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Pending Reviews",
      value: pendingReviews.toString(),
      icon: Clock,
      trend: "+5 assignments due",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground">Teacher Dashboard</h2>
            <p className="text-muted-foreground mt-2">
              Welcome back, {user?.firstName}. Here's what's happening with your classes today.
            </p>
          </div>

          {/* Stats */}
          <div className="dashboard-grid mb-8">
            {stats.map((stat, index) => (
              <StatsCard
                key={index}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                trend={stat.trend}
                color={stat.color}
                bgColor={stat.bgColor}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <ScheduleCard userRole="teacher" />
            </div>
            <QuickActions userRole="teacher" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <PerformanceChart />
            <RecentActivity userRole="teacher" />
          </div>

          <CourseOverview courses={courses} />
        </main>
      </div>
    </div>
  );
}
