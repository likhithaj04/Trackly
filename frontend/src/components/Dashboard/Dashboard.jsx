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

  if (loading) return <p>Loading...</p>;

  return (
    <div className="h-screen bg-linear-to-br from-purple-200 via-purple-100 to-gray-800 text-slate-900 p-6 px-5 py-4">
      <h1>Dashboard
      </h1>
      <Stats stats={stats} pieData={pieData} colors={colors}/>
      <div className="grid grid-cols-3 gap-4 mt-4">
        <CalendarWidget eventDates={eventDates} />
        <ReportPreview stats={stats} />
        <RecentJobs jobs={recentJobs} />
      </div>
    </div>
  )
}
