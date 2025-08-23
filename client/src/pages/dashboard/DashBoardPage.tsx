// client/src/pages/DashboardPage.tsx
import { Calendar, BookOpen, Clock, TrendingUp, Users, Settings } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Sidebar from "../../components/layout/Sidebar";
import { useAuth } from "../../hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import LoadingSpinner from './../../components/common/LoadingSpinner';

// ✅ Dummy offline data
const mockCourses = [
  { id: "c1", name: "Mathematics" },
  { id: "c2", name: "Physics" },
];

const mockStudents = [
  { id: "s1", name: "Alice Johnson", email: "alice@example.com" },
  { id: "s2", name: "Bob Smith", email: "bob@example.com" },
  { id: "s3", name: "Charlie Brown", email: "charlie@example.com" },
];

const mockAttendance = [
  { studentId: "s1", status: "present" },
  { studentId: "s2", status: "late" },
  { studentId: "s3", status: "absent" },
];

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Please login to access your dashboard.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-bold">Welcome back, {user.firstName || "User"}!</h2>
            <p className="text-muted-foreground mt-2">
              {user.role === "student" && "Here's an overview of your academic progress."}
              {user.role === "teacher" && "Manage your courses and student performance here."}
              {user.role === "admin" && "Monitor system stats and manage users."}
            </p>
          </div>

          {/* Role-specific content */}
          {user.role === "student" && <StudentDashboard />}
          {user.role === "teacher" && <TeacherDashboard />}
          {user.role === "admin" && <AdminDashboard />}
        </main>
      </div>
    </div>
  );
}

/* ------------------------
   Student Dashboard Section
-------------------------*/
function StudentDashboard() {
  const attendanceRate = Math.round(
    (mockAttendance.filter((a) => a.status === "present").length / mockAttendance.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard title="Enrolled Courses" value={mockCourses.length} icon={BookOpen} />
        <StatsCard title="Attendance Rate" value={`${attendanceRate}%`} icon={Calendar} />
        <StatsCard title="Average Grade" value="85%" icon={TrendingUp} />
        <StatsCard title="Pending Assignments" value="2" icon={Clock} />
      </div>

      {/* Course Progress */}
      <Card>
        <CardHeader>
          <CardTitle>
            Course Progress <Badge variant="secondary">{mockCourses.length} courses</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockCourses.map((course) => {
            const progress = Math.floor(Math.random() * 100);
            return (
              <div key={course.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{course.name}</span>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------
   Teacher Dashboard Section
-------------------------*/
function TeacherDashboard() {
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="Courses" value={mockCourses.length} icon={BookOpen} />
        <StatsCard title="Students" value={mockStudents.length} icon={Users} />
        <StatsCard title="Attendance Taken Today" value="75%" icon={Calendar} />
      </div>

      {/* Students List */}
      <Card>
        <CardHeader>
          <CardTitle>My Students</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {mockStudents.map((s) => (
              <li key={s.id} className="flex justify-between border-b py-2">
                <span>{s.name}</span>
                <span className="text-sm text-muted-foreground">{s.email}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------
   Admin Dashboard Section
-------------------------*/
function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="Total Users" value="120" icon={Users} />
        <StatsCard title="Active Courses" value="18" icon={BookOpen} />
        <StatsCard title="System Health" value="Good" icon={Settings} />
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">👩‍🏫 Teacher John added a new assignment in Physics.</p>
          <p className="text-sm">👨‍🎓 Student Alice submitted Assignment 3.</p>
          <p className="text-sm">⚙️ Admin updated grading policy.</p>
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------
   Shared Stats Card
-------------------------*/
function StatsCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: any;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm text-muted-foreground">{title}</div>
        </div>
        <Icon className="h-6 w-6 text-muted-foreground" />
      </CardContent>
    </Card>
  );
}
