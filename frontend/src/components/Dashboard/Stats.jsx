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
    <div className=" bg-purple-100 p-6 border rounded-2xl border-purple-950">
      <h2 className="font-bold">Stats</h2>

      <div className="flex gap-8 p-5  bg-indigo-900 w-4xl border rounded-2xl">
        {STAT_CARDS.map(({ label, key }) => (
          <div className=" text-white" key={key}>
            <h3>{label}</h3>
            <span>{stats[key]}</span>
          </div>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            dataKey="value"
            label
          >
            {pieData.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}