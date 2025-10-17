import { useEffect, useState } from 'react'
import { Auth } from './Auth'
import './index.css'
import TaskManager from './TaskManager'
import { supabase } from './supabase-client'

function App() {
  const [session, setSession] = useState(null)

  const fetchSession = async () => {

    const currentSession = await supabase.auth.getSession()
    console.log(currentSession);

    setSession(currentSession.data.session)
  }


  useEffect(() => {
    fetchSession()

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      });
    return () => {
      data.subscription.unsubscribe();
    }
  }, [])

  const logout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Error signing out:', error.message)
    } else {
      console.log('User signed out successfully!')
    } 

  }

  return (
    <>
      {session ? (
        <>
          <div className='bg-gray-900'>
            <button
              onClick={logout}
              className="bg-gray-950 hover:bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-md transition ml-auto block mr-4"
            >
              Log Out
            </button>
            <TaskManager session={session} />
          </div>
        </>
      ) : (
        <Auth />
      )}
    </>
  )
}

export default App
