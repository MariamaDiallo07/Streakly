import { useState,useEffect } from "react";
import { api } from "../api"
// import { calculateStreak,calculateRate } from "../utile";
import "./TodayPage.css"




export default function TodayPage() {
       const [habits,setHabits]  = useState(
        [
        // {id: 1, name: "coding",color: "#4CAF50",streak: 13, rate: 5},
        // {id: 2, name: "sing",color: "#FF7043",streak: 18, rate: 6},
        // {id: 3,name: "dance", color: "#2DD4BF", streak: 7,rate: 8},
        // {id: 4,name: "running", color: "#1E88E5", streak: 9,rate: 19}
     
        
    ]
    )
async function fetchHabits() {
  const data = await api("/habits")
  setHabits(data)
}
    useEffect(() => {
      fetchHabits()
      fetchTodayCompletions()
    }, [])


    const [doneTodayIds, setDoneTodayIds]  = useState([])

async function fetchTodayCompletions() {
  const ids = await api("/completions/today")
  setDoneTodayIds(ids)
} 


async function handleToggleId(id) {
  const result = await api(`/habits/${id}/toggle`, { method: "POST" })
  setDoneTodayIds((prev) =>
    result.done ? [...prev, id] : prev.filter((x) => x !== id)
  )
  setHabits((prev) => prev.map((h) => (h.id === id ? result.habit : h)))
}
  return(
    <div className="today-page">
        <h2>Today</h2>
        <p className="progress-text">{doneTodayIds.length}/{habits.length}</p>
        {habits.map((habit) =>{ 
            const isDone = doneTodayIds.includes(habit.id)
        return( 
                 <div className="today-row" key={habit.id} onClick={()=>(handleToggleId(habit.id))}>
                    {/* <button onClick={() => (handleToggleId(habit.id))}>done</button> */}
                 
                    <div style={{backgroundColor: isDone ? habit.color: "transparent", width: "18px",height: "18px",borderRadius:"50px",border: `2px solid ${habit.color}`}}></div>
                       <span style={{flex:1, fontSize:'14px', textDecoration: isDone ? 'line-through' : 'none', color: isDone ? '#4A4A62' : '#E2E2EF'}}>
                                  {habit.name}
                        </span>
                        <span style={{fontSize:'12px', color: habit.color}}>
                                  {habit.streak}d
                          </span>
                    
                 </div>   
            )

})}
       
    </div>
  )
}
