import { useState } from 'react';
import './App.css';
import supabase from './supabase-client';
//import supabase from './supabase-client';

function App() {

  //Creating a state to hold data for this todo list
  //ctodoList
 const [todoList, setTodoList] = useState([]);
  //to ceep track of the user input/ when typing in the input populate the newTodo var
  const [newTodo, setNewTodo] = useState("");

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

    <ul></ul>
  </div>

  );
}

export default App;
