import { useEffect, useMemo, useState } from 'react';

const initialTasks = [];

const priorityColors = {
  Low: 'bg-sky-100 text-sky-700',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-orange-100 text-orange-700',
  Urgent: 'bg-rose-100 text-rose-700'
};

const statusMeta = {
  todo: { label: 'Todo', color: 'text-yellow-600', accent: 'border-yellow-200' },
  progress: { label: 'Progress', color: 'text-cyan-600', accent: 'border-cyan-200' },
  review: { label: 'Review', color: 'text-violet-600', accent: 'border-violet-200' },
  completed: { label: 'Completed', color: 'text-emerald-600', accent: 'border-emerald-200' }
};
const statusOrder = ['todo', 'progress', 'review', 'completed'];

const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'projects', label: 'Projects' },
  { id: 'newtask', label: 'New Task' },
  { id: 'todo', label: 'Todo' },
  { id: 'team', label: 'Team Management' },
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: 'demo@company.com', password: 'demo123' });
  const [form, setForm] = useState({ title: '', project: '', team: '', priority: 'Medium', status: 'todo', deadline: '', recurring: false, todoStatus: false });
  const [projectFilter, setProjectFilter] = useState('All');
  const [editProjectDeadlines, setEditProjectDeadlines] = useState({});
  const [editingProject, setEditingProject] = useState(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [teamMembers, setTeamMembers] = useState([
    { id: 1, name: 'Alya Chen', role: 'Operations Lead', email: 'alya@company.com' },
    { id: 2, name: 'Riko Pratama', role: 'Finance Manager', email: 'riko@company.com' },
    { id: 3, name: 'Nina Wijaya', role: 'Client Manager', email: 'nina@company.com' },
    { id: 4, name: 'Doni Hermawan', role: 'QA Lead', email: 'doni@company.com' }
  ]);
  const [newTeamMember, setNewTeamMember] = useState({ name: '', role: '', email: '' });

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
    const todo = tasks.filter((task) => task.status === 'todo').length;
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const progress = tasks.filter((task) => task.status === 'progress').length;
    const review = tasks.filter((task) => task.status === 'review').length;
    const progressPercent = Math.round((completed / total) * 100) || 0;
    return { total, todo, completed, progress, review, progressPercent };
  }, [tasks]);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const term = search.toLowerCase();
    const matchesSearch = [task.title, task.project, task.assignee, task.priority, task.status].join(' ').toLowerCase().includes(term);
    const matchesPriority = filterPriority === 'All' || task.priority === filterPriority;
    const matchesProject = projectFilter === 'All' || task.project === projectFilter;
    return matchesSearch && matchesPriority && matchesProject;
  }), [tasks, search, filterPriority, projectFilter]);


  const taskCounts = useMemo(() => {
    const map = { todo: 0, progress: 0, review: 0, completed: 0 };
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
        assignee: form.team || 'Unassigned',
        priority: form.priority,
        status: form.status,
        deadline: form.deadline || '',
        recurring: form.recurring,
        isTodo: form.todoStatus,
        progress: form.status === 'completed' ? 100 : form.status === 'review' ? 80 : form.status === 'progress' ? 55 : 0
      } : t)));
      setEditTaskId(null);
    } else {
      const newTask = {
        id: Date.now(),
        title: form.title,
        project: projectName,
        assignee: form.team || 'Unassigned',
        priority: form.priority,
        status: form.status,
        deadline: form.deadline || '',
        recurring: form.recurring,
        isTodo: form.todoStatus,
        checklist: [],
        comments: 0,
        attachments: 0,
        department: 'Operations',
        progress: form.status === 'completed' ? 100 : form.status === 'review' ? 80 : form.status === 'progress' ? 55 : 0
      };
      setTasks([newTask, ...tasks]);
    }

    setShowModal(false);
    setForm({ title: '', project: '', team: '', priority: 'Medium', status: 'todo', deadline: '', recurring: false, todoStatus: false });
    setNewProjectName('');
  };

  const moveTask = (id, status) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, status, progress: status === 'completed' ? 100 : status === 'review' ? 80 : 55 } : task)));
  };

  const advanceStatus = (task) => {
    const order = ['progress', 'review', 'completed'];
    const index = order.indexOf(task.status);
    const nextStatus = order[(index + 1) % order.length];
    moveTask(task.id, nextStatus);
  };

  const openEdit = (task) => {
    setForm({ title: task.title, project: task.project, team: task.assignee, priority: task.priority, status: task.status, deadline: task.deadline || '', recurring: task.recurring, todoStatus: task.isTodo || false });
    setEditTaskId(task.id);
    setShowModal(true);
  };

  const clearDeadline = (id) => {
    setTasks((current) => current.map((t) => (t.id === id ? { ...t, deadline: '' } : t)));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.email && loginForm.password) {
      setActiveView('dashboard');
      setIsLoggedIn(true);
      localStorage.setItem('business-todo-auth', 'true');
    }
  };

  const handleLogout = () => {
    setActiveView('dashboard');
    setIsLoggedIn(false);
    localStorage.setItem('business-todo-auth', 'false');
  };

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-white to-gray-50 p-4 text-slate-900">
        <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg">
          <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="bg-gray-50 p-8 lg:p-10">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-600 font-semibold">Secure workspace</p>
              <h1 className="mt-3 text-3xl font-semibold">Business Todo & Team Command Center</h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">Professional task orchestration for teams with deadlines, recurring work, approvals, reporting, and productivity insight in one elegant platform.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {['Live priorities', 'Recurring workflows', 'Approval routing', 'Team analytics'].map((item) => (
                  <div key={item} className="rounded-2xl border border-gray-200 bg-white p-3 text-sm text-slate-600">{item}</div>
                ))}
              </div>
            </div>
            <div className="p-8 lg:p-10">
              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <h2 className="text-2xl font-semibold">Welcome back</h2>
                <p className="mt-2 text-sm text-slate-600">Sign in to continue managing your business operations.</p>
                <form onSubmit={handleLogin} className="mt-6 space-y-3">
                  <input value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} type="email" placeholder="Email address" className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900" />
                  <input value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} type="password" placeholder="Password" className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900" />
                  <button type="submit" className="w-full rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950">Sign in</button>
                </form>
                <p className="mt-4 text-center text-xs text-slate-600">Demo credentials: demo@company.com / demo123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 lg:flex-row lg:p-8">
        <aside className="w-full rounded-3xl border border-gray-200 bg-white p-5 shadow-md lg:w-72">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-100 text-xl text-cyan-600">◎</div>
            <div>
              <p className="text-sm font-semibold">OpsFlow</p>
              <p className="text-xs text-slate-600">Business Suite</p>
            </div>
          </div>
          <nav className="mt-8 space-y-2">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => setActiveView(item.id)} className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${activeView === item.id ? 'bg-cyan-100 text-cyan-700 font-medium' : 'text-slate-700 hover:bg-gray-100'}`}>
                <span>{item.label}</span>
                <span className="text-slate-400">→</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-slate-600">Current user</p>
            <p className="mt-1 font-semibold">Alya Chen</p>
            <p className="text-sm text-slate-600">Operations Lead</p>
            <button onClick={handleLogout} className="mt-4 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100">Logout</button>
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <header className="rounded-3xl border border-gray-200 bg-white p-6 shadow-md">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-600 font-semibold">Business Todo & Task Management</p>
                <h1 className="mt-2 text-3xl font-semibold">Command Center Dashboard</h1>
                <p className="mt-2 text-sm text-slate-600">Manage projects, approvals, reminders, recurring work, and team delivery from one place.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs uppercase text-slate-600">Productivity</p>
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
                  { label: 'PROGRESS', value: stats.progress, color: 'from-amber-500 to-orange-600' },
                  { label: 'REVIEW', value: stats.review, color: 'from-violet-500 to-purple-600' }
                ].map((card) => (
                  <div key={card.label} className={`rounded-3xl bg-gradient-to-br ${card.color} p-[1px]`}>
                    <div className="rounded-[22px] bg-white p-4">
                      <p className="text-sm text-slate-600">{card.label}</p>
                      <p className="mt-2 text-3xl font-semibold">{card.value}</p>
                    </div>
                  </div>
                ))}
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-3xl border border-gray-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold">Project Progress</h2>
                      <p className="text-sm text-slate-600">Execution health across active delivery work</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-semibold">{stats.progressPercent}%</p>
                      <p className="text-sm text-slate-600">Overall</p>
                    </div>
                  </div>
                  <div className="mt-4 h-3 rounded-full bg-gray-200">
                    <div className="h-3 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: `${stats.progressPercent}%` }} />
                  </div>
                  <div className="mt-6 grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-sm text-slate-600">Progress</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.progress}</p>
                    </div>
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-sm text-slate-600">Review</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.review}</p>
                    </div>
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-sm text-slate-600">Completed</p>
                      <p className="mt-1 text-2xl font-semibold">{stats.completed}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-gray-200 bg-white p-6">
                  <h2 className="text-xl font-semibold">Team workload</h2>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    {['Alya · 82%', 'Riko · 74%', 'Nina · 68%', 'Doni · 61%'].map((item) => (
                      <div key={item} className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 px-3 py-3">
                        <span>{item}</span>
                        <span className="text-cyan-600 font-medium">Balanced</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-gray-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Operational board</h2>
                    <p className="text-sm text-slate-600">Drag tasks into a new stage or advance them directly.</p>
                  </div>
                  <div className="text-sm text-slate-600">Live workflow</div>
                </div>
                <div className="mt-6 grid gap-4 lg:grid-cols-4">
                  {statusOrder.map((status) => {
                    const meta = statusMeta[status];
                    return (
                      <div key={status} onDragOver={(e) => e.preventDefault()} onDrop={() => moveTask(Number(localStorage.getItem('drag-task-id')), status)} className={`rounded-2xl border ${meta.accent} bg-gray-50 p-3`}>
                        <div className="flex items-center justify-between">
                          <h3 className={`font-medium ${meta.color}`}>{meta.label}</h3>
                          <span className="rounded-full bg-gray-200 px-2 py-1 text-xs text-slate-600">{taskCounts[status] || 0}</span>
                        </div>
                        <div className="mt-3 space-y-2">
                          {filteredTasks.filter((task) => task.status === status).map((task) => (
                            <div key={task.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(task.id)); localStorage.setItem('drag-task-id', String(task.id)); }} className="rounded-2xl border border-gray-200 bg-white p-3 text-sm">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-slate-900">{task.title}</span>
                                <span className={`rounded-full px-2 py-1 text-[11px] ${priorityColors[task.priority]}`}>{task.priority}</span>
                              </div>
                              <p className="mt-2 text-xs text-slate-600">{task.project} • {task.assignee}</p>
                              <div className="mt-2 h-1.5 rounded-full bg-gray-200">
                                <div className="h-1.5 rounded-full bg-cyan-500" style={{ width: `${task.progress}%` }} />
                              </div>
                              <div className="mt-3 flex items-center justify-between">
                                <span className="text-[11px] text-slate-600">Due {task.deadline || '—'}</span>
                                <div className="flex items-center gap-2">
                                  <button onClick={() => advanceStatus(task)} className="text-xs text-cyan-600">Advance</button>
                                  <button onClick={() => openEdit(task)} className="text-xs text-slate-600">Edit</button>
                                  <button onClick={() => clearDeadline(task.id)} className="text-xs text-rose-600">Clear</button>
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

          {activeView === 'projects' && (
            <section className="rounded-3xl border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Projects</h2>
                  <p className="text-sm text-slate-600">Manage projects and edit deadlines</p>
                </div>
                <button onClick={() => setShowModal(true)} className="rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-white transition hover:bg-cyan-600">+ New Project Task</button>
              </div>

              <div className="mt-6 grid gap-4">
                {Array.from(new Set(tasks.map(t => t.project))).map((projectName) => {
                  const projectTasks = tasks.filter(t => t.project === projectName);
                  const completedCount = projectTasks.filter(t => t.status === 'completed').length;
                  const totalCount = projectTasks.length;
                  const progressPercent = Math.round((completedCount / totalCount) * 100) || 0;
                  
                  return (
                    <div key={projectName} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-slate-900">{projectName}</h3>
                          <p className="text-sm text-slate-600 mt-1">Tasks: {completedCount}/{totalCount}</p>
                          <div className="mt-2 h-2 rounded-full bg-gray-300">
                            <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${progressPercent}%` }} />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="date"
                            placeholder="Edit deadline"
                            value={editProjectDeadlines[projectName] || ''}
                            onChange={(e) => setEditProjectDeadlines({ ...editProjectDeadlines, [projectName]: e.target.value })}
                            className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-slate-900"
                          />
                          <button
                            onClick={() => {
                              const deadline = editProjectDeadlines[projectName];
                              if (deadline) {
                                alert(`Deadline for ${projectName} set to ${deadline}`);
                              }
                            }}
                            className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600"
                          >
                            Save Deadline
                          </button>
                          <button
                            onClick={() => {
                              setEditingProject(projectName);
                              setEditProjectName(projectName);
                            }}
                            className="rounded-xl bg-blue-500 px-3 py-2 text-sm font-medium text-white hover:bg-blue-600"
                          >
                            Edit Name
                          </button>
                          <button
                            onClick={() => {
                              setTasks(tasks.filter(t => t.project !== projectName));
                              setProjects(projects.filter(p => p !== projectName));
                            }}
                            className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-medium text-white hover:bg-rose-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {editingProject && (
                <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                  <h3 className="font-semibold text-slate-900 mb-3">Edit Project Name</h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editProjectName}
                      onChange={(e) => setEditProjectName(e.target.value)}
                      placeholder="Enter new project name"
                      className="flex-1 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                    <button
                      onClick={() => {
                        if (editProjectName.trim() && editProjectName !== editingProject) {
                          setProjects(projects.map(p => p === editingProject ? editProjectName : p));
                          setTasks(tasks.map(t => t.project === editingProject ? { ...t, project: editProjectName } : t));
                          setEditingProject(null);
                          setEditProjectName('');
                        }
                      }}
                      className="rounded-xl bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingProject(null);
                        setEditProjectName('');
                      }}
                      className="rounded-xl bg-gray-400 px-4 py-2 text-sm font-medium text-white hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {activeView === 'newtask' && (
            <section className="rounded-3xl border border-gray-200 bg-white p-6">
              <div>
                <h2 className="text-xl font-semibold">Create New Task</h2>
                <p className="text-sm text-slate-600 mt-2">Add a new task to your project</p>
              </div>

              <form onSubmit={addTask} className="mt-6 space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm text-slate-900 font-medium mb-2">Task Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Enter task title"
                    className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Select Project</label>
                    <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                      <option value="">General</option>
                      {projects.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Or Create New Project</label>
                    <input
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="New project name (optional)"
                      className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Team Member</label>
                    <select value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                      <option value="">Select team member</option>
                      {teamMembers.map((member) => (
                        <option key={member.id} value={member.name}>{member.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Priority</label>
                    <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                      <option>todo</option>
                      <option>progress</option>
                      <option>review</option>
                      <option>completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-900 font-medium mb-2">Deadline</label>
                    <input
                      type="date"
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                    <input
                      type="checkbox"
                      checked={form.recurring}
                      onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
                    />
                    Mark as recurring task
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                    <input
                      type="checkbox"
                      checked={form.todoStatus}
                      onChange={(e) => setForm({ ...form, todoStatus: e.target.checked })}
                    />
                    Add to Todo List
                  </label>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ title: '', project: '', team: '', priority: 'Medium', status: 'progress', deadline: '', recurring: false, todoStatus: false });
                      setNewProjectName('');
                    }}
                    className="rounded-2xl border border-gray-300 px-6 py-2 font-medium text-slate-900 hover:bg-gray-100"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="rounded-2xl bg-cyan-500 px-6 py-2 font-medium text-white hover:bg-cyan-600"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeView === 'todo' && (
            <section className="rounded-3xl border border-gray-200 bg-white p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Todo List</h2>
                  <p className="text-sm text-slate-600">All your tasks in one place</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks" className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900 lg:w-60" />
                  <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                    <option value="All">All priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                    <option value="All">All projects</option>
                    {projects.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                {filteredTasks.length === 0 ? (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center">
                    <p className="text-slate-600">No tasks found. Create one to get started!</p>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <div key={task.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-lg text-slate-900">{task.title}</h3>
                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityColors[task.priority]}`}>{task.priority}</span>
                            {task.recurring && <span className="rounded-full bg-violet-100 px-2 py-1 text-xs text-violet-700">Recurring</span>}
                          </div>
                          <p className="mt-2 text-sm text-slate-600">{task.project} • {task.assignee} • {task.department}</p>
                          <p className="mt-1 text-sm text-slate-600">Status: <span className={statusMeta[task.status]?.color}>{statusMeta[task.status]?.label}</span></p>
                          <p className="mt-1 text-sm text-slate-600">Deadline: {task.deadline || 'No deadline'}</p>
                          <div className="mt-2 h-2 rounded-full bg-gray-300">
                            <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${task.progress}%` }} />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => advanceStatus(task)} className="rounded-xl bg-cyan-500 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-600">Advance</button>
                          <button onClick={() => openEdit(task)} className="rounded-xl border border-gray-300 px-3 py-2 text-sm text-slate-900 hover:bg-gray-200">Edit</button>
                          <button onClick={() => setTasks(tasks.filter(t => t.id !== task.id))} className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-medium text-white hover:bg-rose-600">Delete</button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeView === 'team' && (
            <section className="space-y-6">
              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold">Team Members</h2>
                    <p className="text-sm text-slate-600 mt-2">Manage your team members and their roles</p>
                  </div>
                  <button 
                    onClick={() => {
                      const name = prompt('Enter team member name:');
                      if (name) {
                        const role = prompt('Enter team member role:');
                        const email = prompt('Enter team member email:');
                        if (role && email) {
                          setTeamMembers([...teamMembers, { id: Date.now(), name, role, email }]);
                        }
                      }
                    }}
                    className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-600"
                  >
                    + Add Member
                  </button>
                </div>

                <div className="grid gap-4">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{member.name}</h3>
                          <p className="text-sm text-slate-600 mt-1">{member.role}</p>
                          <p className="text-sm text-slate-600">{member.email}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const taskCount = tasks.filter(t => t.assignee === member.name).length;
                              alert(`${member.name} has ${taskCount} assigned tasks`);
                            }}
                            className="rounded-xl bg-cyan-500 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-600"
                          >
                            Tasks
                          </button>
                          <button
                            onClick={() => {
                              setTeamMembers(teamMembers.filter(m => m.id !== member.id));
                              setTasks(tasks.map(t => t.assignee === member.name ? { ...t, assignee: 'Unassigned' } : t));
                            }}
                            className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-medium text-white hover:bg-rose-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <h2 className="text-xl font-semibold mb-4">Team Workload Summary</h2>
                <div className="grid gap-3">
                  {teamMembers.map((member) => {
                    const memberTasks = tasks.filter(t => t.assignee === member.name);
                    const completedTasks = memberTasks.filter(t => t.status === 'completed').length;
                    const totalTasks = memberTasks.length;
                    const workloadPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                    
                    return (
                      <div key={member.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900">{member.name}</span>
                          <span className="text-sm text-slate-600">{completedTasks}/{totalTasks} completed</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-300">
                          <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: `${workloadPercent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {activeView === 'reports' && (
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <h2 className="text-xl font-semibold">Weekly report</h2>
                <p className="mt-2 text-sm text-slate-600">Delivery and performance summary for your team.</p>
                <div className="mt-6 grid gap-3">
                  {[
                    ['Milestones delivered', '12'],
                    ['Approval cycle', '2.4 days'],
                    ['Recurring tasks completed', '8'],
                    ['Pending follow-ups', '4']
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
                      <span className="text-slate-900">{label}</span>
                      <span className="font-semibold text-cyan-600">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6">
                <h2 className="text-xl font-semibold">Priority breakdown</h2>
                <div className="mt-6 space-y-3">
                  {['Low', 'Medium', 'High', 'Urgent'].map((priority) => {
                    const count = tasks.filter((task) => task.priority === priority).length;
                    return (
                      <div key={priority} className="rounded-2xl border border-gray-200 bg-gray-50 p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-900">{priority}</span>
                          <span className="text-cyan-600 font-medium">{count} tasks</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {activeView === 'settings' && (
            <section className="rounded-3xl border border-gray-200 bg-white p-6">
              <h2 className="text-xl font-semibold">Workspace settings</h2>
              <p className="mt-2 text-sm text-slate-600">Configure automation, reminders, roles, and collaboration preferences.</p>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {['Role & permission', 'Reminder rules', 'Notification center', 'Subscription plan'].map((item) => (
                  <div key={item} className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-slate-700 font-medium">{item}</div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Create new task</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-900">✕</button>
            </div>
            <form onSubmit={addTask} className="mt-4 space-y-3">
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900" />
              <div className="grid gap-2">
                <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                  <option value="">General</option>
                  {projects.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <input value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} placeholder="Or add new project (optional)" className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900" />
              </div>
              <select value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                <option value="">Select team member</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.name}>{member.name}</option>
                ))}
              </select>
              <div className="grid gap-3 md:grid-cols-2">
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900">
                  <option>todo</option>
                  <option>progress</option>
                  <option>review</option>
                  <option>completed</option>
                </select>
              </div>
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-slate-900" />
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                  <input type="checkbox" checked={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.checked })} />
                  Recurring task
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-900 font-medium">
                  <input type="checkbox" checked={form.todoStatus} onChange={(e) => setForm({ ...form, todoStatus: e.target.checked })} />
                  Add to Todo List
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-2xl border border-gray-300 px-4 py-2 text-slate-900 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="rounded-2xl bg-cyan-500 px-4 py-2 font-medium text-white hover:bg-cyan-600">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
