import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import SceneBackground from '../../components/SceneBackground';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import Modal from '../../components/Modal';
import Tracker from '../../components/Tracker';
import { StatusChip, PrioChip } from '../../components/Chip';
import { toast } from '../../components/Toast';

const NAV = [
  { id:'overview',     label:'Overview',          icon:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>' },
  { id:'tasks',        label:'All Tasks',          icon:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
  { id:'assign',       label:'Assign Task',        icon:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>' },
  { id:'materials',    label:'Material Requests',  icon:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>' },
  { id:'mechanics',    label:'Mechanics',          icon:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
  { id:'services',     label:'Services',           icon:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' },
  { id:'approvals',    label:'Approvals',          icon:'<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
  { id:'appointments', label:'Appointments',       icon:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
];
const TITLES = { overview:'OVERVIEW', tasks:'ALL TASKS', assign:'ASSIGN TASK', materials:'MATERIAL REQUESTS', mechanics:'MECHANICS', services:'SERVICES', approvals:'APPROVALS', appointments:'APPOINTMENTS' };

export default function ManagerPortal() {
  const { state, actions } = useApp();
  const navigate = useNavigate();
  const [page,        setPage]        = useState('overview');
  const [taskFilter,  setTaskFilter]  = useState('all');
  const [taskModal,   setTaskModal]   = useState(null);
  const [notifyModal, setNotifyModal] = useState(null);
  const [overview,    setOverview]    = useState(null);

  const user     = state.currentUser;
  const unread   = state.notifications?.filter(n => !n.read).length || 0;
  const pending  = state.tasks?.filter(t => t.finishedByMechanic && !t.approvedByManager) || [];

  useEffect(() => {
    actions.loadAll('manager');
    actions.getOverview().then(r => setOverview(r)).catch(()=>{});
  }, []); // eslint-disable-line

  const logout = () => { actions.logout(); navigate('/'); };

  const sendApproval = async () => {
    try {
      await actions.approveTask(notifyModal);
      toast('✅ Task approved. Customer notified!', 'ok');
      setNotifyModal(null);
      setTaskModal(null);
    } catch(e) { toast(e.message || 'Failed', 'err'); }
  };

  const notifyTask  = notifyModal ? state.tasks?.find(t => t._id === notifyModal) : null;

  const bottomNav = [{
    id:'logout', label:'Logout', onClick:logout, iconColor:'#ff2d55',
    icon:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  }];

  const goApprovals = () => {
    actions.markNotifsRead();
    setPage('approvals');
    const b = document.querySelector('[data-sb-id="approvals"]');
    if(b) b.click();
  };

  const filteredTasks = state.tasks?.filter(t => taskFilter === 'all' || t.status === taskFilter) || [];

  return (
    <div className="app-layout role-manager">
      <SceneBackground color="var(--purple)"/>
      <Sidebar items={NAV} active={page} onNav={setPage} logoLetter="M"
        logoStyle={{background:'linear-gradient(135deg,#7722cc,var(--purple))'}} bottomItems={bottomNav}/>
      <div className="app-main">
        <Topbar title={TITLES[page]} role="MANAGER" userName={user?.name || 'Haile Atsebeha'}
          avatarLetter="HA"
          avatarStyle={{background:'linear-gradient(135deg,#7722cc,var(--purple))'}}
          badgeStyle={{borderColor:'rgba(168,85,247,.4)',color:'var(--purple)',background:'rgba(168,85,247,.07)'}}
          unreadCount={unread} onNotifClick={goApprovals}/>

        {/* ── OVERVIEW ── */}
        {page === 'overview' && (
          <div className="page">
            <div className="ph"><h1>Garage Overview</h1><p>Full operational dashboard for Haile Atsebeha Garage.</p></div>
            <div className="stats">
              {[
                {val: overview?.overview?.activeTasks    ?? state.tasks?.filter(t=>t.status!=='Completed').length ?? '—', lbl:'Active Jobs',       ico:'⚙️', sc:'var(--cyan)'},
                {val: overview?.overview?.totalMechanics ?? state.mechanics?.length ?? '—',                               lbl:'Mechanics',          ico:'👷', sc:'var(--purple)'},
                {val: state.tasks?.flatMap(t=>t.materialRequests||[]).filter(r=>r.status==='Pending').length ?? 0,         lbl:'Pending Materials',  ico:'📦', sc:'var(--orange)'},
                {val: pending.length,                                                                                       lbl:'Await Approval',     ico:'✅', sc:'var(--green)'},
              ].map(s=>(
                <div key={s.lbl} className="scard" style={{'--sc':s.sc}}>
                  <div className="ico">{s.ico}</div><div className="val">{s.val}</div><div className="lbl">{s.lbl}</div><div className="glow-blob"/>
                </div>
              ))}
            </div>
            {pending.length > 0 && (
              <div style={{background:'linear-gradient(135deg,rgba(0,255,136,.1),rgba(0,85,238,.08))',border:'1px solid rgba(0,255,136,.25)',borderRadius:14,padding:18,display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
                <div className="flex gap8">
                  <span style={{fontSize:24}}>🔔</span>
                  <div><div style={{fontWeight:700,color:'var(--green)'}}>⚠ {pending.length} task{pending.length>1?'s':''} awaiting your approval</div>
                  <div className="xs t2 mt4">Mechanics have marked jobs complete — review and notify customers.</div></div>
                </div>
                <button className="btn btn-green btn-sm" onClick={()=>setPage('approvals')}>Review Now</button>
              </div>
            )}
            <div className="g2 gap">
              <div className="card">
                <div className="card-head"><span className="card-title">Active Tasks</span>
                  <button className="btn btn-ghost btn-sm" onClick={()=>setPage('tasks')}>View All</button>
                </div>
                <div style={{padding:0}}>
                  {(state.tasks||[]).filter(t=>t.status!=='Completed').slice(0,5).map(t=>(
                    <div key={t._id} className="flex jcsb" style={{padding:'14px 18px',borderBottom:'1px solid rgba(0,85,238,.06)',cursor:'pointer'}} onClick={()=>setTaskModal(t._id)}>
                      <div>
                        <div className="sm bold">{t.vehicleId?.make} {t.vehicleId?.model} <span className="mono xs t3">{t.vehicleId?.plate}</span></div>
                        <div className="xs t3 mt4">{t.mechanicId?.name}</div>
                      </div>
                      <div className="flex gap8"><PrioChip priority={t.priority}/><StatusChip status={t.status}/></div>
                    </div>
                  ))}
                  {(state.tasks||[]).filter(t=>t.status!=='Completed').length===0 && <p className="t2 sm" style={{padding:16}}>No active tasks.</p>}
                </div>
              </div>
              <div className="card">
                <div className="card-head"><span className="card-title">Mechanic Workload</span></div>
                <div className="card-body">
                  {(state.mechanics||[]).map(m=>(
                    <div key={m._id} style={{marginBottom:14}}>
                      <div className="flex jcsb xs t2" style={{marginBottom:5}}>
                        <div className="flex gap8">
                          <div className="mav" style={{width:26,height:26,fontSize:10,background:(m.color||'#0066ff')+'20',borderColor:(m.color||'#0066ff')+'40',color:m.color||'#0066ff'}}>
                            {m.avatar||m.userId?.name?.split(' ').map(x=>x[0]).join('')}
                          </div>
                          <span>{m.userId?.name||m.name}</span>
                        </div>
                        <span className="mono tc">{m.taskCount||0} task{(m.taskCount||0)!==1?'s':''}</span>
                      </div>
                      <div className="pbar"><div className="pfill" style={{width:`${Math.min((m.taskCount||0)*33,100)}%`,background:`linear-gradient(90deg,${m.color||'#0066ff'}88,${m.color||'#0066ff'})`}}/></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-head"><span className="card-title">Live Activity Feed</span></div>
              <div className="card-body">
                {(state.tasks||[]).flatMap(t=>(t.history||[]).map(h=>({...h,taskId:t._id?.slice(-6)}))).slice(-8).reverse().map((h,i)=>(
                  <div key={i} className="tl-item">
                    <div className="tl-dot" style={{color:'var(--purple)',background:'var(--purple)'}}/>
                    <div><div className="tl-text"><strong>{h.taskId}</strong> — {h.action} <strong>by {h.by}</strong></div><div className="tl-time">{h.date||new Date(h.createdAt).toLocaleString()}</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ALL TASKS ── */}
        {page==='tasks' && (
          <div className="page">
            <div className="ph"><h1>All Tasks</h1><p>Complete view of every job in the garage system.</p></div>
            <div className="flex gap8 mb20" style={{flexWrap:'wrap',marginBottom:20}}>
              {['all','In Progress','Pending','Awaiting Parts','Testing','Completed'].map(f=>(
                <button key={f} className="btn btn-ghost btn-sm" style={taskFilter===f?{background:'rgba(0,229,255,.1)',borderColor:'var(--cyan)'}:{}} onClick={()=>setTaskFilter(f)}>
                  {f==='all'?'All':f}
                </button>
              ))}
            </div>
            <div className="card">
              <div style={{padding:0}}>
                <table className="tbl">
                  <thead><tr><th>ID</th><th>Vehicle</th><th>Service</th><th>Mechanic</th><th>Customer</th><th>Priority</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {filteredTasks.map(t=>(
                      <tr key={t._id} onClick={()=>setTaskModal(t._id)}>
                        <td className="mono tc">{t._id?.slice(-6)}</td>
                        <td>{t.vehicleId?.make} {t.vehicleId?.model} <span className="mono xs t3">{t.vehicleId?.plate}</span></td>
                        <td>{t.serviceId?.name}</td>
                        <td>{t.mechanicId?.name}</td>
                        <td>{t.customerId?.name}</td>
                        <td><PrioChip priority={t.priority}/></td>
                        <td className="mono">{t.assignedDate}</td>
                        <td><StatusChip status={t.status}/></td>
                        <td><button className="btn btn-ghost btn-xs" onClick={e=>{e.stopPropagation();setTaskModal(t._id);}}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── ASSIGN TASK ── */}
        {page==='assign' && <AssignPage state={state} actions={actions}/>}

        {/* ── MATERIAL REQUESTS ── */}
        {page==='materials' && <MaterialsPage state={state} actions={actions}/>}

        {/* ── MECHANICS ── */}
        {page==='mechanics' && <MechanicsPage state={state} actions={actions}/>}

        {/* ── SERVICES ── */}
        {page==='services' && <ServicesPage state={state} actions={actions}/>}

        {/* ── APPROVALS ── */}
        {page==='approvals' && <ApprovalsPage state={state} pending={pending} onNotify={id=>{actions.markNotifsRead();setNotifyModal(id);}}/>}

        {/* ── APPOINTMENTS ── */}
        {page==='appointments' && <AppointmentsPage state={state} actions={actions} onAssign={()=>setPage('assign')}/>}
      </div>

      {/* Task Detail Modal */}
      <Modal open={!!taskModal} onClose={()=>setTaskModal(null)} title="Task Detail" wide
        footer={<>
          <button className="btn btn-ghost" onClick={()=>setTaskModal(null)}>Close</button>
          {taskModal && state.tasks?.find(t=>t._id===taskModal)?.finishedByMechanic && !state.tasks?.find(t=>t._id===taskModal)?.approvedByManager && (
            <button className="btn btn-green" onClick={()=>{setNotifyModal(taskModal);setTaskModal(null);}}>✓ Approve &amp; Notify Customer</button>
          )}
        </>}>
        {taskModal && (() => {
          const t = state.tasks?.find(x=>x._id===taskModal);
          if(!t) return null;
          return (
            <div>
              <div className="g2" style={{marginBottom:18}}>
                <div style={{display:'grid',gap:8}}>
                  {[['Vehicle',`${t.vehicleId?.make} ${t.vehicleId?.model} (${t.vehicleId?.plate})`],['Service',t.serviceId?.name],['Customer',`${t.customerId?.name} — ${t.customerId?.phone}`],['Mechanic',t.mechanicId?.name]].map(([k,v])=>(
                    <div key={k} className="flex jcsb"><span className="xs t3">{k}</span><span className="sm bold">{v}</span></div>
                  ))}
                  <div className="flex jcsb"><span className="xs t3">Priority</span><PrioChip priority={t.priority}/></div>
                  <div className="flex jcsb"><span className="xs t3">Status</span><StatusChip status={t.status}/></div>
                </div>
                <Tracker stages={t.stages} currentStage={t.currentStage}/>
              </div>
              <div className="divider"/>
              <div className="flbl" style={{marginBottom:6}}>Mechanic Notes</div>
              <div style={{background:'rgba(0,85,238,.06)',border:'1px solid var(--border)',borderRadius:8,padding:12,fontSize:12.5,color:'var(--txt2)',lineHeight:1.6,marginBottom:14}}>{t.mechanicNotes||'No notes yet.'}</div>
              <div className="flbl" style={{marginBottom:8}}>Material Requests</div>
              {(t.materialRequests||[]).map((r,i)=>(
                <div key={i} className="flex jcsb" style={{padding:'9px 0',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
                  <div><div className="sm bold">{r.item}</div><div className="xs t3 mt4">Qty: {r.qty} · {r.price?.toLocaleString()} Birr</div></div>
                  <span className={`chip ${r.status==='Approved'?'chip-done':r.status==='Rejected'?'chip-cancel':'chip-pending'}`}><span className="dot"/>{r.status}</span>
                </div>
              ))}
              <div className="divider"/>
              <div className="flbl" style={{marginBottom:8}}>Activity Log</div>
              <div style={{maxHeight:180,overflowY:'auto'}}>
                {(t.history||[]).map((h,i)=>(
                  <div key={i} className="tl-item">
                    <div className="tl-dot" style={{color:'var(--purple)',background:'var(--purple)'}}/>
                    <div><div className="tl-text">{h.action} <strong>— {h.by}</strong></div><div className="tl-time">{h.date||new Date(h.createdAt).toLocaleString()}</div></div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Notify Customer Modal */}
      <Modal open={!!notifyModal} onClose={()=>setNotifyModal(null)} title="Approve & Notify Customer"
        footer={<><button className="btn btn-ghost" onClick={()=>setNotifyModal(null)}>Cancel</button><button className="btn btn-green" onClick={sendApproval}>✓ Approve &amp; Notify Customer</button></>}>
        {notifyTask && (
          <div style={{textAlign:'center',padding:'10px 0 20px'}}>
            <div style={{fontSize:48,marginBottom:12}}>📞</div>
            <div style={{fontWeight:700,fontSize:15,marginBottom:6}}>{notifyTask.customerId?.name}</div>
            <div className="mono sm tc" style={{marginBottom:12}}>{notifyTask.customerId?.phone}</div>
            <div className="sm t2">{notifyTask.vehicleId?.make} {notifyTask.vehicleId?.model} ({notifyTask.vehicleId?.plate})</div>
            <div className="xs t3 mt4">{notifyTask.serviceId?.name}</div>
            <div style={{background:'rgba(0,255,136,.07)',border:'1px solid rgba(0,255,136,.2)',borderRadius:10,padding:14,fontSize:13,color:'var(--txt2)',lineHeight:1.6,marginTop:16,textAlign:'left'}}>
              Message: <strong style={{color:'var(--txt)'}}>
                "Your {notifyTask.vehicleId?.make} {notifyTask.vehicleId?.model} ({notifyTask.vehicleId?.plate}) is ready for pickup. The {notifyTask.serviceId?.name} has been completed successfully."
              </strong>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function AssignPage({ state, actions }) {
  const [cid,   setCid]   = useState('');
  const [vid,   setVid]   = useState('');
  const [sid,   setSid]   = useState('');
  const [mid,   setMid]   = useState('');
  const [prio,  setPrio]  = useState('Medium');
  const [date,  setDate]  = useState(()=>{const d=new Date();d.setDate(d.getDate()+1);return d.toISOString().split('T')[0];});
  const [notes, setNotes] = useState('');

  const custVehicles = state.vehicles?.filter(v=>(v.customerId?._id||v.customerId)===cid)||[];

  const submit = async () => {
    if(!vid||!sid||!mid){toast('Please fill all required fields','warn');return;}
    try {
      const t = await actions.createTask({vehicleId:vid,customerId:cid,serviceId:sid,mechanicId:mid,priority:prio,estimatedDone:date,notes});
      toast(`✅ Task created and assigned!`,'ok');
      setNotes('');
    } catch(e){toast(e.message||'Failed to create task','err');}
  };

  return (
    <div className="page">
      <div className="ph"><h1>Assign Task</h1><p>Create a new service order and assign it to a mechanic.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">New Service Order</span></div>
          <div className="card-body">
            <div className="fgrp"><label className="flbl">Customer</label>
              <select className="fsel" value={cid} onChange={e=>{setCid(e.target.value);setVid('');}}>
                <option value="">Select customer...</option>
                {(state.customers||[]).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="fgrp"><label className="flbl">Vehicle</label>
              <select className="fsel" value={vid} onChange={e=>setVid(e.target.value)}>
                <option value="">Select vehicle...</option>
                {custVehicles.map(v=><option key={v._id} value={v._id}>{v.make} {v.model} — {v.plate}</option>)}
              </select>
            </div>
            <div className="fgrp"><label className="flbl">Service Type</label>
              <select className="fsel" value={sid} onChange={e=>setSid(e.target.value)}>
                <option value="">Select service...</option>
                {(state.services||[]).filter(s=>s.active).map(s=><option key={s._id} value={s._id}>{s.name} — {s.price?.toLocaleString()} Birr</option>)}
              </select>
            </div>
            <div className="fgrp"><label className="flbl">Assign Mechanic</label>
              <select className="fsel" value={mid} onChange={e=>setMid(e.target.value)}>
                <option value="">Select mechanic...</option>
                {(state.mechanics||[]).map(m=><option key={m._id} value={m.userId?._id||m.userId}>{m.userId?.name||m.name} ({m.specialist}) — {m.taskCount||0} tasks</option>)}
              </select>
            </div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Priority</label>
                <select className="fsel" value={prio} onChange={e=>setPrio(e.target.value)}>
                  {['High','Medium','Low'].map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="fgrp"><label className="flbl">Est. Completion</label><input className="finp" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
            </div>
            <div className="fgrp"><label className="flbl">Issue Description</label><textarea className="ftxt" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Describe the issue..."/></div>
            <button className="btn btn-primary btn-full" onClick={submit}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create &amp; Assign Task
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Mechanic Availability</span></div>
          <div className="card-body">
            {(state.mechanics||[]).map(m=>(
              <div key={m._id} className="mcard" style={{marginBottom:12}}>
                <div className="flex jcsb">
                  <div className="flex gap8">
                    <div className="mav" style={{width:36,height:36,fontSize:13,background:(m.color||'#0066ff')+'20',borderColor:(m.color||'#0066ff')+'40',color:m.color||'#0066ff'}}>{m.avatar}</div>
                    <div><div className="sm bold">{m.userId?.name||m.name}</div><div className="xs t3">{m.specialist}</div></div>
                  </div>
                  <div className="flex gap8">
                    <StatusChip status={m.status}/>
                    <span className="xs mono t3">{m.taskCount||0} task{(m.taskCount||0)!==1?'s':''}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MaterialsPage({ state, actions }) {
  const allReqs = (state.tasks||[]).flatMap(t=>(t.materialRequests||[]).map(r=>({...r,taskId:t._id,taskShort:t._id?.slice(-6),mechName:t.mechanicId?.name})));
  const pending = allReqs.filter(r=>r.status==='Pending');
  const done    = allReqs.filter(r=>r.status!=='Pending');

  const handle = async (taskId, reqId, approved) => {
    try {
      await actions.reviewMaterialRequest(taskId, reqId, approved);
      toast((approved?'✅ Approved: ':'❌ Rejected: ')+(allReqs.find(r=>r._id===reqId)?.item||''),'ok');
    } catch(e){toast(e.message||'Failed','err');}
  };

  const Row = ({r, showActions}) => (
    <div className="flex jcsb" style={{padding:'13px 18px',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
      <div>
        <div className="sm bold">{r.item}</div>
        <div className="xs t3 mt4">Task: {r.taskShort} · Qty: {r.qty} · {r.price?.toLocaleString()} Birr</div>
        <div className="xs t3 mt4">From: {r.mechName}</div>
      </div>
      {showActions ? (
        <div className="flex gap8">
          <button className="btn btn-green btn-xs" onClick={()=>handle(r.taskId,r._id,true)}>✓ Approve</button>
          <button className="btn btn-red btn-xs"   onClick={()=>handle(r.taskId,r._id,false)}>✕ Reject</button>
        </div>
      ) : <span className={`chip ${r.status==='Approved'?'chip-done':'chip-cancel'}`}><span className="dot"/>{r.status}</span>}
    </div>
  );

  return (
    <div className="page">
      <div className="ph"><h1>Material Requests</h1><p>Approve or reject parts requests from mechanics.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">Pending Requests</span><span className="badge badge-mgr">{pending.length}</span></div>
          <div style={{padding:0}}>{pending.length ? pending.map((r,i)=><Row key={i} r={r} showActions/>) : <p className="t2 sm" style={{padding:16}}>No pending requests.</p>}</div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Approved / Rejected</span></div>
          <div style={{padding:0}}>{done.length ? done.map((r,i)=><Row key={i} r={r} showActions={false}/>) : <p className="t2 sm" style={{padding:16}}>None yet.</p>}</div>
        </div>
      </div>
    </div>
  );
}

function MechanicsPage({ state, actions }) {
  const [name,  setName]  = useState('');
  const [email, setEmail] = useState('');
  const [idNum, setIdNum] = useState('');
  const [phone, setPhone] = useState('');
  const [spec,  setSpec]  = useState('Engine & Powertrain');
  const [credentials, setCredentials] = useState(null);
  const specs = ['Engine & Powertrain','Brakes & Suspension','Electrical Systems','Body & Paint','AC & Climate','Transmission','General Mechanic'];

  const add = async () => {
    if(!name||!email||!idNum||!phone){toast('All fields required','warn');return;}
    try {
      const result = await actions.addMechanic({name,email,phone,idNumber:idNum,specialist:spec});
      toast(`✅ ${name} added to the team`,'ok');
      setCredentials(result?.credentials ? result.credentials : { email });
      setName('');setEmail('');setIdNum('');setPhone('');
    } catch(e){toast(e.message||'Failed to add mechanic','err');}
  };

  const remove = async (id) => {
    const m = (state.mechanics||[]).find(x=>x._id===id);
    if((m?.taskCount||0)>0){toast('Cannot remove: mechanic has active tasks','warn');return;}
    try { await actions.removeMechanic(id); toast('Mechanic removed','ok'); }
    catch(e){toast(e.message||'Failed','err');}
  };

  return (
    <div className="page">
      <div className="ph"><h1>Mechanic Management</h1><p>Add, remove, and manage workshop staff.</p></div>
      <div className="g2 gap">
        <div className="card">
          <div className="card-head"><span className="card-title">Add New Mechanic</span></div>
          <div className="card-body">
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Full Name</label><input className="finp" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Abebe Haile"/></div>
              <div className="fgrp"><label className="flbl">Email</label><input className="finp" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="mechanic@hams.et"/></div>
            </div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">ID Number</label><input className="finp" value={idNum} onChange={e=>setIdNum(e.target.value)} placeholder="ETH-1234"/></div>
              <div className="fgrp"><label className="flbl">Phone</label><input className="finp" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+251 9XX XXX XXX"/></div>
            </div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Specialist</label>
                <select className="fsel" value={spec} onChange={e=>setSpec(e.target.value)}>
                  {specs.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="fgrp"><label className="flbl">Login Credentials</label><div className="finp" style={{padding:'11px 12px',background:'rgba(0,0,0,.04)'}}>Email is used as username; password is generated automatically.</div></div>
            </div>
            <button className="btn btn-primary btn-full" onClick={add}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Mechanic
            </button>
            {credentials && (
              <div className="card" style={{marginTop:18,background:'rgba(0,255,136,.08)',border:'1px solid rgba(0,255,136,.25)'}}>
                <div className="card-head"><span className="card-title">Mechanic Login</span></div>
                <div className="card-body" style={{padding:'14px 18px'}}>
                  <p className="xs t3" style={{marginBottom:10}}>Share these credentials with the new mechanic:</p>
                  <div className="flex gap8" style={{flexWrap:'wrap'}}>
                    <div className="chip chip-pending" style={{padding:'10px 12px'}}><strong>Username</strong><br/>{credentials.email}</div>
                    <div className="chip chip-pending" style={{padding:'10px 12px'}}><strong>Password</strong><br/>{credentials.password}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Team</span><span className="badge badge-mgr">{(state.mechanics||[]).length} staff</span></div>
          <div style={{padding:0}}>
            {(state.mechanics||[]).map(m=>(
              <div key={m._id} className="flex jcsb" style={{padding:'12px 18px',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
                <div className="flex gap8">
                  <div className="mav" style={{width:36,height:36,fontSize:12,background:(m.color||'#0066ff')+'20',borderColor:(m.color||'#0066ff')+'40',color:m.color||'#0066ff'}}>{m.avatar}</div>
                  <div><div className="sm bold">{m.userId?.name||m.name}</div><div className="xs t3">{m.idNumber} · {m.phone}</div></div>
                </div>
                <div className="flex gap8"><StatusChip status={m.status}/><button className="btn btn-red btn-xs" onClick={()=>remove(m._id)}>Remove</button></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="g3">
        {(state.mechanics||[]).map(m=>(
          <div key={m._id} className="mcard">
            <div className="mav" style={{width:48,height:48,fontSize:16,background:(m.color||'#0066ff')+'20',borderColor:(m.color||'#0066ff')+'40',color:m.color||'#0066ff',marginBottom:12}}>{m.avatar}</div>
            <div style={{fontWeight:700,fontSize:15}}>{m.userId?.name||m.name}</div>
            <div className="xs t3" style={{marginBottom:12}}>{m.specialist}</div>
            {[['ID',m.idNumber],['Phone',m.phone],['Tasks',m.taskCount||0],['Joined',m.joined]].map(([k,v])=>(
              <div key={k} className="flex jcsb" style={{marginBottom:7}}><span className="xs t3">{k}</span><span className="mono xs">{v}</span></div>
            ))}
            <div className="pbar mt8"><div className="pfill" style={{width:`${Math.min((m.taskCount||0)*33,100)}%`,background:`linear-gradient(90deg,${m.color||'#0066ff'}88,${m.color||'#0066ff'})`}}/></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ServicesPage({ state, actions }) {
  const [name, setName] = useState('');
  const [price,setPrice]= useState('');
  const [dur,  setDur]  = useState('');

  const add = async () => {
    if(!name){toast('Please enter a service name','warn');return;}
    try {
      await actions.addService({name,price:parseInt(price)||0,duration:dur||'?'});
      toast(`✅ Service "${name}" added`,'ok');
      setName('');setPrice('');setDur('');
    } catch(e){toast(e.message||'Failed','err');}
  };

  return (
    <div className="page">
      <div className="ph"><h1>Service Management</h1><p>Add, remove, and manage offered services and pricing.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">Add New Service</span></div>
          <div className="card-body">
            <div className="fgrp"><label className="flbl">Service Name</label><input className="finp" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Full Detailing"/></div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Price (Birr)</label><input className="finp" type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="0"/></div>
              <div className="fgrp"><label className="flbl">Duration</label><input className="finp" value={dur} onChange={e=>setDur(e.target.value)} placeholder="e.g. 3h"/></div>
            </div>
            <button className="btn btn-primary btn-full" onClick={add}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Service
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">All Services</span></div>
          <div style={{padding:0}}>
            {(state.services||[]).map(s=>(
              <div key={s._id} className="flex jcsb" style={{padding:'13px 18px',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
                <div>
                  <div className="sm bold" style={{color:s.active?'var(--txt)':'var(--txt3)'}}>{s.name}{!s.active&&<span className="xs t3"> (inactive)</span>}</div>
                  <div className="xs t3 mt4">{s.price?.toLocaleString()} Birr · {s.duration}</div>
                </div>
                <button className={`btn btn-xs ${s.active?'btn-red':'btn-green'}`} onClick={async()=>{try{await actions.toggleService(s._id);toast(`${s.name} ${s.active?'deactivated':'activated'}`,'ok');}catch(e){toast(e.message||'Failed','err');}}}>
                  {s.active?'Deactivate':'Activate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ApprovalsPage({ state, pending, onNotify }) {
  const approved = (state.tasks||[]).filter(t=>t.approvedByManager);
  return (
    <div className="page">
      <div className="ph"><h1>Approvals</h1><p>Review completed tasks and notify customers.</p></div>
      {pending.length>0 && (
        <>
          <div style={{fontFamily:'var(--fhead)',fontSize:11,color:'var(--green)',letterSpacing:2,marginBottom:14}}>AWAITING YOUR APPROVAL ({pending.length})</div>
          {pending.map(t=>(
            <div key={t._id} className="card gap">
              <div className="card-top-bar" style={{'--bar-c':'var(--green)'}}/>
              <div className="card-body">
                <div className="flex jcsb mb16">
                  <div>
                    <div style={{fontWeight:700,fontSize:15}}>{t.vehicleId?.make} {t.vehicleId?.model} <span className="mono t3 xs">{t.vehicleId?.plate}</span></div>
                    <div className="xs t2 mt4">{t.serviceId?.name} · {t._id?.slice(-6)}</div>
                  </div>
                  <span className="chip chip-done"><span className="dot"/>Mechanic Done</span>
                </div>
                <div className="g2" style={{marginBottom:16}}>
                  <div style={{display:'grid',gap:7}}>
                    {[['Mechanic',t.mechanicId?.name],['Customer',t.customerId?.name],['Phone',t.customerId?.phone]].map(([k,v])=>(
                      <div key={k} className="flex jcsb"><span className="xs t3">{k}</span><span className="sm" style={{color:k==='Phone'?'var(--cyan)':'var(--txt2)'}}>{v}</span></div>
                    ))}
                  </div>
                  <div>
                    <div className="flbl" style={{marginBottom:6}}>Mechanic's Final Note</div>
                    <div style={{background:'rgba(0,255,136,.06)',border:'1px solid rgba(0,255,136,.2)',borderRadius:8,padding:10,fontSize:12,color:'var(--txt2)',lineHeight:1.5}}>{t.mechanicNotes||'No notes.'}</div>
                  </div>
                </div>
                <button className="btn btn-green btn-full" onClick={()=>onNotify(t._id)}>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                  Approve &amp; Notify Customer
                </button>
              </div>
            </div>
          ))}
        </>
      )}
      {approved.length>0 && (
        <>
          <div style={{fontFamily:'var(--fhead)',fontSize:11,color:'var(--txt3)',letterSpacing:2,margin:'20px 0 12px'}}>ALREADY APPROVED ({approved.length})</div>
          <div className="card">
            <div style={{padding:0}}>
              <table className="tbl">
                <thead><tr><th>Task</th><th>Vehicle</th><th>Service</th><th>Customer</th><th>Notified</th></tr></thead>
                <tbody>
                  {approved.map(t=>(
                    <tr key={t._id}>
                      <td className="mono tc">{t._id?.slice(-6)}</td>
                      <td>{t.vehicleId?.make} {t.vehicleId?.model}</td>
                      <td>{t.serviceId?.name}</td>
                      <td>{t.customerId?.name}</td>
                      <td>{t.customerNotified?<span className="chip chip-done"><span className="dot"/>Notified</span>:<span className="chip chip-pending"><span className="dot"/>Pending</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
      {!pending.length&&!approved.length&&<p className="t2 sm">No tasks awaiting approval.</p>}
    </div>
  );
}

function AppointmentsPage({ state, actions, onAssign }) {
  const handle = async (id,status) => {
    try { await actions.updateAppointment(id,{status}); toast(`Appointment ${status.toLowerCase()}`,'ok'); }
    catch(e){ toast(e.message||'Failed','err'); }
  };
  return (
    <div className="page">
      <div className="ph"><h1>Appointments</h1><p>Manage all incoming service appointment requests.</p></div>
      <div className="card">
        <div style={{padding:0}}>
          <table className="tbl">
            <thead><tr><th>Customer</th><th>Vehicle</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {(state.appointments||[]).map(a=>(
                <tr key={a._id}>
                  <td>{a.customerId?.name}</td>
                  <td>{a.vehicleId?.make} {a.vehicleId?.model} <span className="mono xs t3">{a.vehicleId?.plate}</span></td>
                  <td>{a.serviceId?.name}</td>
                  <td className="mono">{a.date}</td>
                  <td className="mono">{a.time}</td>
                  <td><StatusChip status={a.status}/></td>
                  <td>
                    <div className="flex gap8">
                      {a.status==='Pending'&&<>
                        <button className="btn btn-green btn-xs" onClick={()=>handle(a._id,'Confirmed')}>Confirm</button>
                        <button className="btn btn-red btn-xs"   onClick={()=>handle(a._id,'Cancelled')}>Cancel</button>
                      </>}
                      {a.status==='Confirmed'&&<button className="btn btn-primary btn-xs" onClick={onAssign}>Assign Task</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
