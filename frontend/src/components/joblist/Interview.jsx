import React, { useEffect,useRef } from 'react'
import api from '../../utils/api'
import { useState } from 'react'
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Interview() {
  
const insightCache = useRef(new Map());


  const [interviewData, setInterviewData] = useState([])
  const [insight,setInsight]=useState("")
  const [loading,setLoading]=useState(false)

  useEffect(() => {
    const allinterviewData = async () => {
      const res = await api.get("/job/interview")
      console.log(res.data.data);
      setInterviewData(res.data)
    }

    allinterviewData()

  }, [])


  const handleInsights=async(job)=>{
    try{
             setLoading(true)

const cachedInsight = insightCache.current.get(job._id);

    if (cachedInsight) {
      setInsight(cachedInsight);
      setLoading(false)
      return;
    }   
      const {company,role,summary}=job
    const res=await api.post("/job/insight",{
      company,role,summary
    })
  
    const generatedInsight = res.data.data;

    insightCache.current.set(job._id, generatedInsight);

    setInsight(generatedInsight);

    }catch(err){
      console.log(err);
      
    } finally{
      setLoading(false)
    }
  
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">

        <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
          <tr>
            <th className="px-6 py-3">Company</th>
            <th className="px-6 py-3">Role</th>
            <th className="px-6 py-3">Summary</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Status Date</th>
            <th className="px-6 py-3">get Interview Insights</th>

          </tr>
        </thead>

        <tbody>
          {interviewData.map((job) => {
            //  const statusKey = job.status?.toLowerCase();
            // //  const style =
            // //    statusStyles[statusKey] ||
            // //    "bg-gray-100 text-gray-700";

            return (
              <tr
                key={job._id}
                className="border-b hover:bg-gray-50 transition duration-200"
              >
                <td className="px-6 py-4 font-medium text-gray-900">
                  {job.company}
                </td>

                <td className="px-6 py-4 text-gray-700">
                  {job.role}
                </td>

                <td className="px-6 py-4 text-gray-600 line-clamp-2">
                  {job.summary}
                </td>

                <td className="px-6 py-4 text-gray-600 ">
                  {job.status}
                </td>
                {/* <td className="px-6 py-4 text-gray-500">
                         {new Date(job.appliedAt).toLocaleDateString()}
                       </td> */}
                <td className="px-6 py-4">
                  {new Date(job.statusDate).toISOString().split("T")[0]}
                </td>

                <td className="px-6 py-4 text-gray-600 ">
                  <button className="text-indigo-600 hover:bg-slate-200 hover:cursor-pointer hover:font-bold border rounded-xl p-2" onClick={()=>handleInsights (job)}
                  >get insights</button>
                </td>

              </tr>
            );
          })}
        </tbody>

      </table>
      <div>
        { 
      
        loading?<h1>Loading...</h1>:
        <div className="prose max-w-none">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {insight}
  </ReactMarkdown>
</div>
        }
      </div>

    </div>
  )
}
