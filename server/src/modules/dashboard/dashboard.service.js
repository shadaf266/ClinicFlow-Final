import Patient from "../../models/Patient.js";
import Appointment from "../../models/Appointment.js";
import Payment from "../../models/Payment.js";
import { getFollowUpSummary } from "../followups/followup.service.js";
export const getDashboardStats=async(user)=>{
 const now=new Date(); const start=new Date(now);start.setHours(0,0,0,0);const end=new Date(start);end.setDate(end.getDate()+1);
 const scope=user.clinic?{clinic:user.clinic}:{};
 const [patients,todayAppointments,pendingAppointments,completedAppointments,followUps,revenue]=await Promise.all([
 Patient.countDocuments(scope),
 Appointment.countDocuments({...scope,appointmentDate:{$gte:start,$lt:end},status:{$nin:["cancelled","completed","no-show"]}}),
 Appointment.countDocuments({...scope,status:{$in:["scheduled","confirmed","checked-in"]}}),
 Appointment.countDocuments({...scope,status:"completed"}),
 getFollowUpSummary(user),
 Payment.aggregate([{$match:{...scope,status:"paid",createdAt:{$gte:new Date(now.getFullYear(),now.getMonth(),1)}}},{$group:{_id:null,total:{$sum:"$amount"}}}])
 ]);
 return {patients,todayAppointments,pendingAppointments,completedAppointments,pendingFollowUps:followUps.pending,overdueFollowUps:followUps.overdue,monthlyRevenue:revenue[0]?.total||0};
};
