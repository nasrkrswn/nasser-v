import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      if (password === 'admin') {
        localStorage.setItem('isAdmin', 'true');
        toast.success('Login successful!');
        navigate('/admin');
      } else {
        toast.error('كلمة المرور غير صحيحة (استخدم: admin)');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: 'var(--smoky-black-1)',
      backgroundImage: "url('/assets/images/hero-bg.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }}>
      <div style={{
        backgroundColor: 'var(--eerie-black-1)',
        padding: '40px',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '400px',
        border: '1px solid var(--gold-crayola)',
        boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <img src="/assets/images/logo.svg" alt="Grilli" width="160" style={{ margin: '0 auto' }} />
          <h2 className="headline-2" style={{ color: 'var(--white)', marginTop: '20px' }}>Admin Login</h2>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'none' }}>
            <label style={{ color: 'var(--gold-crayola)', display: 'block', marginBottom: '8px' }}>Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              style={{ width: '100%', padding: '12px', border: '1px solid var(--white-alpha-20)', backgroundColor: 'transparent', color: 'var(--white)' }}
            />
          </div>
          <div>
            <label style={{ color: 'var(--gold-crayola)', display: 'block', marginBottom: '8px' }}>كلمة المرور (اكتب: admin)</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
              style={{ width: '100%', padding: '12px', border: '1px solid var(--white-alpha-20)', backgroundColor: 'transparent', color: 'var(--white)' }}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '10px' }}
          >
            <span className="text text-1">{loading ? 'Logging in...' : 'Login'}</span>
            <span className="text text-2" aria-hidden="true">{loading ? 'Logging in...' : 'Login'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
