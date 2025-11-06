const express= require('express');
const mongoose=require('mongoose');
const cors = require('cors');
require('dotenv').config();

//create express app
const app = express();
app.use(cors());
app.use(express.json());

//Connect to mongodb
mongoose.connect(process.env.MONGO_URI,
    {
        useNewUrlParser:true,
        useUnifiedTopology:true,
    })
.then(() =>console.log('MongoDB connected'))
.catch(err => console.log('DB connection error:',err));

//Create a simple route
app.get('/',(req, res) => {
    res.send('Backend is running');
});

//Start server
const PORT=process.env.PORT||5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

//define todo schema
const todoSchema = new mongoose.Schema({
    title:{ type: String, required:true},
    completed: { type:Boolean, default:false}
});
const Todo = mongoose.model('Todo', todoSchema);

//get all todos
app.get('/todos', async (req, res) =>{
    const todos = await Todo.find();
    res.json(todos);
});

//Add new todo
app.post('/todos', async(req, res) =>{
    const newTodo = new Todo(req.body);
    const savedTodo = await newTodo.save();
    res.json(savedTodo);
});

//update todo
app.put('/todos/:id', async(req, res) =>{
    try{
        const updatedTodo = await Todo.findByIdAndUpdate(
            req.params.id,
            { completed :  req.body.completed},
            { new: true}

        );
        res.json(updatedTodo);
    }catch(err){
        res.status(500).json({message: err.message});
    }
});
  
//delete todo
app.delete('/todos/:id', async(req, res) =>{
    try{
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Todo deleted'});
    }catch(err){
        res.status(500).json({message: err.message});

    }
});