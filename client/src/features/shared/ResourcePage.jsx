import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import { Link } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import "../../assets/styles/clinical.css";

const unwrap=(data,key)=>data?.data?.[key] || data?.data?.[key+"s"] || [];
export default function ResourcePage({ title, endpoint, resource, fields, columns, searchable=false, allowDelete=true, description }) {
  const [items,setItems]=useState([]),[patients,setPatients]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[search,setSearch]=useState(""),[form,setForm]=useState({}),[editing,setEditing]=useState(null),[saving,setSaving]=useState(false);
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try {
      const {data}=await api.get(endpoint,{params:searchable?{search,limit:100}:{limit:100}});
      const key=resource==="appointments"?"appointments":resource==="payments"?"payments":"patients";
      setItems(unwrap(data,key));
    } catch(e){setError(e.response?.data?.message||`Could not load ${title.toLowerCase()}.`);}
    finally{setLoading(false);}
  },[endpoint,resource,search,searchable,title]);
  useEffect(()=>{load();},[load]);
  useEffect(()=>{if(fields.some(f=>f.type==="patient")) api.get("/patients",{params:{limit:100}}).then(({data})=>setPatients(unwrap(data,"patients"))).catch(()=>{});},[fields]);
  const startCreate=()=>{setEditing(null);setForm(Object.fromEntries(fields.map(f=>[f.name,f.defaultValue??""])));};
  const startEdit=(item)=>{setEditing(item._id);setForm(Object.fromEntries(fields.map(f=>[f.name,f.type==="datetime-local"?(item[f.name]?new Date(item[f.name]).toISOString().slice(0,16):""):f.type==="date"?(item[f.name]?new Date(item[f.name]).toISOString().slice(0,10):""):(item[f.name]?._id||item[f.name]||"")])));};
  const submit=async(e)=>{e.preventDefault();setSaving(true);setError("");try{
    const payload={...form};
    fields.forEach(f=>{if(f.type==="datetime-local"&&payload[f.name])payload[f.name]=new Date(payload[f.name]).toISOString();if(f.type==="number")payload[f.name]=Number(payload[f.name]);});
    if(editing) await api.put(`${endpoint}/${editing}`,payload); else await api.post(endpoint,payload);
    setForm({});setEditing(null);await load();
  }catch(e){setError(e.response?.data?.message||"Could not save this record.");}finally{setSaving(false);}};
  const remove=async(id)=>{if(!window.confirm("Delete this record? This action cannot be undone."))return;try{await api.delete(`${endpoint}/${id}`);await load();}catch(e){setError(e.response?.data?.message||"Could not delete record.");}};
  const changeStatus=async(item,status)=>{try{await api.put(`${endpoint}/${item._id}`,{status});await load();}catch(e){setError(e.response?.data?.message||"Could not update status.");}};
  const format=(value,key)=>{if(value==null||value==="")return "—";if(key==="amount")return `₹${Number(value).toLocaleString("en-IN")}`;if(key.toLowerCase().includes("date")||key==="createdAt")return new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:key==="appointmentDate"?"short":undefined});if(typeof value==="object")return value.name||value.fullName||"—";return String(value);};
  return <><PageHeader title={title} subtitle={description}/>{error&&<p className="alert-error" role="alert">{error}</p>}
    <section className="card resource-toolbar">
      {searchable&&<input className="input search-input" placeholder="Search name, phone or email..." value={search} onChange={e=>setSearch(e.target.value)}/>}
      <button className="btn-primary" type="button" onClick={startCreate}>+ Add {resource==="patients"?"patient":resource==="appointments"?"appointment":"payment"}</button>
    </section>
    {form && Object.keys(form).length>0&&<form className="card resource-form" onSubmit={submit}>
      <h3>{editing?"Edit":"New"} {resource==="patients"?"patient":resource==="appointments"?"appointment":"payment"}</h3>
      <div className="form-grid">{fields.map(f=><div className="form-group" key={f.name}><label htmlFor={f.name}>{f.label}</label>
        {f.type==="select"?<select id={f.name} className="input" required={f.required!==false} value={form[f.name]||""} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}>{(f.options||[]).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>
        :f.type==="patient"?<select id={f.name} className="input" required value={form[f.name]||""} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}><option value="">Select patient</option>{patients.map(p=><option key={p._id} value={p._id}>{p.name} · {p.phone}</option>)}</select>
        :f.type==="textarea"?<textarea id={f.name} className="input" rows="3" value={form[f.name]||""} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}/>
        :<input id={f.name} className="input" type={f.type||"text"} required={f.required!==false} min={f.min} step={f.step} value={form[f.name]||""} onChange={e=>setForm(v=>({...v,[f.name]:e.target.value}))}/>}
      </div>)}</div>
      <div className="form-actions"><button className="btn-outline" type="button" onClick={()=>{setForm({});setEditing(null);}}>Close</button><button className="btn-primary" disabled={saving}>{saving?"Saving...":editing?"Save changes":"Create record"}</button></div>
    </form>}
    <section className="card table-card"><div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead><tbody>
      {loading?<tr><td colSpan={columns.length+1}>Loading...</td></tr>:items.length===0?<tr><td colSpan={columns.length+1} className="empty-cell">No records found. Add your first {resource.slice(0,-1)}.</td></tr>:items.map(item=><tr key={item._id}>{columns.map(c=><td key={c.key}>{format(c.key==="patient"?item.patient:item[c.key],c.key)}</td>)}<td><div className="row-actions">{resource==="patients"&&<Link className="btn-outline btn-sm" to={`/patients/${item._id}`}>View</Link>}<button className="btn-outline btn-sm" onClick={()=>startEdit(item)}>Edit</button>{resource==="appointments"&&<select aria-label="Appointment status" className="status-select" value={item.status} onChange={e=>changeStatus(item,e.target.value)}>{["scheduled","confirmed","checked-in","completed","cancelled","no-show"].map(s=><option key={s}>{s}</option>)}</select>}{resource==="payments"&&<select aria-label="Payment status" className="status-select" value={item.status} onChange={e=>changeStatus(item,e.target.value)}>{["pending","paid","refunded"].map(s=><option key={s}>{s}</option>)}</select>}{allowDelete&&<button className="btn-outline btn-sm btn-danger" onClick={()=>remove(item._id)}>Delete</button>}</div></td></tr>)}
    </tbody></table></div></section>
  </>;
}
