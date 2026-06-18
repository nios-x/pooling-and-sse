import { useState } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState("")
  
  const shortPoll = async ()=>{
    const response  = await fetch("http://localhost:3000/short-polling")
    const data = await response.json()
    setData(JSON.stringify(data))
  }
  const longPoll = async ()=>{
    const response  = await fetch("http://localhost:3000/long-polling")
    const data = await response.json()
    setData(JSON.stringify(data))
  }
  const sse = async ()=>{
    const eventSource = new EventSource("http://localhost:3000/sse")
    eventSource.onmessage = (event)=>{
      setData(event.data)
    }
  } 


  return (
    <>
      Data: {data}

      <button onClick={()=> shortPoll()}>Short Poll</button>
      <button onClick={()=> longPoll()}>Long Poll</button>
      <button onClick={()=> sse()}>SSE</button>
    </>
  )
}

export default App
