import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const STAT_CARDS = [
  { label: "Total applications", key: "applicationCount" },
  { label: "Interview",          key: "interviewCount"   },
  { label: "Interviewed",        key: "interviewedCount" },
  { label: "Assessment",         key: "assessCount"      },
  { label: "Rejected",           key: "rejectCount"      },
  { label: "Job offer",          key: "jobCount"         },
];

export default function Stats({ stats, pieData, colors }) {
  return (
 <div className="bg-purple-100 p-3 sm:p-4 border rounded-2xl border-purple-950">
  <h2 className="font-bold mb-2">Stats</h2>

  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-3 sm:p-4 bg-indigo-900 border rounded-2xl">
    {STAT_CARDS.map(({ label, key }) => (
      <div className="text-white" key={key}>
        <h3 className="text-xs opacity-80">{label}</h3>
        <span className="text-lg sm:text-xl font-semibold">
          {stats[key]}
        </span>
      </div>
    ))}
  </div>

  <div className="w-full h-48 sm:h-52 mt-2">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          outerRadius="65%"
          dataKey="value"
          label
        >
          {pieData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={colors[index % colors.length]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
</div>
  );
}