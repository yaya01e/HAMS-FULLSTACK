import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import SceneBackground from '../../components/SceneBackground';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import Modal from '../../components/Modal';
import Tracker from '../../components/Tracker';
import Car3D from '../../components/Car3D';
import { StatusChip, PrioChip } from '../../components/Chip';
import { toast } from '../../components/Toast';

const NAV = [
  { id:'dashboard', label:'Dashboard',       icon:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>' },
  { id:'mycar',     label:'My Vehicles',     icon:'<path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5"/><circle cx="15.5" cy="17.5" r="2.5"/><circle cx="5.5" cy="17.5" r="2.5"/>' },
  { id:'addcar',    label:'Add New Vehicle', icon:'<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/>' },
  { id:'progress',  label:'Live Progress',   icon:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
  { id:'book',      label:'Book Appointment',icon:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
  { id:'report',    label:'My Report',       icon:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' },
];

const TITLES = { dashboard:'DASHBOARD', mycar:'MY VEHICLES', addcar:'ADD NEW VEHICLE', progress:'LIVE PROGRESS', book:'BOOK APPOINTMENT', report:'MY REPORT' };

// helpers — backend uses _id not id
const byId = (arr, id) => arr?.find(x => (x._id || x.id) === id);

export default function CustomerPortal() {
  const { state, actions } = useApp();
  const navigate = useNavigate();
  const [page, setPage] = useState('dashboard');
  const [detailTask, setDetailTask] = useState(null);

  const user      = state.currentUser;
  const myVehicles= state.vehicles?.filter(v => (v.customerId?._id || v.customerId) === user?._id) || [];
  const myTasks   = state.tasks?.filter(t => (t.customerId?._id || t.customerId) === user?._id) || [];
  const active    = myTasks.filter(t => t.status !== 'Completed');
  const myNotifs  = state.notifications?.filter(n => !n.read) || [];
  const unread    = myNotifs.length;

  useEffect(() => { actions.loadAll('customer'); }, []); // eslint-disable-line

  const logout = () => { actions.logout(); navigate('/'); };
  const avatar = user?.name?.split(' ').map(x => x[0]).join('') || 'C';

  const bottomNav = [{
    id:'logout', label:'Logout', onClick: logout, iconColor:'#ff2d55',
    icon:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  }];

  const MechInfo = ({ task }) => {
    const m = task?.mechanicId;
    if (!m) return <p className="t2 sm">No mechanic assigned.</p>;
    return (
      <div>
        <div className="flex gap8" style={{ marginBottom:16 }}>
          <div className="mav" style={{ width:52,height:52,fontSize:18, background:`${m.color||'#0066ff'}20`, borderColor:`${m.color||'#0066ff'}50`, color:m.color||'#0066ff' }}>
            {m.name?.split(' ').map(x=>x[0]).join('')}
          </div>
          <div><div style={{fontWeight:700,fontSize:16}}>{m.name}</div><div className="xs t3 mt4">{m.email}</div></div>
        </div>
        <div className="divider"/>
        <div style={{display:'grid',gap:8}}>
          <div className="flex jcsb"><span className="xs t3">Phone</span><span className="mono sm tc">{m.phone||'—'}</span></div>
          <div className="flex jcsb"><span className="xs t3">Status</span><StatusChip status={task.status}/></div>
        </div>
        <div className="divider"/>
        <div className="flbl" style={{marginBottom:6}}>Mechanic Notes</div>
        <div style={{background:'rgba(0,85,238,.06)',border:'1px solid var(--border)',borderRadius:8,padding:12,fontSize:12.5,color:'var(--txt2)',lineHeight:1.6}}>
          {task.mechanicNotes || 'No notes yet.'}
        </div>
      </div>
    );
  };

  return (
    <div className="app-layout">
      <SceneBackground color="var(--cyan)"/>
      <Sidebar items={NAV} active={page} onNav={setPage} logoLetter="H"
        logoStyle={{background:'linear-gradient(135deg,#0055ee,#00e5ff)'}} bottomItems={bottomNav}/>
      <div className="app-main">
        <Topbar title={TITLES[page]} role="CUSTOMER" userName={user?.name}
          avatarLetter={avatar}
          avatarStyle={{background:'linear-gradient(135deg,#0066ff,#00e5ff)'}}
          badgeStyle={{borderColor:'rgba(0,229,255,.4)',color:'var(--cyan)',background:'rgba(0,229,255,.07)'}}
          unreadCount={unread}/>

        {/* ── DASHBOARD ── */}
        {page==='dashboard' && (
          <div className="page">
            <div className="ph"><h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1><p>Here's everything happening with your vehicles today.</p></div>
            <div className="stats">
              {[
                {val:myVehicles.length, lbl:'My Vehicles',      ico:'🚗', sc:'var(--cyan)'},
                {val:active.length,     lbl:'Active Repairs',   ico:'🔧', sc:'var(--orange)'},
                {val:myTasks.filter(t=>t.status==='Completed').length, lbl:'Completed', ico:'✅', sc:'var(--green)'},
                {val:'4.8★',            lbl:'Service Rating',   ico:'⭐', sc:'var(--gold)'},
              ].map(s=>(
                <div key={s.lbl} className="scard" style={{'--sc':s.sc}}>
                  <div className="ico">{s.ico}</div><div className="val">{s.val}</div>
                  <div className="lbl">{s.lbl}</div><div className="glow-blob"/>
                </div>
              ))}
            </div>
            <div className="g2 gap">
              <div className="card">
                <div className="card-head"><span className="card-title">Active Repair</span>
                  {active[0] && <StatusChip status={active[0].status}/>}
                </div>
                <div className="card-body">
                  <Car3D/>
                  {active[0] ? (
                    <div style={{marginTop:14}}>
                      <div className="flex jcsb mb16">
                        <div>
                          <div style={{fontWeight:700,color:'var(--txt)'}}>
                            {active[0].vehicleId?.make} {active[0].vehicleId?.model}
                            <span className="mono t3 xs" style={{marginLeft:6}}>{active[0].vehicleId?.plate}</span>
                          </div>
                          <div className="xs t2 mt4">{active[0].serviceId?.name}</div>
                        </div>
                        <PrioChip priority={active[0].priority}/>
                      </div>
                      <Tracker stages={active[0].stages} currentStage={active[0].currentStage}/>
                      <div className="xs t3 mono mt8">Est: {active[0].estimatedDone} · {active[0]._id}</div>
                      {active[0].finishedByMechanic && active[0].approvedByManager && (
                        <div style={{background:'linear-gradient(135deg,rgba(0,255,136,.1),rgba(0,85,238,.1))',border:'1px solid rgba(0,255,136,.3)',borderRadius:10,padding:16,marginTop:14}}>
                          <div style={{fontWeight:700,color:'var(--green)',fontSize:15}}>🎉 Your vehicle is ready for pickup!</div>
                          <div className="xs t2 mt4">Please visit the garage to collect your vehicle.</div>
                        </div>
                      )}
                      <button className="btn btn-ghost btn-sm" style={{marginTop:12}} onClick={()=>setDetailTask(active[0])}>View Full Details</button>
                    </div>
                  ) : <p className="t2 sm" style={{marginTop:14}}>No active repairs at this time.</p>}
                </div>
              </div>
              <div className="card">
                <div className="card-head"><span className="card-title">Assigned Mechanic</span></div>
                <div className="card-body"><MechInfo task={active[0]}/></div>
              </div>
            </div>
            <div className="card">
              <div className="card-head"><span className="card-title">Notifications</span>
                {unread>0 && <button className="btn btn-ghost btn-sm" onClick={actions.markNotifsRead}>Mark all read</button>}
              </div>
              <div className="card-body">
                {state.notifications?.length ? state.notifications.slice(0,6).map(n=>(
                  <div key={n._id} className="tl-item">
                    <div className="tl-dot" style={{color:'var(--cyan)',background:'var(--cyan)'}}/>
                    <div>
                      <div className="tl-text">{n.message}</div>
                      <div className="tl-time">{new Date(n.createdAt).toLocaleDateString()} {!n.read && <span style={{color:'var(--cyan)'}}>● New</span>}</div>
                    </div>
                  </div>
                )) : <p className="t2 sm">No notifications.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── MY VEHICLES ── */}
        {page==='mycar' && (
          <div className="page">
            <div className="ph"><h1>My Vehicles</h1><p>All registered vehicles and their service histories.</p></div>
            <div className="g2 gap">
              {myVehicles.map(v=>(
                <div key={v._id} className="card">
                  <div className="card-top-bar" style={{'--bar-c':'var(--cyan)'}}/>
                  <div className="card-body">
                    <div className="flex gap8" style={{marginBottom:14}}>
                      <span style={{fontSize:40}}>🚗</span>
                      <div><div style={{fontWeight:700,fontSize:15}}>{v.year} {v.make} {v.model}</div><div className="mono sm tc mt4">{v.plate}</div></div>
                    </div>
                    {[['VIN',v.vin||'—'],['Colour',v.color],['Mileage',`${v.mileage?.toLocaleString()} km`]].map(([k,val])=>(
                      <div key={k} className="flex jcsb" style={{marginBottom:6}}><span className="xs t3">{k}</span><span className="mono sm t2">{val}</span></div>
                    ))}
                  </div>
                </div>
              ))}
              {myVehicles.length===0 && <p className="t2 sm">No vehicles registered yet.</p>}
            </div>
            <div className="card">
              <div className="card-head"><span className="card-title">Service History</span></div>
              <div style={{padding:0}}>
                <table className="tbl">
                  <thead><tr><th>Task ID</th><th>Vehicle</th><th>Service</th><th>Mechanic</th><th>Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {myTasks.map(t=>(
                      <tr key={t._id} onClick={()=>{setDetailTask(t);setPage('progress');}}>
                        <td className="mono tc">{t._id?.slice(-6)}</td>
                        <td>{t.vehicleId?.make} {t.vehicleId?.model}</td>
                        <td>{t.serviceId?.name}</td>
                        <td>{t.mechanicId?.name}</td>
                        <td className="mono">{t.assignedDate}</td>
                        <td><StatusChip status={t.status}/></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── ADD NEW VEHICLE ── */}
        {page==='addcar' && <AddCarPage state={state} actions={actions} user={user} setPage={setPage}/>}

        {/* ── LIVE PROGRESS ── */}
        {page==='progress' && (
          <div className="page">
            <div className="ph"><h1>Live Repair Progress</h1><p>Real-time status of your vehicles at the garage.</p></div>
            {myTasks.length===0 && <p className="t2 sm">No tasks found.</p>}
            {myTasks.map(t=>{
              const pct = Math.round((t.currentStage/(t.stages.length-1))*100);
              const m   = t.mechanicId;
              return (
                <div key={t._id} className="card gap">
                  <div className="card-top-bar" style={{'--bar-c':t.status==='Completed'?'var(--green)':'var(--cyan)'}}/>
                  <div className="card-body">
                    <div className="flex jcsb mb16">
                      <div>
                        <div style={{fontWeight:700,fontSize:15}}>{t.vehicleId?.make} {t.vehicleId?.model} <span className="mono t3 xs">{t.vehicleId?.plate}</span></div>
                        <div className="xs t2 mt4">{t.serviceId?.name} · <span className="mono">{t._id?.slice(-6)}</span></div>
                      </div>
                      <div className="flex gap8"><PrioChip priority={t.priority}/><StatusChip status={t.status}/></div>
                    </div>
                    <div className="flex jcsb xs t3" style={{marginBottom:5}}><span>Progress</span><span className="mono tc">{pct}%</span></div>
                    <div className="pbar" style={{marginBottom:18}}><div className="pfill" style={{width:`${pct}%`}}/></div>
                    <Tracker stages={t.stages} currentStage={t.currentStage}/>
                    <div className="divider"/>
                    <div className="g2" style={{marginBottom:12}}>
                      <div>
                        <div className="flbl" style={{marginBottom:6}}>Assigned Mechanic</div>
                        <div className="flex gap8">
                          <div className="mav" style={{width:32,height:32,fontSize:12,background:'rgba(0,102,255,.15)',borderColor:'rgba(0,102,255,.3)',color:'var(--cyan)'}}>
                            {m?.name?.split(' ').map(x=>x[0]).join('')}
                          </div>
                          <div><div className="sm bold">{m?.name}</div><div className="xs t3">{m?.phone||m?.email}</div></div>
                        </div>
                      </div>
                      <div>
                        <div className="flbl" style={{marginBottom:6}}>Mechanic Notes</div>
                        <div className="sm t2" style={{lineHeight:1.5}}>{t.mechanicNotes||'No updates yet.'}</div>
                      </div>
                    </div>
                    <details>
                      <summary style={{cursor:'pointer',fontSize:11.5,color:'var(--cyan)',fontFamily:'var(--fmono)',letterSpacing:1,listStyle:'none',marginBottom:8}}>
                        ▶ VIEW HISTORY ({t.history?.length||0} events)
                      </summary>
                      <div style={{marginTop:10}}>
                        {t.history?.map((h,i)=>(
                          <div key={i} className="tl-item">
                            <div className="tl-dot" style={{color:'var(--cyan)',background:'var(--cyan)'}}/>
                            <div><div className="tl-text">{h.action} <strong>— {h.by}</strong></div><div className="tl-time">{h.date||new Date(h.createdAt).toLocaleString()}</div></div>
                          </div>
                        ))}
                      </div>
                    </details>
                    {t.finishedByMechanic && t.approvedByManager && (
                      <div style={{background:'linear-gradient(135deg,rgba(0,255,136,.1),rgba(0,85,238,.1))',border:'1px solid rgba(0,255,136,.3)',borderRadius:10,padding:16,marginTop:14,display:'flex',gap:14}}>
                        <span style={{fontSize:36}}>🎉</span>
                        <div><div style={{fontWeight:700,color:'var(--green)',fontSize:15}}>Your vehicle is ready for pickup!</div><div className="xs t2 mt4">Please visit the garage. Payment at reception.</div></div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── BOOK ── */}
        {page==='book' && <BookPage state={state} actions={actions} user={user} myVehicles={myVehicles}/>}

        {/* ── REPORT ── */}
        {page==='report' && <ReportPage actions={actions} myTasks={myTasks}/>}
      </div>

      <Modal open={!!detailTask} onClose={()=>setDetailTask(null)} title={detailTask?`Task Detail`:'Detail'} wide
        footer={<button className="btn btn-ghost" onClick={()=>setDetailTask(null)}>Close</button>}>
        {detailTask && (
          <div>
            <div className="g2" style={{marginBottom:16}}>
              {[['Vehicle',`${detailTask.vehicleId?.make} ${detailTask.vehicleId?.model}`],['Service',detailTask.serviceId?.name],['Mechanic',detailTask.mechanicId?.name],['Date',detailTask.assignedDate]].map(([k,v])=>(
                <div key={k}><span className="flbl">{k}</span><p style={{color:'var(--txt)'}}>{v}</p></div>
              ))}
            </div>
            <Tracker stages={detailTask.stages} currentStage={detailTask.currentStage}/>
            <div className="mt16"><span className="flbl">Mechanic Notes</span><p style={{color:'var(--txt2)',fontSize:13,marginTop:6}}>{detailTask.mechanicNotes||'None yet.'}</p></div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function BookPage({ state, actions, user, myVehicles }) {
  const [veh,  setVeh]  = useState('');
  const [svc,  setSvc]  = useState('');
  const [date, setDate] = useState(()=>{ const d=new Date(); d.setDate(d.getDate()+1); return d.toISOString().split('T')[0]; });
  const [time, setTime] = useState('09:00 AM');
  const [notes,setNotes]= useState('');

  const submit = async () => {
    if(!veh||!svc||!date){ toast('Please fill all required fields','warn'); return; }
    try {
      const appt = await actions.addAppointment({ vehicleId:veh, serviceId:svc, date, time, notes });
      toast(`✅ Appointment booked for ${date}!`,'ok');
      setVeh(''); setSvc(''); setNotes('');
    } catch(e){ toast(e.message||'Failed to book','err'); }
  };

  const myAppts = state.appointments?.filter(a=>(a.customerId?._id||a.customerId)===user?._id)||[];
  const services= state.services?.filter(s=>s.active)||[];

  return (
    <div className="page">
      <div className="ph"><h1>Book Appointment</h1><p>Schedule a new service visit for your vehicle.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">New Appointment</span></div>
          <div className="card-body">
            <div className="fgrp"><label className="flbl">Select Vehicle</label>
              <select className="fsel" value={veh} onChange={e=>setVeh(e.target.value)}>
                <option value="">Choose vehicle...</option>
                {myVehicles.map(v=><option key={v._id} value={v._id}>{v.make} {v.model} — {v.plate}</option>)}
              </select>
            </div>
            <div className="fgrp"><label className="flbl">Service Type</label>
              <select className="fsel" value={svc} onChange={e=>setSvc(e.target.value)}>
                <option value="">Select service...</option>
                {services.map(s=><option key={s._id} value={s._id}>{s.name} — {s.price?.toLocaleString()} Birr</option>)}
              </select>
            </div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Date</label><input className="finp" type="date" value={date} min={date} onChange={e=>setDate(e.target.value)}/></div>
              <div className="fgrp"><label className="flbl">Time</label>
                <select className="fsel" value={time} onChange={e=>setTime(e.target.value)}>
                  {['07:00 AM','08:00 AM','09:00 AM','10:00 AM','11:00 AM','01:00 PM','02:00 PM','03:00 PM'].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="fgrp"><label className="flbl">Describe Issue</label><textarea className="ftxt" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Describe any symptoms..."/></div>
            <button className="btn btn-primary btn-full" onClick={submit}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Confirm Booking
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Upcoming Appointments</span></div>
          <div style={{padding:0}}>
            <table className="tbl">
              <thead><tr><th>Service</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {myAppts.map(a=>(
                  <tr key={a._id}>
                    <td>{a.serviceId?.name}</td>
                    <td className="mono">{a.date}</td>
                    <td className="mono">{a.time}</td>
                    <td><StatusChip status={a.status}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportPage({ actions, myTasks }) {
  const [report, setReport] = useState(null);
  useEffect(()=>{ actions.getCustomerReport().then(r=>setReport(r?.report)); },[]);// eslint-disable-line
  const done  = myTasks.filter(t=>t.status==='Completed');
  const total = myTasks.reduce((a,t)=>a+(t.serviceId?.price||0),0);
  return (
    <div className="page">
      <div className="ph"><h1>My Service Report</h1><p>Full history and cost breakdown.</p></div>
      <div className="stats">
        {[
          {val:report?.totalTasks||myTasks.length, lbl:'Total Services',ico:'🔧',sc:'var(--cyan)'},
          {val:report?.completedTasks||done.length, lbl:'Completed',    ico:'✅',sc:'var(--green)'},
          {val:`${(report?.totalSpent||total).toLocaleString()} Birr`,lbl:'Total Spent',ico:'💰',sc:'var(--gold)'},
          {val:'4.8★', lbl:'Avg Rating', ico:'⭐', sc:'var(--orange)'},
        ].map(s=>(
          <div key={s.lbl} className="scard" style={{'--sc':s.sc}}>
            <div className="ico">{s.ico}</div><div className="val">{s.val}</div><div className="lbl">{s.lbl}</div><div className="glow-blob"/>
          </div>
        ))}
      </div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">Cost Breakdown</span></div>
          <div className="card-body">
            {myTasks.map(t=>{
              const pct = total?Math.round((t.serviceId?.price/total)*100):0;
              return (
                <div key={t._id} style={{marginBottom:16}}>
                  <div className="flex jcsb xs t2" style={{marginBottom:5}}><span>{t.serviceId?.name}</span><span className="mono tc">{t.serviceId?.price?.toLocaleString()} Birr</span></div>
                  <div className="pbar"><div className="pfill" style={{width:`${pct}%`}}/></div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">All Tasks</span></div>
          <div style={{padding:0}}>
            <table className="tbl">
              <thead><tr><th>Service</th><th>Vehicle</th><th>Date</th><th>Cost</th><th>Status</th></tr></thead>
              <tbody>
                {myTasks.map(t=>(
                  <tr key={t._id}>
                    <td>{t.serviceId?.name}</td>
                    <td>{t.vehicleId?.make} {t.vehicleId?.model}</td>
                    <td className="mono">{t.assignedDate}</td>
                    <td className="mono tc">{t.serviceId?.price?.toLocaleString()}</td>
                    <td><StatusChip status={t.status}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddCarPage({ state, actions, user, setPage }) {
  const [make,    setMake]    = useState('');
  const [model,   setModel]   = useState('');
  const [year,    setYear]    = useState(new Date().getFullYear());
  const [plate,   setPlate]   = useState('');
  const [vin,     setVin]     = useState('');
  const [color,   setColor]   = useState('');
  const [mileage, setMileage] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if(!make || !model || !year || !plate) {
      toast('Please fill in all required fields (Make, Model, Year, Plate)','warn');
      return;
    }

    setLoading(true);
    try {
      const carData = {
        customerId: user?._id,
        make: make.trim(),
        model: model.trim(),
        year: parseInt(year),
        plate: plate.trim().toUpperCase(),
        vin: vin.trim() || undefined,
        color: color.trim() || undefined,
        mileage: parseInt(mileage) || 0,
      };

      await actions.addVehicle(carData);
      toast(`✅ ${year} ${make} ${model} added successfully!`, 'ok');
      
      // Reset form
      setMake('');
      setModel('');
      setYear(new Date().getFullYear());
      setPlate('');
      setVin('');
      setColor('');
      setMileage(0);

      // Navigate to My Vehicles after short delay
      setTimeout(() => setPage('mycar'), 800);
    } catch(e) {
      toast(e.message || 'Failed to add vehicle', 'err');
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);
  const colors = ['Red', 'Blue', 'Black', 'White', 'Silver', 'Gray', 'Gold', 'Yellow', 'Orange', 'Green', 'Purple', 'Brown'];

  return (
    <div className="page">
      <div className="ph">
        <h1>Add New Vehicle</h1>
        <p>Register a new car to your account for service bookings.</p>
      </div>

      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">Vehicle Details</span></div>
          <div className="card-body">
            
            {/* Make & Model Row */}
            <div className="fg2">
              <div className="fgrp">
                <label className="flbl">Make <span style={{color:'var(--red)'}}>*</span></label>
                <input
                  className="finp"
                  type="text"
                  placeholder="e.g., Toyota, Honda, BMW"
                  value={make}
                  onChange={e => setMake(e.target.value)}
                />
              </div>
              <div className="fgrp">
                <label className="flbl">Model <span style={{color:'var(--red)'}}>*</span></label>
                <input
                  className="finp"
                  type="text"
                  placeholder="e.g., Camry, Civic, 3 Series"
                  value={model}
                  onChange={e => setModel(e.target.value)}
                />
              </div>
            </div>

            {/* Year & Plate Row */}
            <div className="fg2">
              <div className="fgrp">
                <label className="flbl">Year <span style={{color:'var(--red)'}}>*</span></label>
                <select className="fsel" value={year} onChange={e => setYear(e.target.value)}>
                  {years.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div className="fgrp">
                <label className="flbl">License Plate <span style={{color:'var(--red)'}}>*</span></label>
                <input
                  className="finp"
                  type="text"
                  placeholder="e.g., AA-1234-BB"
                  value={plate}
                  onChange={e => setPlate(e.target.value)}
                  style={{textTransform:'uppercase'}}
                />
              </div>
            </div>

            {/* VIN & Color Row */}
            <div className="fg2">
              <div className="fgrp">
                <label className="flbl">VIN (Optional)</label>
                <input
                  className="finp"
                  type="text"
                  placeholder="Vehicle Identification Number"
                  value={vin}
                  onChange={e => setVin(e.target.value)}
                />
              </div>
              <div className="fgrp">
                <label className="flbl">Color (Optional)</label>
                <select className="fsel" value={color} onChange={e => setColor(e.target.value)}>
                  <option value="">Select color...</option>
                  {colors.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mileage */}
            <div className="fgrp">
              <label className="flbl">Current Mileage (km) (Optional)</label>
              <input
                className="finp"
                type="number"
                placeholder="0"
                value={mileage}
                onChange={e => setMileage(e.target.value)}
                min="0"
              />
            </div>

            {/* Submit Button */}
            <button
              className="btn btn-primary btn-full"
              onClick={submit}
              disabled={loading}
              style={{ marginTop: 20, opacity: loading ? 0.6 : 1 }}
            >
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              {loading ? 'Adding Vehicle...' : 'Register Vehicle'}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><span className="card-title">About This Form</span></div>
          <div className="card-body">
            <div style={{ fontSize: 13, color: 'var(--txt2)', lineHeight: 1.8 }}>
              <p style={{ marginBottom: 12 }}>
                <strong style={{ color: 'var(--cyan)' }}>Required fields:</strong> Make, Model, Year, and License Plate are mandatory to register your vehicle.
              </p>
              <p style={{ marginBottom: 12 }}>
                <strong style={{ color: 'var(--cyan)' }}>License Plate:</strong> Must be unique. Enter your vehicle's registration plate number.
              </p>
              <p style={{ marginBottom: 12 }}>
                <strong style={{ color: 'var(--cyan)' }}>VIN:</strong> Optional 17-character vehicle identification number for additional verification.
              </p>
              <p>
                Once registered, you can book service appointments for this vehicle from the Book Appointment page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
