import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut, Plus, Image as ImageIcon, DollarSign, List } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' or 'sales'
  const [menuItems, setMenuItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New Item State
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category: '' });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    if (activeTab === 'menu') {
      const { data, error } = await supabase.from('menu_items').select('*').order('created_at', { ascending: false });
      if (!error) setMenuItems(data || []);
    } else {
      const { data, error } = await supabase.from('sales').select('*').order('created_at', { ascending: false });
      if (!error) setSales(data || []);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('menu_images')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('menu_images').getPublicUrl(filePath);
        imageUrl = data.publicUrl;
      }

      const { error } = await supabase.from('menu_items').insert([
        {
          name: newItem.name,
          description: newItem.description,
          price: parseFloat(newItem.price),
          category: newItem.category,
          image_url: imageUrl
        }
      ]);

      if (error) throw error;

      toast.success('Item added successfully!');
      setNewItem({ name: '', description: '', price: '', category: '' });
      setImageFile(null);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
      toast.success('Item deleted');
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--smoky-black-1)', color: 'var(--white)' }}>
      {/* Admin Navbar */}
      <nav style={{ backgroundColor: 'var(--eerie-black-1)', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--gold-crayola)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img src="/assets/images/logo.svg" alt="Grilli" width="120" />
          <h2 style={{ color: 'var(--gold-crayola)', margin: 0, fontSize: '24px' }}>Admin Panel</h2>
        </div>
        <button onClick={handleLogout} className="btn" style={{ padding: '10px 20px', backgroundColor: 'transparent', border: '1px solid var(--gold-crayola)', color: 'var(--gold-crayola)' }}>
          <LogOut size={18} style={{ marginRight: '8px', display: 'inline' }} />
          Logout
        </button>
      </nav>

      <div style={{ display: 'flex', maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', gap: '30px' }}>
        {/* Sidebar Tabs */}
        <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            onClick={() => setActiveTab('menu')}
            style={{ 
              padding: '15px', textAlign: 'left', backgroundColor: activeTab === 'menu' ? 'var(--gold-crayola)' : 'var(--eerie-black-1)',
              color: activeTab === 'menu' ? 'var(--smoky-black-1)' : 'var(--white)', border: 'none', cursor: 'pointer', borderRadius: '4px',
              fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <List size={20} /> Menu Management
          </button>
          <button 
            onClick={() => setActiveTab('sales')}
            style={{ 
              padding: '15px', textAlign: 'left', backgroundColor: activeTab === 'sales' ? 'var(--gold-crayola)' : 'var(--eerie-black-1)',
              color: activeTab === 'sales' ? 'var(--smoky-black-1)' : 'var(--white)', border: 'none', cursor: 'pointer', borderRadius: '4px',
              fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px'
            }}
          >
            <DollarSign size={20} /> Sales
          </button>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, backgroundColor: 'var(--eerie-black-1)', padding: '30px', borderRadius: '8px' }}>
          {activeTab === 'menu' && (
            <div>
              <h3 className="headline-3" style={{ color: 'var(--gold-crayola)', marginBottom: '20px' }}>Add New Menu Item</h3>
              
              <form onSubmit={handleAddItem} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Item Name</label>
                  <input required type="text" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="input-field" style={{ width: '100%', padding: '10px', backgroundColor: 'var(--smoky-black-1)', color: 'white', border: '1px solid var(--white-alpha-20)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Price ($)</label>
                  <input required type="number" step="0.01" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="input-field" style={{ width: '100%', padding: '10px', backgroundColor: 'var(--smoky-black-1)', color: 'white', border: '1px solid var(--white-alpha-20)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Category</label>
                  <input type="text" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} placeholder="e.g. Seasonal, New" className="input-field" style={{ width: '100%', padding: '10px', backgroundColor: 'var(--smoky-black-1)', color: 'white', border: '1px solid var(--white-alpha-20)' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Description</label>
                  <textarea required value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} className="input-field" style={{ width: '100%', padding: '10px', backgroundColor: 'var(--smoky-black-1)', color: 'white', border: '1px solid var(--white-alpha-20)', minHeight: '80px' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Item Image</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <label style={{ cursor: 'pointer', backgroundColor: 'var(--smoky-black-1)', padding: '10px 20px', border: '1px solid var(--gold-crayola)', color: 'var(--gold-crayola)', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <ImageIcon size={20} /> Choose Image
                      <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                    </label>
                    <span style={{ color: 'var(--white-alpha-60)' }}>{imageFile ? imageFile.name : 'No image selected'}</span>
                  </div>
                </div>
                
                <button type="submit" disabled={uploading} className="btn btn-primary" style={{ gridColumn: '1 / -1' }}>
                  <span className="text text-1"><Plus size={18} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} /> {uploading ? 'Adding Item...' : 'Add Item'}</span>
                  <span className="text text-2" aria-hidden="true"><Plus size={18} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} /> {uploading ? 'Adding Item...' : 'Add Item'}</span>
                </button>
              </form>

              <hr style={{ borderColor: 'var(--white-alpha-20)', marginBottom: '30px' }} />

              <h3 className="headline-3" style={{ color: 'var(--gold-crayola)', marginBottom: '20px' }}>Current Menu Items</h3>
              {loading ? <p>Loading items...</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {menuItems.map(item => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', padding: '15px', backgroundColor: 'var(--smoky-black-1)', borderRadius: '8px', border: '1px solid var(--white-alpha-20)' }}>
                      <img src={item.image_url || "/assets/images/menu-1.png"} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '50%', marginRight: '20px' }} />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '18px', color: 'var(--white)' }}>{item.name}</h4>
                        <p style={{ margin: '5px 0 0 0', color: 'var(--white-alpha-60)', fontSize: '14px' }}>${parseFloat(item.price).toFixed(2)} - {item.category}</p>
                      </div>
                      <button onClick={() => handleDeleteItem(item.id)} style={{ padding: '8px 15px', backgroundColor: 'transparent', border: '1px solid #ff4d4d', color: '#ff4d4d', borderRadius: '4px', cursor: 'pointer' }}>
                        Delete
                      </button>
                    </div>
                  ))}
                  {menuItems.length === 0 && <p style={{ color: 'var(--white-alpha-60)' }}>No items found.</p>}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sales' && (
            <div>
              <h3 className="headline-3" style={{ color: 'var(--gold-crayola)', marginBottom: '20px' }}>Sales Overview</h3>
              {/* Simple sales display */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ flex: 1, backgroundColor: 'var(--smoky-black-1)', padding: '20px', borderRadius: '8px', border: '1px solid var(--gold-crayola)', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--white-alpha-60)', margin: '0 0 10px 0' }}>Total Revenue</h4>
                  <p style={{ fontSize: '32px', color: 'var(--gold-crayola)', margin: 0, fontWeight: 'bold' }}>
                    ${sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0).toFixed(2)}
                  </p>
                </div>
                <div style={{ flex: 1, backgroundColor: 'var(--smoky-black-1)', padding: '20px', borderRadius: '8px', border: '1px solid var(--white-alpha-20)', textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--white-alpha-60)', margin: '0 0 10px 0' }}>Total Orders</h4>
                  <p style={{ fontSize: '32px', color: 'var(--white)', margin: 0, fontWeight: 'bold' }}>
                    {sales.length}
                  </p>
                </div>
              </div>

              <h4 style={{ color: 'var(--white)', marginBottom: '15px' }}>Recent Orders</h4>
              {loading ? <p>Loading sales...</p> : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--white-alpha-20)', textAlign: 'left' }}>
                      <th style={{ padding: '10px', color: 'var(--gold-crayola)' }}>Date</th>
                      <th style={{ padding: '10px', color: 'var(--gold-crayola)' }}>Order ID</th>
                      <th style={{ padding: '10px', color: 'var(--gold-crayola)' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map(sale => (
                      <tr key={sale.id} style={{ borderBottom: '1px solid var(--white-alpha-20)' }}>
                        <td style={{ padding: '15px 10px', color: 'var(--white-alpha-60)' }}>
                          {new Date(sale.created_at).toLocaleString()}
                        </td>
                        <td style={{ padding: '15px 10px', color: 'var(--white)' }}>{sale.id.substring(0,8)}...</td>
                        <td style={{ padding: '15px 10px', color: 'var(--white)', fontWeight: 'bold' }}>${parseFloat(sale.total_amount).toFixed(2)}</td>
                      </tr>
                    ))}
                    {sales.length === 0 && (
                      <tr>
                        <td colSpan="3" style={{ padding: '20px 10px', textAlign: 'center', color: 'var(--white-alpha-60)' }}>No sales recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
