import { useEffect,useState } from "react";
import { Link,useParams } from "react-router-dom";
import api from "../../services/api";
import useAuth from "../../hooks/useAuth";
import PageHeader from "../../components/layout/PageHeader";
import "../../assets/styles/clinical.css";

export default function PatientProfile(){
 const {id}=useParams(),{user}=useAuth();
 const [patient,setPatient]=useState(null),[appointments,setAppointments]=useState([]),[prescriptions,setPrescriptions]=useState([]),[error,setError]=useState("");
 useEffect(()=>{let active=true;
 Promise.all([api.get(`/patients/${id}`),api.get("/appointments",{params:{patient:id,limit:100}})])
 .then(([p,a])=>{if(!active)return;setPatient(p.data.data.patient);setAppointments(a.data.data.appointments||[]);})
 .catch(e=>active&&setError(e.response?.data?.message||"Unable to load patient details."));
 if(["admin","doctor"].includes(user.role)) api.get(`/prescriptions/history/${id}`).then(r=>active&&setPrescriptions(r.data.data.prescriptions||[])).catch(()=>{});
 return()=>{active=false;};
 },[id,user.role]);
 if(error)return <><PageHeader title="Patient profile"/><p className="alert-error">{error}</p></>;
 if(!patient)return <><PageHeader title="Patient profile"/><div className="card">Loading patient details...</div></>;
 return <><PageHeader title={patient.name} subtitle="Patient profile and clinical history" action={<Link className="btn-outline" to="/patients">Back to patients</Link>}/>
 <section className="card"><h3>Personal information</h3><div className="form-grid"><p><strong>Phone</strong><br/>{patient.phone}</p><p><strong>Email</strong><br/>{patient.email||"—"}</p><p><strong>Date of birth</strong><br/>{patient.dateOfBirth?new Date(patient.dateOfBirth).toLocaleDateString():"—"}</p><p><strong>Gender</strong><br/>{patient.gender||"—"}</p><p><strong>Address</strong><br/>{patient.address||"—"}</p><p><strong>Emergency contact</strong><br/>{patient.emergencyContact||"—"}</p></div><h3>Medical information</h3><p><strong>Medical history:</strong> {patient.medicalHistory||"Not provided"}</p><p><strong>Allergies:</strong> {patient.allergies||"Not provided"}</p></section>
 <section className="card" style={{marginTop:"1rem"}}><h3>Appointment history</h3>{appointments.length===0?<p className="muted">No appointments recorded.</p>:<div className="table-scroll"><table className="data-table"><thead><tr><th>Date</th><th>Doctor</th><th>Reason</th><th>Status</th></tr></thead><tbody>{appointments.map(a=><tr key={a._id}><td>{new Date(a.appointmentDate).toLocaleString()}</td><td>{a.doctor?.name||"—"}</td><td>{a.reason||"—"}</td><td>{a.status}</td></tr>)}</tbody></table></div>}</section>
 {["admin","doctor"].includes(user.role)&&<section className="card" style={{marginTop:"1rem"}}><h3>Prescription history</h3>{prescriptions.length===0?<p className="muted">No prescriptions recorded.</p>:<div className="table-scroll"><table className="data-table"><thead><tr><th>Date</th><th>Diagnosis</th><th>Medicines</th><th>Doctor</th></tr></thead><tbody>{prescriptions.map(p=><tr key={p._id}><td>{new Date(p.createdAt).toLocaleDateString()}</td><td>{p.diagnosis}</td><td>{p.medicines?.map(m=>m.name).join(", ")}</td><td>{p.doctor?.name||"—"}</td></tr>)}</tbody></table></div>}</section>}
 </>;
}
