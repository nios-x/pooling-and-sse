const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());

let todos = [
    { id: 1, text: 'Learn Node.js' },
    { id: 2, text: 'Learn Express.js' },
    { id: 3, text: 'Learn React.js' }
];

// ----------------------------------
// SHORT POLLING
// ----------------------------------
// Client requests every few seconds
app.get('/short-polling', (req, res) => {
    res.json({
        type: 'short-polling',
        todos
    });
});

// ----------------------------------
// LONG POLLING
//In long polling, you're essentially storing the response objects of requests that are waiting for something to happen.
// ----------------------------------

let waitingClients = [];
app.get('/long-polling', (req, res) => {
    waitingClients.push(res);

    const timeout = setTimeout(() => {
        waitingClients = waitingClients.filter(
            client => client !== res
        );

        res.json({
            message: "No updates"
        });
    }, 30000);

    req.on('close', () => {
        clearTimeout(timeout);

        waitingClients = waitingClients.filter(
            client => client !== res
        );
    });
});
// ----------------------------------
// SSE (Server Sent Events)
// ----------------------------------

app.get('/sse', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    res.flushHeaders();

    // Send initial data
    res.write(
        `data: ${JSON.stringify({
            message: 'Connected to SSE',
            todos
        })}\n\n`
    );

    const interval = setInterval(() => {
        res.write(
            `data: ${JSON.stringify({
                timestamp: new Date().toISOString(),
                todos
            })}\n\n`
        );
    }, 2000);

    req.on('close', () => {
        clearInterval(interval);
        res.end();
    });
});

// ----------------------------------
// ADD TODO
// ----------------------------------

app.post('/todos', (req, res) => {
    const { text } = req.body;

    const todo = {
        id: todos.length + 1,
        text
    };

    todos.push(todo);

    // Notify all long-polling clients
    waitingClients.forEach(client => {
        client.json({
            type: 'long-polling',
            newTodo: todo
        });
    });

    waitingClients = [];

    res.status(201).json({
        message: 'Todo added',
        todo
    });
});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});