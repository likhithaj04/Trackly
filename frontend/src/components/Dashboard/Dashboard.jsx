import { useEffect,useMemo, useState } from 'react'
import Stats from './Stats'
import api from '../../utils/api'
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { useJobs } from "../Auth/JobContext";
import CalendarWidget from './CalenderWidget';
import ReportPreview from './ReportPreview';
import RecentJobs from './RecentJobs';


export default function Dashboard() {
    const { jobs, loading } = useJobs();

       const stats = useMemo(() => ({
    applicationCount: jobs.length,
    interviewCount:   jobs.filter(j => j.status === 'interview').length,
    interviewedCount: jobs.filter(j => j.status === 'interviewd').length,
    assessCount:      jobs.filter(j => j.status === 'assessment').length,
    rejectCount:      jobs.filter(j => j.status === 'rejected').length,
    jobCount:         jobs.filter(j => j.status === 'joboffer').length,
  }), [jobs]);

 const eventDates = useMemo(() => ({
    applied:   jobs.filter(j => j.appliedAt).map(j => new Date(j.appliedAt).getDate()),
    interview: jobs.filter(j => j.statusDate && j.status === 'interview')
                   .map(j => new Date(j.statusDate).getDate()),
  }), [jobs])

   const recentJobs = useMemo(() =>
    [...jobs]
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
      .slice(0, 6)
  , [jobs])
  
  const pieData = useMemo(() => [
    { name: "Interview",   value: stats.interviewCount   },
    { name: "Interviewed", value: stats.interviewedCount },
    { name: "Assessment",  value: stats.assessCount      },
    { name: "Job offer",   value: stats.jobCount         },
    { name: "Rejected",    value: stats.rejectCount      },
  ].filter(d => d.value > 0), [stats]);

const colors=["#106A52","#A7C1DC","#868CFD","#FFADC6","#df0901"]

  if (loading) return <p className="p-6">Loading...</p>;

return (
  <div className="h-full overflow-y-auto xl:overflow-hidden bg-linear-to-br from-purple-200 via-purple-100 to-gray-800 text-slate-900 p-3 sm:p-6 lg:px-8 lg:py-6 flex flex-col">
    <h1 className="text-2xl sm:text-3xl font-bold mb-4 shrink-0">Dashboard</h1>

    <div className="flex flex-col gap-4 xl:flex-1 xl:min-h-0">
      <Stats stats={stats} pieData={pieData} colors={colors} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:shrink-0">
        <CalendarWidget eventDates={eventDates} />
        <ReportPreview stats={stats} />
        <div className="md:col-span-2 xl:col-span-1 min-h-0">
          <RecentJobs jobs={recentJobs} />
        </div>
      </div>
    </div>
  </div>
)
}
