import { useState, useEffect, useRef, CSSProperties } from 'react'



// chat message shape
interface ChatMessage {
  sender: 'worker' | 'user'
  text: string
}


interface User {
  id: string
  name: string
  email: string
  pronouns: string
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  // —— Chat state & helpers ——
  const [messagesByUser, setMessagesByUser] = useState<Record<string, ChatMessage[]>>({})
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  
 // —— Per‐user lookup ——  
 const currentId = selectedUser?.id ?? ''  
 const messages  = messagesByUser[currentId] || []  

  // auto‐scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // append a “worker” message
 const sendMessage = () => {
   if (!newMessage.trim() || !currentId) return
   setMessagesByUser(prev => {
     const userMsgs = prev[currentId] || []
     return {
       ...prev,
       [currentId]: [
         ...userMsgs,
         { sender: 'worker', text: newMessage.trim() }
       ]
     }
   })
   setNewMessage('')
 }

  const users: User[] = [
    { id: 'u1', name: 'Alice Tester', email: 'alice.tester@example.com', pronouns: 'she/her' },
    { id: 'u2', name: 'Bob Debug',   email: 'bob.debug@example.com',     pronouns: 'he/him'  },
    { id: 'u3', name: 'Carol QA',    email: 'carol.qa@example.com',      pronouns: 'they/them' },
    // …add more dummy users
  ]

  // Styles
  const container: CSSProperties = { padding: '2rem', maxWidth: 600, margin: '0 auto', fontFamily: 'sans-serif' }
  const input: CSSProperties = { width: '100%', padding: '.5rem', margin: '.5rem 0', borderRadius: 4, border: '1px solid #ccc' }
  const button: CSSProperties = { padding: '.6rem 1.2rem', border: 'none', borderRadius: 4, background: '#007bff', color: '#fff', cursor: 'pointer' }
  const logoutBtn: CSSProperties = { ...button, background: '#dc3545',marginLeft: '1.5rem' }
  const card: CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '1rem', border: '1px solid #e0e0e0', borderRadius: 8,
    marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
  }
  const avatar: CSSProperties = {
    width: 40, height: 40, borderRadius: '50%', background: '#bbb',
    color: '#fff', fontWeight: 600, fontSize: '1rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginRight: '1rem'
  }
  const chatBtn: CSSProperties = { ...button, padding: '.4rem .8rem', fontSize: '.85rem' }

    // —— Chat styles ——
  const chatContainer: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '300px',      // adjust if you want it taller/shorter
    width: '100%',
  }

  const messagesBox: CSSProperties = {
    flex: 1,
    overflowY: 'auto',
    padding: '1rem',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fafafa'
  }

  const inputRow: CSSProperties = {
    display: 'flex',
    marginTop: '0.5rem'
  }

  const inputStyle: CSSProperties = {
    flex: 1,
    padding: '0.5rem',
    borderRadius: 4,
    border: '1px solid #ccc',
    marginRight: '0.5rem'
  }

  const sendBtn: CSSProperties = {
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: 4,
    background: '#007bff',
    color: '#fff',
    cursor: 'pointer'
  }

  const msgStyle = (isWorker: boolean): CSSProperties => ({
    alignSelf: isWorker ? 'flex-end' : 'flex-start',
    background: isWorker ? '#dcf8c6' : '#fff',
    color: '#333',
    padding: '0.5rem 0.75rem',
    borderRadius: 12,
    marginBottom: '0.5rem',
    maxWidth: '80%'
  })


  if (!isLoggedIn) {
    // --- LOGIN SCREEN ---
    let email = ''
    let password = ''
    return (
      <div style={{ ...container, textAlign: 'center', marginTop: '5rem' }}>
        <h2>Admin Login</h2>
        <input
          type="email"
          placeholder="you@company.com"
          style={input}
          onChange={e => email = e.target.value}
        />
        <input
          type="password"
          placeholder="password"
          style={input}
          onChange={e => password = e.target.value}
        />
        <button
          style={button}
          onClick={() => setIsLoggedIn(true)}
        >
          Sign In
        </button>
      </div>
    )
  }

  // --- DASHBOARD ---
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div style={container}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>User Directory</h1>
        <button style={logoutBtn} onClick={() => setIsLoggedIn(false)}>
          Sign Out
        </button>
      </header>

      <input
        type="text"
        placeholder="Search by name or email…"
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        style={input}
      />

      {filtered.map(u => (
        <div key={u.id} style={card}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={avatar}>
              {u.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{u.name}</div>
              <div style={{ fontSize: '.9rem', color: '#555' }}>{u.email}</div>
              <div style={{ fontSize: '.85rem', color: '#777' }}>{u.pronouns}</div>
            </div>
          </div>
          <button style={chatBtn} onClick={() => setSelectedUser(u)}>
            Chat
          </button>
        </div>
      ))}
      {filtered.length === 0 && <p>No users found.</p>}

      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ background: '#fff', padding: '2rem', borderRadius: 8, width: '90%', maxWidth: 400 }}
          >
            <h2>Chat with {selectedUser.name}</h2>
            {/* Replace below with real chat component */}
                  {/* —— Chat UI —— */}
      <div style={chatContainer}>
        <div style={messagesBox}>
          {messages.map((m, i) => (
            <div key={i} style={msgStyle(m.sender === 'worker')}>
              {m.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div style={inputRow}>
          <input
            style={inputStyle}
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message…"
          />
          <button style={sendBtn} onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
      {/* —— End Chat UI —— */}

            <button
              style={{ ...button, marginTop: '1rem' }}
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
