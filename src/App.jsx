import { useEffect, useState } from 'react';
import './App.css';
import supabase from './supabase-client';
//import supabase from './supabase-client';

function App() {

  //Creating a state to hold data for this todo list
  //ctodoList
 const [todoList, setTodoList] = useState([]);
  //to ceep track of the user input/ when typing in the input populate the newTodo var
  const [newTodo, setNewTodo] = useState("");

   useEffect(() => {
    fetchTodos();
  }, []);

  //function to fetch all the todo items
    const fetchTodos = async () => {
      const {data, error} = await supabase.from("TodoList").select("*");
      if(error){
        console.log("Error fetching the todos: ",error);
      }else{
        setTodoList(data);
      }
    };

  //a function that allows us to work with supabase
  //This function is called when we click this button
  const addTodo = async ()=>{
    const newTodoData = {
      name: newTodo,
      isCompleted: false,
    };
    //call the supabase instance client in here
    const {data, error} = await supabase.from("TodoList").insert([newTodoData]).single();

    if(error){
      console.log("Error adding to todo: ",error);
    }else{
      setTodoList((prev) => [...prev, data]);
      setNewTodo("");
    }
  };

  const completeTask = async (id, isCompleted) =>{

    const{data, error} = await supabase.from("TodoList").update({isCompleted: !isCompleted}).eq("id", id);
    if(error){
      console.log("Error updating task ",error);
    }else{
      const updatedTodoList = todoList.map((todo) => todo.id == id ? {...todo, isCompleted: !isCompleted}: todo
    );
    setTodoList(updatedTodoList);
    }
  }

  const deleteTask = async(id) => {

    const{data, error} = await supabase.from("TodoList").delete().eq("id", id);
    if(error){
      console.log("Error deleting task ",error);
    }else{
    setTodoList((prev) => prev.filter((todo) => todo.id !== id));
    }
  }

  return(
    <div>
    {" "}
    <h1>Todo list</h1>
    <div>
      
      <input 
  type="text" 
  placeholder='new Todo...' 
  value={newTodo} 
  onChange={(e) => setNewTodo(e.target.value)} 
/>

      <button onClick={addTodo}>Add Todo Item</button>
    </div>

    <ul>
      {todoList.map((todo) =>(
        <li>
          <p>{todo.name}</p>
          <button onClick={() => completeTask(todo.id, todo.isCompleted)}>{todo.isCompleted ? "Undo" : "Complete Task"}</button>
          <button onClick={() => deleteTask(todo.id)}>Delete task</button>
        </li>
      ))}
    </ul>
  </div>

  );
}

export default App;
