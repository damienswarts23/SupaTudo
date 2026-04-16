import { useEffect, useState } from "react";
import "./App.css";
import supabase from "./supabase-client";

function App() {
  const [todoList, setTodoList] = useState([]);
  const [newTodo, setNewTodo] = useState("");

  useEffect(() => {
    fetchTodos();
  }, []);

  useEffect(() => {
    const cursor = document.getElementById("cursor");

    const handleMouseMove = (e) => {
      if (cursor) {
        cursor.style.left = e.clientX + "px";
        cursor.style.top = e.clientY + "px";
      }
    };

    document.addEventListener("mousemove", handleMouseMove);

    const canvas = document.getElementById("particles");
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) {
      return () => document.removeEventListener("mousemove", handleMouseMove);
    }

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: Math.random() - 0.5,
      vy: Math.random() - 0.5,
    }));

    let animationFrameId;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.fillStyle = "#00f7ff";
        ctx.fillRect(p.x, p.y, 2, 2);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const fetchTodos = async () => {
    const { data, error } = await supabase.from("TodoList").select("*");

    if (error) {
      console.log("Error fetching todos:", error);
    } else {
      setTodoList(data || []);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;

    const newTodoData = {
      name: newTodo,
      isCompleted: false,
    };

    const { data, error } = await supabase
      .from("TodoList")
      .insert([newTodoData])
      .select()
      .single();

    if (error) {
      console.log("Error adding todo:", error);
    } else {
      setTodoList((prev) => [...prev, data]);
      setNewTodo("");
    }
  };

  const completeTask = async (id, isCompleted) => {
    const { error } = await supabase
      .from("TodoList")
      .update({ isCompleted: !isCompleted })
      .eq("id", id);

    if (error) {
      console.log("Error updating task:", error);
    } else {
      setTodoList((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, isCompleted: !isCompleted } : todo
        )
      );
    }
  };

  const deleteTask = async (id) => {
    const { error } = await supabase.from("TodoList").delete().eq("id", id);

    if (error) {
      console.log("Error deleting task:", error);
    } else {
      setTodoList((prev) => prev.filter((todo) => todo.id !== id));
    }
  };

  return (
    <div className="app-shell">
      <div className="cursor-glow" id="cursor"></div>
      <canvas id="particles"></canvas>

      <main className="todo-wrapper">
        <div className="todo-card">
          <h1>⚡ My To-Do List</h1>
          <p className="subtitle">Stay focused. Get things done.</p>

          <div className="input-row">
            <input
              type="text"
              placeholder="Enter a new task..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTodo();
              }}
            />
            <button onClick={addTodo} className="add-btn">
              Add
            </button>
          </div>

          <ul className="todo-list">
            {todoList.length === 0 ? (
              <li className="empty-state">No tasks yet.</li>
            ) : (
              todoList.map((todo) => (
                <li
                  key={todo.id}
                  className={`todo-item ${todo.isCompleted ? "completed" : ""}`}
                >
                  <span>{todo.name}</span>

                  <div className="todo-actions">
                    <button
                      className="complete-btn"
                      onClick={() => completeTask(todo.id, todo.isCompleted)}
                    >
                      {todo.isCompleted ? "Undo" : "Complete"}
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(todo.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;