"use client";

import { useState, useEffect, useRef, useCallback } from "react";


// TYPES
export type Status = "todo" | "inprogress" | "validation" | "done";

export interface Task {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: Status;
  assignee: string;
}

// CONSTANTS
const COLUMNS: { id: Status; label: string; color: string; bg: string }[] = [
  { id: "todo",       label: "Todo",        color: "#94a3b8", bg: "#f8fafc" },
  { id: "inprogress", label: "In Progress",  color: "#f59e0b", bg: "#fffbeb" },
  { id: "validation", label: "Validation",   color: "#8b5cf6", bg: "#f5f3ff" },
  { id: "done",       label: "Done",         color: "#10b981", bg: "#ecfdf5" },
];

const ASSIGNEES = ["Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona"];

const DEFAULT_FORM: Omit<Task, "id"> = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  status: "todo",
  assignee: "",
};

// HOOK: useTaskBoard
function useTaskBoard() {
  // const [tasks, setTasks] = useState<Task[]>(() => {
const [tasks, setTasks] = useState<Task[]>([]);

useEffect(() => {
  const saved = localStorage.getItem("tasks");
  if (saved) {
    setTasks(JSON.parse(saved));
  }
}, []);

  const addTask = useCallback((data: Omit<Task, "id">) => {
    const task: Task = { ...data, id: crypto.randomUUID() };
    setTasks((prev) => [...prev, task]);
  }, []);

  const updateTask = useCallback((id: string, data: Omit<Task, "id">) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...data, id } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const moveTask = useCallback((id: string, status: Status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }, []);

  const getByStatus = useCallback(
    (status: Status) => tasks.filter((t) => t.status === status),
    [tasks]
  );

  return { tasks, addTask, updateTask, deleteTask, moveTask, getByStatus };

}



// COMPONENT: TaskCard
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
}

function TaskCard({ task, onEdit, onDelete, onDragStart }: TaskCardProps) {
  const col = COLUMNS.find((c) => c.id === task.status)!;

  return (
    <div
      draggable
      onDragStart={() => onDragStart(task.id)}
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderLeft: `4px solid ${col.color}`,
        borderRadius: "10px",
        padding: "14px 16px",
        marginBottom: "10px",
        cursor: "grab",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.2s",
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 4px 12px rgba(0,0,0,0.12)")
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 1px 4px rgba(0,0,0,0.06)")
      }
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <p style={{ fontWeight: 700, fontSize: "14px", color: "#1e293b", margin: 0 }}>
          {task.name}
        </p>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={() => onEdit(task)}
            style={{ backgroundColor: "#6366f1",
              color: "white",
              padding: "3px 6px",
              fontSize: "12px",
              borderRadius: "10px",
              cursor: "pointer" }}
            title="Edit"
          >Edit</button>
          <button
            onClick={() => onDelete(task.id)}
            style={{ backgroundColor: "#ef4444",
              color: "white",
              padding: "3px 6px",
              fontSize: "12px",
              borderRadius: "10px",
              cursor: "pointer"}}
            title="Delete"
          >Delete</button>
        </div>
      </div>

      {task.description && (
        <p style={{ fontSize: "12px", color: "#64748b", marginTop: "6px", marginBottom: "8px" }}>
          {task.description}
        </p>
      )}
      <p style={{ fontSize: "12px", color: "#64748b", marginTop: "6px", marginBottom: "8px" }}>
          Task Assigned: {task.assignee || "Unassigned"}
        </p>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
        <span style={{
          background: "#f1f5f9",
          borderRadius: "20px",
          padding: "2px 10px",
          fontSize: "11px",
          color: "#475569",
          fontWeight: 600,
        }}>
          Status: {task.status} 
        </span>
        {task.endDate && (
          <span style={{ fontSize: "11px", color: "#94a3b8", display:"flex", gap:"4px", alignItems:"center", flexDirection:"column" }}>
            <span>Start: {task.startDate}</span>
           <span>End: {task.endDate}</span>
          </span>
        )}
      </div>
    </div>
  );
}

// COMPONENT: Column
interface ColumnProps {
  column: typeof COLUMNS[0];
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
  onDrop: (status: Status) => void;
}

function Column({ column, tasks, onEdit, onDelete, onDragStart, onDrop }: ColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={() => { setIsDragOver(false); onDrop(column.id); }}
      style={{
        flex: "1",
        width: "350px",
        background: isDragOver ? column.bg : "#f8fafc",
        border: isDragOver ? `2px dashed ${column.color}` : "2px dashed transparent",
        borderRadius: "14px",
        padding: "16px",
        transition: "all 0.2s",
      }}
    >
      {/* Column Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
      }}>
        <span style={{
          width: "10px",
          height: "10px",
          borderRadius: "50%",
          background: column.color,
          display: "inline-block",
        }} />
        <span style={{ fontWeight: 700, fontSize: "13px", color: "#334155", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {column.label}
        </span>
        <span style={{
          marginLeft: "auto",
          background: column.color,
          color: "#fff",
          borderRadius: "20px",
          padding: "1px 8px",
          fontSize: "11px",
          fontWeight: 700,
        }}>
          {tasks.length}
        </span>
      </div>

      {/* Task Cards */}
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onDragStart={onDragStart}
        />
      ))}

      {tasks.length === 0 && (
        <div style={{
          textAlign: "center",
          padding: "24px 0",
          color: "#cbd5e1",
          fontSize: "13px",
        }}>
          Drop tasks here
        </div>
      )}
    </div>
  );
}

// COMPONENT: TaskModal (Add / Edit)
interface TaskModalProps {
  initial?: Task | null;
  onSubmit: (data: Omit<Task, "id">) => void;
  onClose: () => void;
}

function TaskModal({ initial, onSubmit, onClose }: TaskModalProps) {
  const [form, setForm] = useState<Omit<Task, "id">>(
    initial ? { ...initial } : { ...DEFAULT_FORM }
  );
  const [errors, setErrors] = useState<Partial<Record<keyof Omit<Task, "id">, string>>>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.assignee) newErrors.assignee = "Assignee is required";
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      newErrors.endDate = "End date must be after start date";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  const field = (label: string, key: keyof Omit<Task, "id">, type = "text", options?: string[]) => (
    <div style={{ marginBottom: "14px" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
        {label}
      </label>
      {options ? (
        <select
          value={form[key] as string}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          style={inputStyle(!!errors[key])}
        >
          <option value="">Select...</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea
          value={form[key] as string}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          rows={3}
          style={{ ...inputStyle(false), resize: "vertical" }}
        />
      ) : (
        <input
          type={type}
          value={form[key] as string}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          style={inputStyle(!!errors[key])}
        />
      )}
      {errors[key] && <p style={{ color: "#ef4444", fontSize: "11px", marginTop: "3px" }}>{errors[key]}</p>}
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-[rgba(15,23,42,0.5)] flex items-center justify-center z-[1000] backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white m-5 rounded-2xl p-7 w-full max-w-[460px] shadow-[0_20px_60px_rgba(0,0,0,0.2)] max-h-[90vh] overflow-y-auto">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "#1e293b" }}>
            {initial ? "Edit Task" : "Add New Task"}
          </h2>
          <button onClick={onClose} className="bg-transparent border-0 text-xl cursor-pointer text-slate-400">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {field("Task Name *", "name")}
          {field("Description", "description", "textarea")}
          {field("Start Date", "startDate", "date")}
          {field("End Date", "endDate", "date")}
          {field("Status", "status", "text", ["todo", "inprogress", "validation", "done"])}
          {field("Assignee *", "assignee", "text", ASSIGNEES)}

          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: "10px", border: "1px solid #e2e8f0",
              borderRadius: "8px", background: "#fff", cursor: "pointer",
              fontWeight: 600, color: "#64748b",
            }}>
              Cancel
            </button>
            <button type="submit" style={{
              flex: 1, padding: "10px", border: "none",
              borderRadius: "8px", background: "#6366f1", cursor: "pointer",
              fontWeight: 700, color: "#fff", fontSize: "14px",
            }}>
              {initial ? "Save Changes" : "Add Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    width: "100%",
    padding: "9px 12px",
    border: `1px solid ${hasError ? "#ef4444" : "#e2e8f0"}`,
    borderRadius: "8px",
    fontSize: "13px",
    color: "#1e293b",
    outline: "none",
    boxSizing: "border-box",
    background: "#f8fafc",
  };
}

// MAIN PAGE COMPONENT
export default function TaskBoardPage() {
  const { addTask, updateTask, deleteTask, moveTask, getByStatus } = useTaskBoard();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const draggingId = useRef<string | null>(null);

  const handleSubmit = (data: Omit<Task, "id">) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
    setShowModal(false);
    setEditingTask(null);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 ">
      {/* Header */}
      <header className="bg-slate-800 py-[18px] px-8 flex justify-between items-center shadow-md">
        <div>
          <h1 className="m-0 text-white text-[20px] font-extrabold tracking-[-0.02em]">
            Task Management Board
          </h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-500 text-white rounded-lg px-5 py-[10px] font-bold text-[13px] cursor-pointer flex items-center gap-[6px] shadow-[0_2px_8px_rgba(99,102,241,0.4)]"
        >
          + Add Task
        </button>
      </header>

      {/* Board */}
      <main className="py-6 px-8 flex gap-4 overflow-x-auto min-h-[calc(100vh-80px)] items-start">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            column={col}
            tasks={getByStatus(col.id)}
            onEdit={handleEdit}
            onDelete={deleteTask}
            onDragStart={(id) => { draggingId.current = id; }}
            onDrop={(status) => {
              if (draggingId.current) {
                moveTask(draggingId.current, status);
                draggingId.current = null;
              }
            }}
          />
        ))}
      </main>

      {/* Modal */}
      {showModal && (
        <TaskModal
          initial={editingTask}
          onSubmit={handleSubmit}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}