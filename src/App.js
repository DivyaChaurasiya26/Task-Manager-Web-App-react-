
import "react-calendar/dist/Calendar.css";
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [date, setDate] = useState(new Date());
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("Low");
  const [dueDate, setDueDate] = useState("");
  const [type, setType] = useState("daily");
  const [search, setSearch] = useState("");
  const [openTaskId, setOpenTaskId] = useState(null);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask() {
    if (!text) return;

    const newTask = {
      id: Date.now(),
      title: text,
      priority,
      dueDate,
      type,
      subtasks: [],
    };

    setTasks([...tasks, newTask]);
    setText("");
  }

  function deleteTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  function toggleSubtask(taskId, subId) {
    setTasks(
      tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subId ? { ...s, done: !s.done } : s
              ),
            }
          : t
      )
    );
  }

  function calculateProgress(task) {
    if (!task.subtasks.length) return 0;
    const done = task.subtasks.filter((s) => s.done).length;
    return Math.round((done / task.subtasks.length) * 100);
  }

  const renderSection = (type, title) => {
    const filtered = tasks.filter(
      (t) =>
        t.type === type &&
        t.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <>
        <h2>{title}</h2>
        <div className="task-container">
          {filtered.map((task) => (
           <div key={task.id}>
  
  <div
    className={`card ${task.priority.toLowerCase()}`}
    onClick={() =>
      setOpenTaskId(openTaskId === task.id ? null : task.id)
    }
  >
    {/* 🔴 DELETE BUTTON */}
    <button
      className="delete-btn"
      onClick={(e) => {
        e.stopPropagation(); // 🔥 VERY IMPORTANT
        deleteTask(task.id);
      }}
    >
      ❌
    </button>
    <h3>{task.title}</h3>

    <div className="progress">
      <div style={{ width: `${calculateProgress(task)}%` }}></div>
    </div>
  </div>

  {/* 🔥 EXPAND BELOW CARD */}
  {openTaskId === task.id && (
    <div className="expand-box">
      
      <input
        placeholder="Add subtask"
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target.value) {
            const newSub = {
              id: Date.now(),
              text: e.target.value,
              done: false,
            };

            setTasks(tasks.map(t =>
              t.id === task.id
                ? { ...t, subtasks: [...t.subtasks, newSub] }
                : t
            ));

            e.target.value = "";
          }
        }}
      />

      {task.subtasks.map(sub => (
        <div key={sub.id}>
          <input
            type="checkbox"
            checked={sub.done}
            onChange={() => toggleSubtask(task.id, sub.id)}
          />
          {sub.text}
        </div>
      ))}
    </div>
  )}
</div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="app">
      <h1>Smart To-Do</h1>

      <div className="add-task-card">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter task"
        />

        <select onChange={(e) => setPriority(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <input type="date" onChange={(e) => setDueDate(e.target.value)} />

        <select onChange={(e) => setType(e.target.value)}>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>

        <button onClick={addTask}>Add Task</button>
      </div>

      <input
        type="text"
        placeholder="Search your task..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

    

      {renderSection("daily", "Daily Tasks")}
      {renderSection("weekly", "Weekly Tasks")}
      {renderSection("monthly", "Monthly Tasks")}
      {renderSection("yearly", "Yearly Tasks")}
    </div>
  );
}

export default App;