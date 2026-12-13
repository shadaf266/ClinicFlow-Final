import { useEffect,useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import api from "../../services/api";
import "../../assets/styles/clinical.css";
export default function Analytics(){
 const [data,setData]=useState(null),[error,setError]=useState("");
 useEffect(()=>{api.get("/analytics").then(r=>setData(r.data.data)).catch(e=>setError(e.response?.data?.message||"Unable to load analytics."));},[]);
 const money=n=>`₹${Number(n||0).toLocaleString("en-IN")}`;
 return <><PageHeader title="Clinic analytics" subtitle="A live overview calculated from clinic records."/>
 {error&&<p className="alert-error">{error}</p>}{!data?<div className="card">Loading analytics...</div>:<>
 <div className="stat-grid analytics-grid">{[["Total patients",data.totalPatients],["New patients this month",data.newPatients],["Total appointments",data.totalAppointments],["Cancelled appointments",data.cancelledAppointments],["No-show appointments",data.noShowAppointments],["Total collected",money(data.totalRevenue)],["This month",money(data.monthlyRevenue)],["Pending payments",money(data.pendingAmount)]].map(([label,value])=><div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 <section className="card"><h3>Revenue over recent months</h3>{data.revenueByMonth?.length?<div className="revenue-bars">{data.revenueByMonth.map(m=><div className="revenue-bar" key={m._id}><div className="bar-track"><div className="bar-fill" style={{height:`${Math.max(5,m.revenue/Math.max(...data.revenueByMonth.map(x=>x.revenue),1)*100)}%`}}/></div><strong>{money(m.revenue)}</strong><span>{m._id}</span></div>)}</div>:<p className="muted">No paid transactions have been recorded yet.</p>}</section>
 </>}</>;
}
