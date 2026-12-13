import Appointment from "../../models/Appointment.js";
import Patient from "../../models/Patient.js";
import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";
import assertValidId from "../../utils/assertValidId.js";
const scope = (user) => user.clinic ? { clinic: user.clinic } : {};
const validStatuses = ["scheduled","confirmed","checked-in","completed","cancelled","no-show"];
export const listAppointments = async ({ date, status, patient, page=1, limit=20 }, user) => {
 const filter={...scope(user)};
 if(user.role==="doctor") filter.doctor=user._id;
 if(status && validStatuses.includes(status)) filter.status=status;
 if(patient) { assertValidId(patient,"patient"); filter.patient=patient; }
 if(date){ const start=new Date(date); if(Number.isNaN(+start)) throw new ApiError(400,"Invalid date"); start.setHours(0,0,0,0); const end=new Date(start); end.setDate(end.getDate()+1); filter.appointmentDate={$gte:start,$lt:end}; }
 const p=Math.max(1,+page||1), l=Math.min(100,Math.max(1,+limit||20));
 const [appointments,total]=await Promise.all([Appointment.find(filter).populate("patient","name phone").populate("doctor","name").sort({appointmentDate:1}).skip((p-1)*l).limit(l),Appointment.countDocuments(filter)]);
 return {appointments,pagination:{page:p,limit:l,total,pages:Math.ceil(total/l)}};
};
export const createAppointment = async (data,user) => {
 const {patient,doctor,appointmentDate,reason,notes,durationMinutes}=data;
 assertValidId(patient,"patient");
 const person=await Patient.findOne({_id:patient,...scope(user)});
 if(!person) throw new ApiError(404,"Patient not found in this clinic");
 const assignedDoctor = user.role==="doctor" ? user : await User.findOne({ ...(user.clinic ? { clinic: user.clinic } : {}), role:"doctor", isActive:true }).sort({createdAt:1});
 const doctorId=assignedDoctor?._id || doctor || (user.role==="admin" ? user._id : null);
 if(!doctorId) throw new ApiError(400,"Add a doctor account before booking appointments");
 assertValidId(doctorId,"doctor");
 const date=new Date(appointmentDate);
 if(!appointmentDate || Number.isNaN(+date) || date < new Date()) throw new ApiError(400,"Choose a valid future appointment date and time");
 const duration=Math.min(240,Math.max(5,+durationMinutes||30));
 const end=new Date(+date+duration*60000);
 const conflict=await Appointment.findOne({doctor:doctorId,status:{$nin:["cancelled","completed","no-show"]},appointmentDate:{$lt:end,$gte:new Date(+date-240*60000)}});
 if(conflict && +conflict.appointmentDate + (conflict.durationMinutes||30)*60000 > +date) throw new ApiError(409,"This doctor already has an appointment during that time");
 return Appointment.create({patient,doctor:doctorId,appointmentDate:date,reason,notes,durationMinutes:duration,clinic:user.clinic,createdBy:user._id});
};
export const updateAppointment = async (id,data,user) => {
 assertValidId(id,"appointment");
 const filter={_id:id,...scope(user)};
 if(user.role==="doctor") filter.doctor=user._id;
 const item=await Appointment.findOne(filter);
 if(!item) throw new ApiError(404,"Appointment not found");
 if(data.status && !validStatuses.includes(data.status)) throw new ApiError(400,"Invalid appointment status");
 const nextDate = data.appointmentDate ? new Date(data.appointmentDate) : item.appointmentDate;
 if(Number.isNaN(+nextDate) || (+nextDate < Date.now() && data.appointmentDate)) throw new ApiError(400,"Appointment must be in the future");
 const nextDuration = data.durationMinutes === undefined ? item.durationMinutes : Math.min(240,Math.max(5,+data.durationMinutes||30));
 if(data.appointmentDate || data.durationMinutes !== undefined) {
   const nextEnd = new Date(+nextDate + nextDuration*60000);
   const conflict = await Appointment.findOne({_id:{$ne:item._id},doctor:item.doctor,status:{$nin:["cancelled","completed","no-show"]},appointmentDate:{$lt:nextEnd,$gte:new Date(+nextDate-240*60000)}});
   if(conflict && +conflict.appointmentDate+(conflict.durationMinutes||30)*60000>+nextDate) throw new ApiError(409,"This doctor already has an appointment during that time");
   item.appointmentDate=nextDate; item.durationMinutes=nextDuration;
 }
 for(const key of ["status","reason","notes"]) if(data[key]!==undefined) item[key]=data[key];
 await item.save(); return item;
};
export const deleteAppointment = async(id,user)=>{const item=await Appointment.findOne({_id:id,...scope(user)}); if(!item) throw new ApiError(404,"Appointment not found"); await item.deleteOne();};
