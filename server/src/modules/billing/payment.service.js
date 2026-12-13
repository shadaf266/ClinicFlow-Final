import Payment from "../../models/Payment.js";
import Patient from "../../models/Patient.js";
import ApiError from "../../utils/ApiError.js";
import assertValidId from "../../utils/assertValidId.js";
const scope=(user)=>user.clinic?{clinic:user.clinic}:{};
export const listPayments=async({status,page=1,limit=20},user)=>{
 const filter={...scope(user)}; if(status) filter.status=status;
 const p=Math.max(1,+page||1),l=Math.min(100,Math.max(1,+limit||20));
 const [payments,total]=await Promise.all([Payment.find(filter).populate("patient","name phone").sort({createdAt:-1}).skip((p-1)*l).limit(l),Payment.countDocuments(filter)]);
 return {payments,pagination:{page:p,limit:l,total,pages:Math.ceil(total/l)}};
};
export const createPayment=async(data,user)=>{
 assertValidId(data.patient,"patient");
 if(!(await Patient.exists({_id:data.patient,...scope(user)}))) throw new ApiError(404,"Patient not found");
 const amount=Number(data.amount); if(!Number.isFinite(amount)||amount<=0) throw new ApiError(400,"Enter a valid amount greater than zero");
 const method=["cash","upi","card","other"].includes(data.method)?data.method:"cash";
 const status=["paid","pending"].includes(data.status)?data.status:"paid";
 const invoiceNumber=`CF-${Date.now()}-${Math.floor(Math.random()*900+100)}`;
 return Payment.create({patient:data.patient,appointment:data.appointment,amount,method,status,description:data.description||"Consultation fee",invoiceNumber,clinic:user.clinic,recordedBy:user._id});
};
export const updatePayment=async(id,data,user)=>{
 const payment=await Payment.findOne({_id:id,...scope(user)}); if(!payment) throw new ApiError(404,"Payment not found");
 if(data.status && !["paid","pending","refunded"].includes(data.status)) throw new ApiError(400,"Invalid payment status");
 if(data.status) payment.status=data.status; if(data.method) payment.method=data.method;
 await payment.save(); return payment;
};
export const deletePayment=async(id,user)=>{const p=await Payment.findOne({_id:id,...scope(user)});if(!p)throw new ApiError(404,"Payment not found");await p.deleteOne();};
