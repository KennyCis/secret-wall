import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from './supabaseClient';

function App() {
  const [session, setSession] = useState(null);
  const [secretMessages, setSecretMessages] = useState([]);
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const onLogin = async (formData) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password,
    });
    
    if (error) {
      alert("Login Error: " + error.message);
    }
  };

  const getMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('*');
    
    if (error) {
      console.error('Error fetching data:', error.message);
    } else {
      setSecretMessages(data);
    }
  };

  if (!session) {
    return (
      <div style={{ padding: '40px', fontFamily: 'Arial' }}>
        <h2>Secure Login (JWT)</h2>
        <form onSubmit={handleSubmit(onLogin)}>
          <div style={{ marginBottom: '10px' }}>
            <input {...register("email")} placeholder="Email address" type="email" required />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <input {...register("password")} placeholder="Password" type="password" required />
          </div>
          <button type="submit">Sign In</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial' }}>
      <h1>Welcome, {session.user.email}</h1>
      <p>Your session is secured with a JSON Web Token.</p>
      
      <button onClick={() => supabase.auth.signOut()} style={{ backgroundColor: '#ff4d4d', color: 'white' }}>
        Log Out
      </button>
      
      <hr style={{ margin: '20px 0' }} />
      
      <button onClick={getMessages}>View Secret Messages</button>
      
      <div style={{ marginTop: '20px' }}>
        {secretMessages.length === 0 ? (
          <p>No messages found. Click the button above to load them.</p>
        ) : (
          <ul>
            {secretMessages.map((msg) => (
              <li key={msg.id}>
                <strong>[{new Date(msg.created_at).toLocaleDateString()}]:</strong> {msg.content}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
