import Patient from "../../models/Patient.js";
import Appointment from "../../models/Appointment.js";
import Payment from "../../models/Payment.js";
import ApiError from "../../utils/ApiError.js";
const scope=(user)=>user.clinic?{clinic:user.clinic}:{};
export const getAnalytics=async(user)=>{
 const now=new Date(), monthStart=new Date(now.getFullYear(),now.getMonth(),1), nextMonth=new Date(now.getFullYear(),now.getMonth()+1,1);
 const [totalPatients,newPatients,totalAppointments,cancelled,noShows,paidPayments,pendingPayments,monthlyRevenue]=await Promise.all([
 Patient.countDocuments(scope(user)),Patient.countDocuments({...scope(user),createdAt:{$gte:monthStart,$lt:nextMonth}}),
 Appointment.countDocuments(scope(user)),Appointment.countDocuments({...scope(user),status:"cancelled"}),Appointment.countDocuments({...scope(user),status:"no-show"}),
 Payment.aggregate([{$match:{...scope(user),status:"paid"}},{$group:{_id:null,total:{$sum:"$amount"}}}]),
 Payment.aggregate([{$match:{...scope(user),status:"pending"}},{$group:{_id:null,total:{$sum:"$amount"}}}]),
 Payment.aggregate([{$match:{...scope(user),status:"paid",createdAt:{$gte:monthStart,$lt:nextMonth}}},{$group:{_id:null,total:{$sum:"$amount"}}}])
 ]);
 const revenueByMonth=await Payment.aggregate([{$match:{...scope(user),status:"paid",createdAt:{$gte:new Date(now.getFullYear(),now.getMonth()-5,1)}}},{$group:{_id:{$dateToString:{format:"%Y-%m",date:"$createdAt"}},revenue:{$sum:"$amount"}}},{$sort:{_id:1}}]);
 return {totalPatients,newPatients,totalAppointments,cancelledAppointments:cancelled,noShowAppointments:noShows,totalRevenue:paidPayments[0]?.total||0,pendingAmount:pendingPayments[0]?.total||0,monthlyRevenue:monthlyRevenue[0]?.total||0,revenueByMonth};
};
