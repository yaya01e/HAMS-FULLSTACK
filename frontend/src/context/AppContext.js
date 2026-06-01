import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import {
  authAPI, mechanicAPI, vehicleAPI, serviceAPI,
  taskAPI, appointmentAPI, notificationAPI, reportAPI,
  userAPI, saveToken, removeToken, getToken,
} from '../services/api';

const AppContext = createContext(null);

const initialState = {
  currentUser:   null,
  loading:       true,
  mechanics:     [],
  customers:     [],
  vehicles:      [],
  services:      [],
  tasks:         [],
  appointments:  [],
  notifications: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':     return { ...state, currentUser: action.payload, loading: false };
    case 'SET_LOADING':  return { ...state, loading: action.payload };
    case 'LOGOUT':       return { ...initialState, loading: false };
    case 'SET_DATA':     return { ...state, [action.key]: action.payload };
    case 'ADD_ITEM':     return { ...state, [action.key]: [action.payload, ...state[action.key]] };
    case 'UPDATE_ITEM':  return { ...state, [action.key]: state[action.key].map(i => (i._id === action.payload._id ? action.payload : i)) };
    case 'REMOVE_ITEM':  return { ...state, [action.key]: state[action.key].filter(i => i._id !== action.payload) };
    default:             return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Restore session on mount
  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          const { user } = await authAPI.getMe();
          dispatch({ type: 'SET_USER', payload: user });
        } catch {
          removeToken();
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    })();
  }, []);

  const set   = (key, payload) => dispatch({ type: 'SET_DATA',    key, payload });
  const add   = (key, payload) => dispatch({ type: 'ADD_ITEM',    key, payload });
  const upd   = (key, payload) => dispatch({ type: 'UPDATE_ITEM', key, payload });
  const del   = (key, payload) => dispatch({ type: 'REMOVE_ITEM', key, payload });

  const actions = {

    /* ── AUTH ── */
    login: useCallback(async (email, password) => {
      const { token, user } = await authAPI.login({ email, password });
      saveToken(token);
      dispatch({ type: 'SET_USER', payload: user });
      return user;
    }, []),

    logout: useCallback(() => {
      removeToken();
      dispatch({ type: 'LOGOUT' });
    }, []),

    /* ── LOAD DATA ── */
    loadAll: useCallback(async (role) => {
      try {
        const calls = [
          serviceAPI.getAll().then(r  => set('services',     r.services)),
          vehicleAPI.getAll().then(r  => set('vehicles',     r.vehicles)),
          taskAPI.getAll().then(r     => set('tasks',        r.tasks)),
          appointmentAPI.getAll().then(r => set('appointments', r.appointments)),
          notificationAPI.getAll().then(r => set('notifications', r.notifications)),
        ];
        if (role === 'manager') {
          calls.push(mechanicAPI.getAll().then(r => set('mechanics', r.mechanics)));
          calls.push(userAPI.getCustomers().then(r => set('customers', r.customers)));
        }
        if (role === 'mechanic') {
          calls.push(mechanicAPI.getAll().then(r => set('mechanics', r.mechanics)));
        }
        await Promise.allSettled(calls);
      } catch (e) { console.error('loadAll error', e); }
    }, []),

    loadTasks:         useCallback(async (s) => { const r = await taskAPI.getAll(s); set('tasks', r.tasks); }, []),
    loadNotifications: useCallback(async ()  => { const r = await notificationAPI.getAll(); set('notifications', r.notifications); }, []),

    /* ── MECHANICS ── */
    addMechanic:    useCallback(async (d)  => { const r = await mechanicAPI.add(d); add('mechanics', r.mechanic); return r; }, []),
    removeMechanic: useCallback(async (id) => { await mechanicAPI.remove(id);            del('mechanics', id); }, []),

    /* ── VEHICLES ── */
    addVehicle: useCallback(async (d) => { const r = await vehicleAPI.add(d); add('vehicles', r.vehicle); return r.vehicle; }, []),

    /* ── SERVICES ── */
    addService:     useCallback(async (d)  => { const r = await serviceAPI.add(d);    add('services', r.service); }, []),
    toggleService:  useCallback(async (id) => { const r = await serviceAPI.toggle(id); upd('services', r.service); }, []),
    deleteService:  useCallback(async (id) => { await serviceAPI.remove(id);           del('services', id); }, []),

    /* ── TASKS ── */
    createTask: useCallback(async (d) => {
      const r = await taskAPI.create(d);
      add('tasks', r.task);
      return r.task;
    }, []),

    updateTaskStatus: useCallback(async (id, status, note) => {
      const r = await taskAPI.updateStatus(id, { status, note });
      upd('tasks', r.task);
      return r.task;
    }, []),

    confirmStage: useCallback(async (id) => {
      const r = await taskAPI.confirmStage(id);
      upd('tasks', r.task);
      return r.task;
    }, []),

    updateMechanicNotes: useCallback(async (id, mechanicNotes) => {
      const r = await taskAPI.updateNotes(id, { mechanicNotes });
      upd('tasks', r.task);
    }, []),

    addMaterialRequest: useCallback(async (taskId, d) => {
      const r = await taskAPI.addMaterialReq(taskId, d);
      upd('tasks', r.task);
    }, []),

    reviewMaterialRequest: useCallback(async (taskId, reqId, approved) => {
      const r = await taskAPI.reviewMaterialReq(taskId, reqId, { approved });
      upd('tasks', r.task);
    }, []),

    approveTask: useCallback(async (id) => {
      const r = await taskAPI.approve(id);
      upd('tasks', r.task);
      // Refresh notifications after approval
      const nr = await notificationAPI.getAll();
      set('notifications', nr.notifications);
    }, []),

    /* ── APPOINTMENTS ── */
    addAppointment: useCallback(async (d) => {
      const r = await appointmentAPI.create(d);
      add('appointments', r.appointment);
      return r.appointment;
    }, []),

    updateAppointment: useCallback(async (id, d) => {
      const r = await appointmentAPI.update(id, d);
      upd('appointments', r.appointment);
    }, []),

    /* ── NOTIFICATIONS ── */
    markNotifsRead: useCallback(async () => {
      await notificationAPI.markAllRead();
      const r = await notificationAPI.getAll();
      set('notifications', r.notifications);
    }, []),

    /* ── REPORTS ── */
    getOverview:       useCallback(() => reportAPI.overview(),       []),
    getCustomerReport: useCallback(() => reportAPI.customerReport(), []),
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
