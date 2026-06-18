# Real-Time Communication in Node.js

This project demonstrates three common techniques used for real-time communication between a client and server:

* Short Polling
* Long Polling
* Server-Sent Events (SSE)

## What is Polling?

Polling is a technique where the client repeatedly checks the server for updates.

---

## 1. Short Polling

### How it works

The client sends a request at fixed intervals (e.g., every 5 seconds).

```text
Client ---- Request ----> Server
Client <--- Response ---- Server

(wait 5 sec)

Client ---- Request ----> Server
Client <--- Response ---- Server
```

### Characteristics

* Easy to implement
* Wastes bandwidth when no data changes
* Updates are delayed until the next poll

### Endpoint

```http
GET /short-polling
```

### Response

```json
{
  "type": "short-polling",
  "todos": [...]
}
```

---

## 2. Long Polling

### How it works

Instead of responding immediately, the server keeps the request open until:

* New data becomes available, or
* A timeout occurs

```text
Client ---- Request ----> Server
              waiting...
              waiting...
              waiting...

Server <--- Response ---- Client
```

After receiving the response, the client immediately sends another request.

```text
Request #1
    ↓
Response
    ↓
Request #2
    ↓
Response
```

### Why store response objects?

When a client sends a long-poll request, the server stores its response object.

```js
waitingClients.push(res);
```

This allows the server to respond later when new data becomes available.

```js
waitingClients.forEach(client => {
    client.json(newTodo);
});
```

Without storing the response object, the server would have no way to notify waiting clients.

### Endpoint

```http
GET /long-polling
```

---

## 3. Server-Sent Events (SSE)

### How it works

The client creates a single long-lived connection.

```text
Client ---- Request ----> Server
```

The server keeps the connection open and continuously streams updates.

```text
Server ---- Event 1 ----> Client
Server ---- Event 2 ----> Client
Server ---- Event 3 ----> Client
Server ---- Event 4 ----> Client
```

### SSE Headers

```js
res.setHeader('Content-Type', 'text/event-stream');
res.setHeader('Cache-Control', 'no-cache');
res.setHeader('Connection', 'keep-alive');
```

### Sending Events

```js
res.write(`data: ${JSON.stringify(data)}\n\n`);
```

### Client Example

```js
const eventSource = new EventSource('/sse');

eventSource.onmessage = (event) => {
    console.log(JSON.parse(event.data));
};
```

### Characteristics

* Real-time updates
* One persistent connection
* Lower overhead than long polling
* Server → Client only

---

## Comparison

| Feature                        | Short Polling | Long Polling | SSE          |
| ------------------------------ | ------------- | ------------ | ------------ |
| Real-Time                      | ❌             | ✅            | ✅            |
| Multiple Responses Per Request | ❌             | ❌            | ✅            |
| Connection Stays Open          | ❌             | Temporarily  | ✅            |
| Bandwidth Efficient            | ❌             | Better       | ✅            |
| Server → Client Updates        | Limited       | Yes          | Yes          |
| Client → Server Updates        | Request Only  | Request Only | Request Only |

---

## Project Structure

```text
.
├── server.js
├── client/
│   └── React App
└── README.md
```

---

## Running the Server

Install dependencies:

```bash
npm install express cors
```

Start the server:

```bash
node server.js
```

Server will run at:

```text
http://localhost:3000
```

---

## Running the React Client

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm run dev
```

---

## Key Takeaways

### Short Polling

Client repeatedly asks:

> "Any updates?"

### Long Polling

Client asks once:

> "Tell me when something changes."

Server responds when data becomes available.

### SSE

Client subscribes:

> "Keep sending updates whenever something changes."

The connection remains open and events are streamed continuously.

---

Built for learning real-time communication patterns in Node.js and React.
