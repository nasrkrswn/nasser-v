const fs = require('fs');

try {
  let html = fs.readFileSync('template_backup/index.html', 'utf8');

  // Extract the body content
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) {
    console.log('No body found');
    process.exit(1);
  }
  let body = bodyMatch[1];

  // Remove the preloader as it might cause infinite loading if JS doesn't remove it properly
  body = body.replace(/<div class="preload" data-preaload>[\s\S]*?<\/div>/, '');

  // Convert class to className
  body = body.replace(/class=/g, 'className=');
  body = body.replace(/for=/g, 'htmlFor=');
  body = body.replace(/tabindex=/g, 'tabIndex=');
  body = body.replace(/autocomplete=/g, 'autoComplete=');
  body = body.replace(/datetime=/g, 'dateTime=');
  
  // Fix self-closing tags
  const selfClosingTags = ['img', 'input', 'br', 'hr', 'source'];
  selfClosingTags.forEach(tag => {
    const regex = new RegExp('<' + tag + '([^>]*?)(?<!/)>', 'gi');
    body = body.replace(regex, '<' + tag + '$1 />');
  });

  // Style attributes
  body = body.replace(/style="(.*?)"/g, (match, p1) => {
    const rules = p1.split(';').filter(r => r.trim());
    const styleObj = rules.map(r => {
      const [key, val] = r.split(':').map(s => s.trim());
      if(!key) return '';
      return `'${key}': '${val}'`;
    }).join(', ');
    return `style={{ ${styleObj} }}`;
  });

  // Remove comments as JSX doesn't support HTML comments natively
  body = body.replace(/<!--[\s\S]*?-->/g, '');

  // Replace the static menu list with our dynamic one
  const menuSectionStart = body.indexOf('<ul className="grid-list">', body.indexOf('id="menu"'));
  const menuSectionEnd = body.indexOf('</ul>', menuSectionStart) + 5;

  if (menuSectionStart !== -1) {
    const dynamicMenu = `
                {loading ? (
                  <p className="text-center" style={{ color: 'var(--gold-crayola)' }}>Loading menu...</p>
                ) : menuItems.length === 0 ? (
                  <p className="text-center" style={{ color: 'var(--white)' }}>No items available yet. Please check back later.</p>
                ) : (
                  <ul className="grid-list">
                    {menuItems.map((item) => (
                      <li key={item.id}>
                        <div className="menu-card hover:card">
                          <figure className="card-banner img-holder" style={{ '--width': 100, '--height': 100 }}>
                            <img 
                              src={item.image_url || "/assets/images/menu-1.png"} 
                              width="100" height="100" loading="lazy" 
                              alt={item.name} className="img-cover" 
                            />
                          </figure>
                          <div>
                            <div className="title-wrapper">
                              <h3 className="title-3">
                                <span className="card-title">{item.name}</span>
                              </h3>
                              {item.category && <span className="badge label-1">{item.category}</span>}
                              <span className="span title-2">\${parseFloat(item.price).toFixed(2)}</span>
                            </div>
                            <p className="card-text label-1">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
  `;
    body = body.substring(0, menuSectionStart) + dynamicMenu + body.substring(menuSectionEnd);
  }

  // Add the Admin Login link to the navbar
  // Find the first </ul> inside navbar-list
  const navbarList = body.indexOf('</ul>', body.indexOf('<ul className="navbar-list">'));
  if (navbarList !== -1) {
    const adminLink = `
            <li className="navbar-item">
              <Link to="/login" className="navbar-link hover-underline">
                <div className="separator"></div>
                <span className="span">Admin Login</span>
              </Link>
            </li>
  `;
    body = body.substring(0, navbarList) + adminLink + body.substring(navbarList);
  }

  // Find all <ion-icon> and make sure they are self-closing or empty
  // Actually, standard HTML has <ion-icon name="..."></ion-icon>, JSX handles that fine.

  // Let's create the final JSX file
  const jsxContent = `import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';

export default function GuestMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
    
    // Dynamically load the script.js so it runs after render
    const script = document.createElement('script');
    script.src = '/assets/js/script.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      document.body.removeChild(script);
    }
  }, []);

  const fetchMenu = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMenuItems(data || []);
    } catch (error) {
      console.error('Error fetching menu:', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      ${body}
    </>
  );
}`;

  fs.writeFileSync('src/pages/GuestMenu.jsx', jsxContent);
  console.log('GuestMenu.jsx generated successfully.');
} catch (e) {
  console.error(e);
}
