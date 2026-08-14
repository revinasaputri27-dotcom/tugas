import { useEffect, useMemo, useState } from 'react';

const initialTasks = [
  { id: 1, title: 'Design onboarding flow', project: 'Product Launch', assignee: 'Alya', priority: 'High', status: 'In Progress', deadline: '2026-08-15', recurring: true, checklist: ['Wireframe', 'Copy review'], comments: 3, attachments: 2, department: 'Product', progress: 68 },
  { id: 2, title: 'Prepare investor deck', project: 'Finance', assignee: 'Riko', priority: 'Urgent', status: 'Review', deadline: '2026-08-10', recurring: true, checklist: ['Update figures', 'Add risks'], comments: 1, attachments: 0, department: 'Finance', progress: 85 },
  { id: 3, title: 'Client feedback review', project: 'Client Ops', assignee: 'Nina', priority: 'Medium', status: 'Completed', deadline: '2026-08-12', recurring: false, checklist: ['Summarize notes'], comments: 2, attachments: 1, department: 'Operations', progress: 100 },
  { id: 4, title: 'Repair QA checklist', project: 'Operations', assignee: 'Doni', priority: 'Low', status: 'Queued', deadline: '2026-08-18', recurring: false, checklist: ['Validate steps'], comments: 0, attachments: 0, department: 'QA', progress: 20 }
];

const priorityColors = {
  Low: 'bg-sky-500/15 text-sky-300',
  Medium: 'bg-amber-500/15 text-amber-300',
  High: 'bg-orange-500/15 text-orange-300',
  Urgent: 'bg-rose-500/15 text-rose-300'
};

const statusMeta = {
  Queued: { label: 'Queued', color: 'text-slate-300', accent: 'border-slate-700' },
  'In Progress': { label: 'In Progress', color: 'text-cyan-400', accent: 'border-cyan-500/40' },
  Review: { label: 'Review', color: 'text-violet-400', accent: 'border-violet-500/40' },
  Completed: { label: 'Completed', color: 'text-emerald-400', accent: 'border-emerald-500/40' }
};
const statusOrder = ['Queued', 'In Progress', 'Review', 'Completed'];

const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'todo', label: 'Todo' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' }
];

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('business-todo-tasks');
      return saved ? JSON.parse(saved) : initialTasks;
    } catch {
      return initialTasks;
    }
  });
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('business-todo-projects');
      if (saved) return JSON.parse(saved);
    } catch {}
    return Array.from(new Set(initialTasks.map((t) => t.project)));
  });
  const [editTaskId, setEditTaskId] = useState(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');
  const [activeView, setActiveView] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('business-todo-auth') === 'true');
  const [loginForm, setLoginForm] = useState({ email: 'demo@company.com', password: 'demo123' });
  const [form, setForm] = useState({ title: '', project: '', assignee: '', priority: 'Medium', status: 'Queued', deadline: '', recurring: false });
  const [projectFilter, setProjectFilter] = useState('All');

  useEffect(() => {
    localStorage.setItem('business-todo-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem('business-todo-projects', JSON.stringify(projects));
    } catch {}
  }, [projects]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.status === 'Completed').length;
    const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
    const review = tasks.filter((task) => task.status === 'Review').length;
    const queued = tasks.filter((task) => task.status === 'Queued').length;
    const progress = Math.round((completed / total) * 100) || 0;
    return { total, completed, inProgress, review, queued, progress };
  }, [tasks]);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const term = search.toLowerCase();
    const matchesSearch = [task.title, task.project, task.assignee, task.priority, task.status].join(' ').toLowerCase().includes(term);
    const matchesPriority = filterPriority === 'All' || task.priority === filterPriority;
    const matchesProject = projectFilter === 'All' || task.project === projectFilter;
    return matchesSearch && matchesPriority && matchesProject;
  }), [tasks, search, filterPriority, projectFilter]);


  const taskCounts = useMemo(() => {
    const map = { Queued: 0, 'In Progress': 0, Review: 0, Completed: 0 };
    tasks.forEach((task) => {
      map[task.status] += 1;
    });
    return map;
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const projectName = newProjectName.trim() ? newProjectName.trim() : (form.project || 'General');
    if (newProjectName.trim() && !projects.includes(projectName)) setProjects((p) => [projectName, ...p]);

    if (editTaskId) {
      setTasks((current) => current.map((t) => (t.id === editTaskId ? {
        ...t,
        title: form.title,
        project: projectName,
        assignee: form.assignee || 'Unassigned',
        priority: form.priority,
        status: form.status,
        deadline: form.deadline || '',
        recurring: form.recurring,
        progress: form.status === 'Completed' ? 100 : form.status === 'Review' ? 80 : form.status === 'In Progress' ? 55 : 20
      } : t)));
      setEditTaskId(null);
    } else {
      const newTask = {
        id: Date.now(),
        title: form.title,
        project: projectName,
        assignee: form.assignee || 'Unassigned',
        priority: form.priority,
        status: form.status,
        deadline: form.deadline || '',
        recurring: form.recurring,
        checklist: [],
        comments: 0,
        attachments: 0,
        department: 'Operations',
        progress: form.status === 'Completed' ? 100 : form.status === 'Review' ? 80 : form.status === 'In Progress' ? 55 : 20
      };
      setTasks([newTask, ...tasks]);
    }

    setShowModal(false);
    setForm({ title: '', project: '', assignee: '', priority: 'Medium', status: 'Queued', deadline: '', recurring: false });
    setNewProjectName('');
  };

  const moveTask = (id, status) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, status, progress: status === 'Completed' ? 100 : status === 'Review' ? 80 : status === 'In Progress' ? 55 : 20 } : task)));
  };

  const advanceStatus = (task) => {
    const order = ['Queued', 'In Progress', 'Review', 'Completed'];
    const index = order.indexOf(task.status);
    const nextStatus = order[(index + 1) % order.length];
    moveTask(task.id, nextStatus);
  };

  const openEdit = (task) => {
    setForm({ title: task.title, project: task.project, assignee: task.assignee, priority: task.priority, status: task.status, deadline: task.deadline || '', recurring: task.recurring });
    setEditTaskId(task.id);
    setShowModal(true);
  };

  const clearDeadline = (id) => {
    setTasks((current) => current.map((t) => (t.id === id ? { ...t, deadline: '' } : t)));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.email && loginForm.password) {
      setIsLoggedIn(true);
      localStorage.setItem('business-todo-auth', 'true');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('business-todo-auth', 'false');
  };

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] p-4 text-slate-100">
        <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl shadow-black/40">
          <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="bg-slate-950/80 p-8 lg:p-10">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Secure workspace</p>
              <h1 className="mt-3 text-3xl font-semibold">Business Todo & Team Command Center</h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400">Professional task orchestration for teams with deadlines, recurring work, approvals, reporting, and productivity insight in one elegant platform.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {['Live priorities', 'Recurring workflows', 'Approval routing', 'Team analytics'].map((item) => (
                  <div key={item} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-sm text-slate-300">{item}</div>
                ))}
              </div>
            </div>
            <div className="p-8 lg:p-10">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                <h2 className="text-2xl font-semibold">Welcome back</h2>
                <p className="mt-2 text-sm text-slate-400">Sign in to continue managing your business operations.</p>
                <form onSubmit={handleLogin} className="mt-6 space-y-3">
                  <input value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} type="email" placeholder="Email address" className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3" />
                  <input value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} type="password" placeholder="Password" className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3" />
                  <button type="submit" className="w-full rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950">Sign in</button>
                </form>
                <p className="mt-4 text-center text-xs text-slate-500">Demo credentials: demo@company.com / demo123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.12),_transparent_28%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 lg:flex-row lg:p-8">
        <aside className="w-full rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-2xl shadow-black/30 lg:w-72">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/20 text-xl text-cyan-300">◎</div>
            <div>
              <p className="text-sm font-semibold">OpsFlow</p>
              <p className="text-xs text-slate-400">Business Suite</p>
            </div>
          </div>
          <nav className="mt-8 space-y-2">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => setActiveView(item.id)} className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${activeView === item.id ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:bg-slate-800'}`}>
                <span>{item.label}</span>
                <span className="text-slate-500">→</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Current user</p>
            <p className="mt-1 font-semibold">Alya Chen</p>
            <p className="text-sm text-slate-400">Operations Lead</p>
            <button onClick={handleLogout} className="mt-4 w-full rounded-2xl border border-slate-700 px-3 py-2 text-sm">Logout</button>
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <header className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-black/30">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Business Todo & Task Management</p>
                <h1 className="mt-2 text-3xl font-semibold">Command Center Dashboard</h1>
                <p className="mt-2 text-sm text-slate-400">Manage projects, approvals, reminders, recurring work, and team delivery from one place.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                  <p className="text-xs uppercase text-slate-400">Productivity</p>
                  <p className="text-xl font-semibold">87%</p>
                </div>
                <button onClick={() => setShowModal(true)} className="rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400">+ New Task</button>
              </div>
            </div>
          </header>

          {activeView === 'dashboard' && (
            <>
              <section className="grid gap-4 md:grid-cols-4">
                {[
                  { label: 'TOTAL TASK', value: stats.total, color: 'from-cyan-500 to-blue-600' },
                  { label: 'COMPLETED', value: stats.completed, color: 'from-emerald-500 to-green-600' },
                  { label: 'IN PROGRESS', value: stats.inProgress, color: 'from-amber-500 to-orange-600' },
                  { label: 'REVIEW', value: stats.review, color: 'from-violet-500 to-purple-600' }
                ].map((card) => (
                  <div key={card.label} className={`rounded-3xl bg-gradient-to-br ${card.color} p-[1px]`}>
                    <div className="rounded-[22px] bg-slate-950/90 p-4">
                      <p className="text-sm text-slate-400">{card.label}</p>
                      <p className="mt-2 text-3xl font-semibold">{card.value}</p>
                    </div>
                  </div>
                ))}
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold">Project Progress</h2>
                      <p className="text-sm text-slate-400">Execution health across active delivery work</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-semibold">{stats.progress}%</p>
                      <p className="text-sm text-slate-400">Overall</p>
                    </div>
                  </div>
                  <div className="mt-4 h-3 rounded-full bg-slate-800">
                    <div className="h-3 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: `${stats.progress}%` }} />
                  </div>
                  <div className="mt-6 grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                      <p className="text-sm text-slate-400">Queued</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.queued}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                      <p className="text-sm text-slate-400">In progress</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.inProgress}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                      <p className="text-sm text-slate-400">Completed</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.completed}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
                  <h2 className="text-xl font-semibold">Team workload</h2>
                  <div className="mt-4 space-y-3 text-sm text-slate-300">
                    {['Alya · 82%', 'Riko · 74%', 'Nina · 68%', 'Doni · 61%'].map((item) => (
                      <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3">
                        <span>{item}</span>
                        <span className="text-cyan-300">Balanced</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Operational board</h2>
                    <p className="text-sm text-slate-400">Drag tasks into a new stage or advance them directly.</p>
                  </div>
                  <div className="text-sm text-slate-400">Live workflow</div>
                </div>
                <div className="mt-6 grid gap-4 lg:grid-cols-4">
                  {statusOrder.map((status) => {
                    const meta = statusMeta[status];
                    return (
                      <div key={status} onDragOver={(e) => e.preventDefault()} onDrop={() => moveTask(Number(localStorage.getItem('drag-task-id')), status)} className={`rounded-2xl border ${meta.accent} bg-slate-950/70 p-3`}>
                        <div className="flex items-center justify-between">
                          <h3 className={`font-medium ${meta.color}`}>{meta.label}</h3>
                          <span className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-400">{taskCounts[status] || 0}</span>
                        </div>
                        <div className="mt-3 space-y-2">
                          {filteredTasks.filter((task) => task.status === status).map((task) => (
                            <div key={task.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(task.id)); localStorage.setItem('drag-task-id', String(task.id)); }} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-sm">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-slate-200">{task.title}</span>
                                <span className={`rounded-full px-2 py-1 text-[11px] ${priorityColors[task.priority]}`}>{task.priority}</span>
                              </div>
                              <p className="mt-2 text-xs text-slate-400">{task.project} • {task.assignee}</p>
                              <div className="mt-2 h-1.5 rounded-full bg-slate-800">
                                <div className="h-1.5 rounded-full bg-cyan-500" style={{ width: `${task.progress}%` }} />
                              </div>
                              <div className="mt-3 flex items-center justify-between">
                                <span className="text-[11px] text-slate-500">Due {task.deadline || '—'}</span>
                                <div className="flex items-center gap-2">
                                  <button onClick={() => advanceStatus(task)} className="text-xs text-cyan-300">Advance</button>
                                  <button onClick={() => openEdit(task)} className="text-xs text-slate-300">Edit</button>
                                  <button onClick={() => clearDeadline(task.id)} className="text-xs text-rose-400">Clear deadline</button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {activeView === 'todo' && (
            <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Task list</h2>
                  <p className="text-sm text-slate-400">Search, filter, and manage recurring items with reminders and priorities.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks" className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 lg:w-60" />
                  <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                    <option value="All">All priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                    <option value="All">All projects</option>
                    {projects.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                {filteredTasks.map((task) => (
                  <div key={task.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{task.title}</h3>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityColors[task.priority]}`}>{task.priority}</span>
                          {task.recurring && <span className="rounded-full bg-violet-500/10 px-2 py-1 text-xs text-violet-300">Recurring</span>}
                        </div>
                        <p className="mt-2 text-sm text-slate-400">{task.project} • {task.assignee} • {task.department}</p>
                      </div>
                      <div className="text-sm text-slate-400">
                        <p>Deadline: {task.deadline}</p>
                        <p>Checklist: {task.checklist.length} • Comments: {task.comments}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button onClick={() => advanceStatus(task)} className="rounded-xl bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950">Advance status</button>
                      <button className="rounded-xl border border-slate-700 px-3 py-2 text-sm">Reminder</button>
                      <button className="rounded-xl border border-slate-700 px-3 py-2 text-sm">Approval</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeView === 'reports' && (
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
                <h2 className="text-xl font-semibold">Weekly report</h2>
                <p className="mt-2 text-sm text-slate-400">Delivery and performance summary for your team.</p>
                <div className="mt-6 grid gap-3">
                  {[
                    ['Milestones delivered', '12'],
                    ['Approval cycle', '2.4 days'],
                    ['Recurring tasks completed', '8'],
                    ['Pending follow-ups', '4']
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm">
                      <span>{label}</span>
                      <span className="font-semibold text-cyan-300">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
                <h2 className="text-xl font-semibold">Priority breakdown</h2>
                <div className="mt-6 space-y-3">
                  {['Low', 'Medium', 'High', 'Urgent'].map((priority) => {
                    const count = tasks.filter((task) => task.priority === priority).length;
                    return (
                      <div key={priority} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span>{priority}</span>
                          <span className="text-cyan-300">{count} tasks</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {activeView === 'settings' && (
            <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold">Workspace settings</h2>
              <p className="mt-2 text-sm text-slate-400">Configure automation, reminders, roles, and collaboration preferences.</p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {['Role & permission', 'Reminder rules', 'Notification center', 'Subscription plan'].map((item) => (
                  <div key={item} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">{item}</div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Create new task</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={addTask} className="mt-4 space-y-3">
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" />
              <div className="grid gap-2">
                <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                  <option value="">General</option>
                  {projects.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <input value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} placeholder="Or add new project (optional)" className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" />
              </div>
              <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="Assignee" className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" />
              <div className="grid gap-3 md:grid-cols-2">
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
                  <option>Queued</option>
                  <option>In Progress</option>
                  <option>Review</option>
                  <option>Completed</option>
                </select>
              </div>
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" />
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.checked })} />
                Recurring task
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-2xl border border-slate-700 px-4 py-2">Cancel</button>
                <button type="submit" className="rounded-2xl bg-cyan-500 px-4 py-2 font-medium text-slate-950">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
