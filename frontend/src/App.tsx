import {
  useEffect,
  useState,
  type SubmitEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import MainLayout from "./layouts/MainLayout";

// Temporary dashboard data
// const stats = [
//   {
//     label: "Tasks completed",
//     value: "6 / 10",
//     detail: "4 tasks remaining",
//   },
//   {
//     label: "Active projects",
//     value: "4",
//     detail: "Across your workspace",
//   },
//   {
//     label: "Upcoming deadlines",
//     value: "2",
//     detail: "Due this week",
//   },
// ];

interface Task {
  id: number;
  title: string;
  project: string;
  priority: string;
  completed: boolean;
}

function isValidTask(value: unknown): value is Task {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "title" in value &&
    typeof value.title === "string" &&
    "project" in value &&
    typeof value.project === "string" &&
    "priority" in value &&
    (value.priority === "High" ||
      value.priority === "Medium" ||
      value.priority === "Low") &&
    "completed" in value &&
    typeof value.completed === "boolean"
  );
}

const tasks = [
  {
    id: 1,
    title: "Finish Daymark application shell",
    project: "Daymark",
    priority: "High",
    completed: false,
  },
  {
    id: 2,
    title: "Review project milestones",
    project: "Portfolio",
    priority: "Medium",
    completed: false,
  },
  {
    id: 3,
    title: "Study React Router",
    project: "Learning",
    priority: "Low",
    completed: true,
  },
];

interface DashboardPageProps {
  dashboardTasks: Task[];
  setDashboardTasks: Dispatch<SetStateAction<Task[]>>;
}

type TasksPageProps = DashboardPageProps;

function DashboardPage({
  dashboardTasks,
  setDashboardTasks,
}: DashboardPageProps) {
  const completedCount = dashboardTasks.filter((task) => task.completed).length;
  const remainingCount = dashboardTasks.length - completedCount;

  const stats = [
    {
      label: "Tasks completed",
      value: `${completedCount} / ${dashboardTasks.length}`,
      detail: `${remainingCount} tasks remaining`,
    },
    {
      label: "Active projects",
      value: "4",
      detail: "Across your workspace",
    },
    {
      label: "Upcoming deadlines",
      value: "2",
      detail: "Due this week",
    },
  ];
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("Medium");
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedPriority, setEditedPriority] = useState("Medium");

  const toggleTask = (taskId: number) => {
    setDashboardTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (taskId: number) => {
    setDashboardTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );
  };

  const startEditing = (taskId: number) => {
    const taskToEdit = dashboardTasks.find((task) => task.id === taskId);

    if (!taskToEdit) return;

    setEditingTaskId(taskToEdit.id);
    setEditedTitle(taskToEdit.title);
    setEditedPriority(taskToEdit.priority);
  };

  const saveTask = () => {
    const trimmedTitle = editedTitle.trim();

    if (!trimmedTitle) return;

    setDashboardTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: trimmedTitle,
              priority: editedPriority,
            }
          : task,
      ),
    );

    setEditingTaskId(null);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
  };

  const addTask = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = newTaskTitle.trim();

    if (!trimmedTitle) return;

    const newTask: Task = {
      id: Date.now(),
      title: trimmedTitle,
      project: "Personal",
      priority: newTaskPriority,
      completed: false,
    };

    setDashboardTasks((currentTasks) => [...currentTasks, newTask]);

    setNewTaskTitle("");
    setNewTaskPriority("Medium");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Welcome section */}
      <section>
        <p className="text-sm font-medium text-indigo-600">YOUR WORKSPACE</p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Make today count.
        </h1>

        <p className="mt-2 text-slate-500">
          Organize your goals, projects and daily tasks.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>

            <p className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>

            <p className="mt-2 text-xs text-slate-400">{stat.detail}</p>
          </div>
        ))}
      </section>

      {/* Tasks and focus */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Task list */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Today's tasks
            </h2>

            <span className="text-sm text-indigo-600">
              {dashboardTasks.filter((task) => !task.completed).length}{" "}
              remaining
            </span>
          </div>

          <form
            onSubmit={addTask}
            className="mb-6 flex flex-col gap-3 sm:flex-row"
          >
            {/* Task title */}
            <input
              type="text"
              value={newTaskTitle}
              onChange={(event) => setNewTaskTitle(event.target.value)}
              placeholder="Add a new task..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            {/* Priority selection */}
            <select
              value={newTaskPriority}
              onChange={(event) => setNewTaskPriority(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* Add button */}
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              + Add Task
            </button>
          </form>

          <div className="space-y-4">
            {dashboardTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    aria-label={
                      task.completed
                        ? `Mark ${task.title} as incomplete`
                        : `Mark ${task.title} as complete`
                    }
                    aria-pressed={task.completed}
                    onClick={() => toggleTask(task.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      task.completed
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 hover:border-indigo-500"
                    }`}
                  >
                    {task.completed && <span className="text-xs">✓</span>}
                  </button>

                  <div className="min-w-0 flex-1">
                    {editingTaskId === task.id ? (
                      <div className="space-y-2">
                        {/* Editable task title */}
                        <input
                          type="text"
                          value={editedTitle}
                          onChange={(event) =>
                            setEditedTitle(event.target.value)
                          }
                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-indigo-500"
                        />

                        {/* Editable priority */}
                        <select
                          value={editedPriority}
                          onChange={(event) =>
                            setEditedPriority(event.target.value)
                          }
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </div>
                    ) : (
                      <>
                        <p
                          className={`truncate text-sm font-medium ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }`}
                        >
                          {task.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {task.project}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      task.priority === "High"
                        ? "bg-red-100 text-red-700"
                        : task.priority === "Medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-green-100 text-green-700"
                    }`}
                  >
                    {task.priority}
                  </span>

                  {editingTaskId === task.id ? (
                    <>
                      <button
                        type="button"
                        onClick={saveTask}
                        className="text-xs text-green-600 hover:text-green-700"
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditing(task.id)}
                      className="text-xs text-indigo-500 transition hover:text-indigo-700"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="text-xs text-red-400 transition hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Focus card */}
        <div className="rounded-xl bg-indigo-600 p-6 text-white shadow-sm">
          <p className="text-sm font-medium text-indigo-200">DAILY FOCUS</p>

          <h2 className="mt-4 text-xl font-bold">One step at a time.</h2>

          <p className="mt-3 text-sm leading-6 text-indigo-100">
            Consistent progress beats trying to do everything at once. Focus on
            completing your most important task today.
          </p>

          <div className="mt-8 rounded-lg bg-white/10 p-4">
            <p className="text-sm font-medium">Your next milestone</p>

            <p className="mt-2 text-sm text-indigo-100">
              Complete the Daymark frontend shell.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// Temporary pages until we implement their real functionality
interface PlaceholderPageProps {
  title: string;
}

function TasksPage({ dashboardTasks, setDashboardTasks }: TasksPageProps) {
  const [taskFilter, setTaskFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTask = (taskId: number) => {
    setDashboardTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (taskId: number) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!shouldDelete) return;

    setDashboardTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredTasks = dashboardTasks.filter((task) => {
    // Check whether the task matches the status filter
    const matchesFilter =
      taskFilter === "All" ||
      (taskFilter === "Active" && !task.completed) ||
      (taskFilter === "Completed" && task.completed);

    // Check whether the task title or project matches the search
    const matchesSearch =
      task.title.toLowerCase().includes(normalizedSearch) ||
      task.project.toLowerCase().includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  const totalTasks = dashboardTasks.length;

  const completedTasks = dashboardTasks.filter((task) => task.completed).length;

  const activeTasks = totalTasks - completedTasks;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <div className="mb-4 pt-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search tasks or projects..."
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-slate-400"
          />
        </div>
        <div className="flex gap-2">
          {["All", "Active", "Completed"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setTaskFilter(filter)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                taskFilter === filter
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Manage and keep track of your tasks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Total tasks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalTasks}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Active tasks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {activeTasks}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Completed tasks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {completedTasks}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          All Tasks ({dashboardTasks.length})
        </h2>

        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Mark ${task.title} as incomplete`
                      : `Mark ${task.title} as complete`
                  }
                  aria-pressed={task.completed}
                  className={`mr-3 h-5 w-5 rounded border ${
                    task.completed
                      ? "border-green-500 bg-green-500 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {task.completed ? "✓" : ""}
                </button>
                <div className="min-w-0">
                  <p className="font-medium text-slate-800">{task.title}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {task.project} · {task.priority}
                  </p>{" "}
                </div>{" "}
              </div>
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                className="text-sm font-medium text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-slate-500">
            {taskFilter === "All"
              ? "No tasks yet. Add your first task!"
              : taskFilter === "Active"
                ? "No active tasks. You're all caught up!"
                : "No completed tasks yet."}
          </p>
        )}
      </div>
    </div>
  );
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>

      <p className="mt-3 text-slate-500">This section is under development.</p>
    </div>
  );
}

function App() {
  const [dashboardTasks, setDashboardTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem("daymark-tasks");

    if (!savedTasks) {
      return tasks;
    }

    try {
      const parsedTasks: unknown = JSON.parse(savedTasks);

      if (Array.isArray(parsedTasks) && parsedTasks.every(isValidTask)) {
        return parsedTasks as Task[];
      }
    } catch (error) {
      console.error("Failed to load saved tasks:", error);
    }

    return tasks;
  });

  useEffect(() => {
    localStorage.setItem("daymark-tasks", JSON.stringify(dashboardTasks));
  }, [dashboardTasks]);

  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                dashboardTasks={dashboardTasks}
                setDashboardTasks={setDashboardTasks}
              />
            }
          />

          <Route path="/goals" element={<PlaceholderPage title="Goals" />} />

          <Route
            path="/projects"
            element={<PlaceholderPage title="Projects" />}
          />

          <Route
            path="/tasks"
            element={
              <TasksPage
                dashboardTasks={dashboardTasks}
                setDashboardTasks={setDashboardTasks}
              />
            }
          />
          <Route
            path="/calendar"
            element={<PlaceholderPage title="Calendar" />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
