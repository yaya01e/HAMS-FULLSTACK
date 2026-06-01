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
  { id:'tasks',     label:'My Tasks',         icon:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
  { id:'detail',    label:'Task Detail',       icon:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>' },
  { id:'materials', label:'Material Requests', icon:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>' },
  { id:'notepad',   label:'Notepad',           icon:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' },
];
const TITLES = { tasks:'MY TASKS', detail:'TASK DETAIL', materials:'MATERIAL REQUESTS', notepad:'NOTEPAD' };
const ALL_STATUSES = ['Pending','In Progress','Awaiting Parts','Testing','Completed'];

const greetingText = (name) => {
  const firstName = name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const prefix = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return `${prefix}, ${firstName}`;
};

export default function MechanicPortal() {
  const { state, actions } = useApp();
  const navigate = useNavigate();
  const [page,         setPage]         = useState('tasks');
  const [selectedTask, setSelectedTask] = useState(null);
  const [statusModal,  setStatusModal]  = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [newStatus,    setNewStatus]    = useState('');
  const [statusNote,   setStatusNote]   = useState('');

  const user     = state.currentUser;
  const myTasks  = state.tasks?.filter(t => (t.mechanicId?._id || t.mechanicId) === user?._id) || [];
  const unread   = state.notifications?.filter(n=>!n.read).length || 0;

  useEffect(() => { actions.loadAll('mechanic'); }, []); // eslint-disable-line

  const logout = () => { actions.logout(); navigate('/'); };

  const greetingText = (name) => {
    const firstName = name?.split(' ')[0] || 'there';
    const hour = new Date().getHours();
    const prefix = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    return `${prefix}, ${firstName}`;
  };

  const selectTask = (t) => { setSelectedTask(t); setPage('detail'); };

  const openStatusModal = (t) => { setSelectedTask(t); setNewStatus(t.status); setStatusNote(''); setStatusModal(true); };

  const applyStatus = async () => {
    try {
      const updated = await actions.updateTaskStatus(selectedTask._id, newStatus, statusNote);
      setSelectedTask(updated);
      toast(`Status updated to "${newStatus}"`, 'ok');
    } catch(e) { toast(e.message||'Update failed','err'); }
    setStatusModal(false);
  };

  const openConfirmModal = (t) => { setSelectedTask(t); setConfirmModal(true); };

  const applyConfirm = async () => {
    try {
      const updated = await actions.confirmStage(selectedTask._id);
      setSelectedTask(updated);
      toast('Stage confirmed! Task moved forward.','ok');
    } catch(e) { toast(e.message||'Failed','err'); }
    setConfirmModal(false);
  };

  const bottomNav = [{
    id:'logout', label:'Logout', onClick:logout, iconColor:'#ff2d55',
    icon:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  }];

  return (
    <div className="app-layout role-mechanic">
      <SceneBackground color="var(--orange)"/>
      <Sidebar items={NAV} active={page} onNav={setPage} logoLetter="M"
        logoStyle={{background:'linear-gradient(135deg,#cc4400,var(--orange))'}} bottomItems={bottomNav}/>
      <div className="app-main">
        <Topbar title={TITLES[page]} subtitle={greetingText(user?.name)} role="MECHANIC" userName={user?.name}
          avatarLetter={user?.name?.split(' ').map(x=>x[0]).join('')}
          avatarStyle={{background:'linear-gradient(135deg,#cc4400,var(--orange))'}}
          badgeStyle={{borderColor:'rgba(255,106,0,.4)',color:'var(--orange)',background:'rgba(255,106,0,.07)'}}
          unreadCount={unread}/>

        {/* ── MY TASKS ── */}
        {page==='tasks' && (
          <div className="page">
            <div className="ph"><h1>{greetingText(user?.name)}</h1><p>Here are your assigned jobs for today. Stay focused and keep the garage moving.</p></div>
            <div className="stats">
              {[
                {val:myTasks.length,                                        lbl:'Total Assigned',  ico:'📋',sc:'var(--cyan)'},
                {val:myTasks.filter(t=>t.status!=='Completed').length,      lbl:'Active',          ico:'🔧',sc:'var(--orange)'},
                {val:myTasks.filter(t=>t.status==='Completed').length,      lbl:'Completed',       ico:'✅',sc:'var(--green)'},
                {val:myTasks.filter(t=>t.status==='Awaiting Parts').length, lbl:'Awaiting Parts',  ico:'📦',sc:'var(--purple)'},
              ].map(s=>(
                <div key={s.lbl} className="scard" style={{'--sc':s.sc}}>
                  <div className="ico">{s.ico}</div><div className="val">{s.val}</div><div className="lbl">{s.lbl}</div><div className="glow-blob"/>
                </div>
              ))}
            </div>
            <div className="g2">
              {myTasks.map(t=>{
                const pct = Math.round((t.currentStage/(t.stages.length-1))*100);
                const c   = t.customerId;
                return (
                  <div key={t._id} className="card" style={{cursor:'pointer',border:selectedTask?._id===t._id?'1px solid var(--orange)':undefined}} onClick={()=>selectTask(t)}>
                    <div className="card-body">
                      <div className="flex jcsb" style={{marginBottom:10}}>
                        <span className="mono xs tc">{t._id?.slice(-6)}</span>
                        <div className="flex gap8"><PrioChip priority={t.priority}/><StatusChip status={t.status}/></div>
                      </div>
                      <div style={{fontWeight:700,fontSize:15,marginBottom:2}}>{t.vehicleId?.make} {t.vehicleId?.model} <span className="mono t3 xs">{t.vehicleId?.plate}</span></div>
                      <div className="xs t2 mt4 mb16">{t.serviceId?.name}</div>
                      <div className="flex jcsb xs t3" style={{marginBottom:5}}><span>Progress</span><span className="mono to">{pct}%</span></div>
                      <div className="pbar" style={{marginBottom:14}}>
                        <div className="pfill" style={{width:`${pct}%`,background:'linear-gradient(90deg,#cc4400,var(--orange))'}}/>
                      </div>
                      <div className="divider"/>
                      <div className="flex jcsb xs t3" style={{marginBottom:10}}>
                        <span>Customer: <strong style={{color:'var(--txt2)'}}>{c?.name}</strong></span>
                        <span className="mono tc">{c?.phone}</span>
                      </div>
                      <div className="flex gap8">
                        <button className="btn btn-orange btn-sm" style={{flex:1}} onClick={e=>{e.stopPropagation();openStatusModal(t);}}>Update Status</button>
                        <button className="btn btn-green btn-sm"  style={{flex:1}} onClick={e=>{e.stopPropagation();openConfirmModal(t);}}>✓ Confirm Stage</button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {myTasks.length===0 && <p className="t2 sm">No tasks assigned to you yet.</p>}
            </div>
          </div>
        )}

        {/* ── TASK DETAIL ── */}
        {page==='detail' && (
          <div className="page">
            <div className="ph"><h1>Task Detail</h1><p>Full vehicle and service info, history, and status update.</p></div>
            {selectedTask
              ? <TaskDetail t={selectedTask} actions={actions} onStatusModal={openStatusModal} onConfirmModal={openConfirmModal} user={user}/>
              : <p className="t2 sm">Select a task from My Tasks to view details.</p>}
          </div>
        )}

        {/* ── MATERIALS ── */}
        {page==='materials' && <MaterialsPage actions={actions} myTasks={myTasks} user={user}/>}

        {/* ── NOTEPAD ── */}
        {page==='notepad' && <NotepadPage myTasks={myTasks}/>}
      </div>

      {/* Status Modal */}
      <Modal open={statusModal} onClose={()=>setStatusModal(false)} title="Update Task Status"
        footer={<><button className="btn btn-ghost" onClick={()=>setStatusModal(false)}>Cancel</button><button className="btn btn-orange" onClick={applyStatus}>Apply Update</button></>}>
        <div className="fgrp"><label className="flbl">New Status</label>
          <select className="fsel" value={newStatus} onChange={e=>setNewStatus(e.target.value)}>
            {ALL_STATUSES.map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="fgrp"><label className="flbl">Update Note</label>
          <textarea className="ftxt" value={statusNote} onChange={e=>setStatusNote(e.target.value)} placeholder="Describe what was done..." rows={4}/>
        </div>
      </Modal>

      {/* Confirm Stage Modal */}
      <Modal open={confirmModal} onClose={()=>setConfirmModal(false)} title="Confirm Stage Completion"
        footer={<><button className="btn btn-ghost" onClick={()=>setConfirmModal(false)}>Cancel</button><button className="btn btn-green" onClick={applyConfirm}>✓ Confirm &amp; Pass to Next Stage</button></>}>
        {selectedTask && (
          <div style={{textAlign:'center',padding:'16px 0'}}>
            <div style={{fontSize:40,marginBottom:12}}>✅</div>
            <div style={{fontWeight:700,fontSize:15,marginBottom:6}}>Confirm: <span style={{color:'var(--green)'}}>{selectedTask.stages[selectedTask.currentStage]}</span></div>
            {selectedTask.currentStage < selectedTask.stages.length-1
              ? <div className="sm t2">Next: <strong style={{color:'var(--cyan)'}}>{selectedTask.stages[selectedTask.currentStage+1]}</strong></div>
              : <div className="sm t2">Final stage — task will be sent to manager for approval.</div>}
          </div>
        )}
      </Modal>
    </div>
  );
}

function TaskDetail({ t, actions, onStatusModal, onConfirmModal, user }) {
  const [notes, setNotes] = useState(t.mechanicNotes||'');
  const c = t.customerId;
  const v = t.vehicleId;
  const svc = t.serviceId;

  const saveNotes = async () => {
    try { await actions.updateMechanicNotes(t._id, notes); toast('Notes saved','ok'); }
    catch(e){ toast(e.message||'Failed','err'); }
  };

  return (
    <div>
      <div className="g2 gap">
        <div className="card">
          <div className="card-top-bar" style={{'--bar-c':'var(--orange)'}}/>
          <div className="card-head"><span className="card-title">Vehicle Info</span><StatusChip status={t.status}/></div>
          <div className="card-body">
            <Car3D accentColor="rgba(255,106,0,0.12)" scanColor="rgba(255,106,0,0.4)"/>
            <div style={{marginTop:14,display:'grid',gap:8}}>
              {[['Make/Model',`${v?.make} ${v?.model}`],['Year',v?.year],['Plate',v?.plate],['VIN',v?.vin||'—'],['Colour',v?.color],['Mileage',`${v?.mileage?.toLocaleString()} km`]].map(([k,val])=>(
                <div key={k} className="flex jcsb"><span className="xs t3">{k}</span><span className="mono sm t2">{val}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-top-bar" style={{'--bar-c':'var(--green)'}}/>
          <div className="card-head"><span className="card-title">Service &amp; Customer</span></div>
          <div className="card-body">
            <div style={{fontWeight:700,fontSize:16,marginBottom:8}}>{svc?.name}</div>
            <div className="flex gap8 mt4 mb16"><StatusChip status={t.status}/><PrioChip priority={t.priority}/></div>
            <div style={{display:'grid',gap:8,marginBottom:16}}>
              {[['Assigned',t.assignedDate],['Est. Done',t.estimatedDone],['Cost',`${svc?.price?.toLocaleString()} Birr`]].map(([k,v])=>(
                <div key={k} className="flex jcsb"><span className="xs t3">{k}</span><span className="mono sm tc">{v}</span></div>
              ))}
            </div>
            <div className="divider"/>
            <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>Customer Contact</div>
            <div style={{background:'rgba(0,85,238,.08)',border:'1px solid var(--border)',borderRadius:10,padding:14}}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:6}}>{c?.name}</div>
              <div className="flex gap8 mt4"><span className="xs t3">📞</span><span className="mono sm tc">{c?.phone}</span></div>
              <div className="flex gap8 mt4"><span className="xs t3">✉</span><span className="sm t2">{c?.email}</span></div>
            </div>
            <div className="divider"/>
            <div className="flbl" style={{marginBottom:6}}>Customer Issue</div>
            <div style={{background:'rgba(0,85,238,.06)',border:'1px solid var(--border)',borderRadius:8,padding:12,fontSize:12.5,color:'var(--txt2)',lineHeight:1.6}}>{t.notes||'No description.'}</div>
          </div>
        </div>
      </div>
      <div className="g2 gap">
        <div className="card">
          <div className="card-head"><span className="card-title">Repair Progress</span>
            <div className="flex gap8">
              <button className="btn btn-orange btn-sm" onClick={()=>onStatusModal(t)}>Update Status</button>
              <button className="btn btn-green btn-sm"  onClick={()=>onConfirmModal(t)}>✓ Confirm Stage</button>
            </div>
          </div>
          <div className="card-body">
            <Tracker stages={t.stages} currentStage={t.currentStage}/>
            <div className="fgrp mt16"><label className="flbl">My Work Notes</label>
              <textarea className="ftxt" rows={5} value={notes} onChange={e=>setNotes(e.target.value)}/>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={saveNotes}>Save Notes</button>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Activity Log</span><span className="xs mono t3">{t.history?.length||0} events</span></div>
          <div className="card-body" style={{maxHeight:340,overflowY:'auto'}}>
            {t.history?.map((h,i)=>(
              <div key={i} className="tl-item">
                <div className="tl-dot" style={{color:'var(--orange)',background:'var(--orange)'}}/>
                <div><div className="tl-text">{h.action} <strong>— {h.by}</strong></div><div className="tl-time">{h.date||new Date(h.createdAt).toLocaleString()}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><span className="card-title">Material Requests for This Task</span></div>
        <div className="card-body">
          {(t.materialRequests||[]).length ? (t.materialRequests||[]).map((r,i)=>(
            <div key={i} className="flex jcsb" style={{padding:'10px 0',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
              <div><div className="sm bold">{r.item}</div><div className="xs t3 mt4">Qty: {r.qty} · {r.price?.toLocaleString()} Birr</div></div>
              <span className={`chip ${r.status==='Approved'?'chip-done':r.status==='Rejected'?'chip-cancel':'chip-pending'}`}><span className="dot"/>{r.status}</span>
            </div>
          )) : <p className="t2 sm">No material requests for this task yet.</p>}
        </div>
      </div>
    </div>
  );
}

function MaterialsPage({ actions, myTasks, user }) {
  const [taskId, setTaskId] = useState(myTasks[0]?._id||'');
  const [item,   setItem]   = useState('');
  const [qty,    setQty]    = useState(1);
  const [price,  setPrice]  = useState('');
  const [reason, setReason] = useState('');

  const submit = async () => {
    if(!item.trim()){toast('Please enter item name','warn');return;}
    try {
      await actions.addMaterialRequest(taskId, { item, qty:parseInt(qty)||1, price:parseInt(price)||0, reason });
      toast('✅ Request submitted to manager','ok');
      setItem(''); setQty(1); setPrice(''); setReason('');
    } catch(e){ toast(e.message||'Failed','err'); }
  };

  const allReqs = myTasks.flatMap(t=>(t.materialRequests||[]).map(r=>({...r,taskId:t._id})));

  return (
    <div className="page">
      <div className="ph"><h1>Material Requests</h1><p>Request parts or materials from the manager.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">New Request</span></div>
          <div className="card-body">
            <div className="fgrp"><label className="flbl">Select Task</label>
              <select className="fsel" value={taskId} onChange={e=>setTaskId(e.target.value)}>
                {myTasks.map(t=><option key={t._id} value={t._id}>{t._id?.slice(-6)} — {t.vehicleId?.make} {t.vehicleId?.model}</option>)}
              </select>
            </div>
            <div className="fg2">
              <div className="fgrp"><label className="flbl">Item / Part Name</label><input className="finp" value={item} onChange={e=>setItem(e.target.value)} placeholder="e.g. Timing Chain Kit"/></div>
              <div className="fgrp"><label className="flbl">Quantity</label><input className="finp" type="number" value={qty} onChange={e=>setQty(e.target.value)} min={1}/></div>
            </div>
            <div className="fgrp"><label className="flbl">Estimated Price (Birr)</label><input className="finp" type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="0"/></div>
            <div className="fgrp"><label className="flbl">Reason / Notes</label><textarea className="ftxt" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Why is this part needed?"/></div>
            <button className="btn btn-orange btn-full" onClick={submit}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Submit Request to Manager
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">My Requests</span></div>
          <div style={{padding:'8px 0'}}>
            {allReqs.length ? allReqs.map((r,i)=>(
              <div key={i} className="flex jcsb" style={{padding:'12px 18px',borderBottom:'1px solid rgba(0,85,238,.06)'}}>
                <div><div className="sm bold">{r.item}</div><div className="xs t3 mt4">Qty: {r.qty} · {r.price?.toLocaleString()} Birr</div></div>
                <span className={`chip ${r.status==='Approved'?'chip-done':r.status==='Rejected'?'chip-cancel':'chip-pending'}`}><span className="dot"/>{r.status}</span>
              </div>
            )) : <p className="t2 sm" style={{padding:16}}>No requests submitted yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function NotepadPage({ myTasks }) {
  const [text, setText] = useState('');
  const contacts = [...new Map(myTasks.map(t=>[t.customerId?._id,t.customerId])).values()].filter(Boolean);
  return (
    <div className="page">
      <div className="ph"><h1>My Notepad</h1><p>Personal notes, reminders, and customer contacts.</p></div>
      <div className="g2">
        <div className="card">
          <div className="card-head"><span className="card-title">Personal Notes</span>
            <button className="btn btn-orange btn-sm" onClick={()=>toast('Notes saved locally','ok')}>Save</button>
          </div>
          <div className="card-body">
            <textarea className="notepad" rows={14} value={text} onChange={e=>setText(e.target.value)} placeholder="Write your notes here..."/>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Customer Contacts</span></div>
          <div className="card-body">
            {contacts.map(c=>(
              <div key={c?._id} style={{background:'rgba(0,85,238,.07)',border:'1px solid var(--border)',borderRadius:10,padding:14,marginBottom:10}}>
                <div style={{fontWeight:700,fontSize:14,marginBottom:6}}>{c?.name}</div>
                <div className="flex gap8"><span className="xs t3">📞</span><span className="mono sm tc">{c?.phone}</span></div>
                <div className="flex gap8 mt4"><span className="xs t3">✉</span><span className="sm t2">{c?.email}</span></div>
              </div>
            ))}
            {contacts.length===0 && <p className="t2 sm">No customer contacts yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
