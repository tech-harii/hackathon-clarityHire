import React, { useState } from 'react'

type MenuItem = {
  id: string
  label: string
  children?: Array<{ id: string; label: string }>
}

const menu: MenuItem[] = [
  { id: 'analytics', label: 'Analytics', children: [ { id:'a1', label:'Overview' }, { id:'a2', label:'Traffic' } ] },
  { id: 'settings', label: 'Settings', children: [ { id:'s1', label:'User Settings' }, { id:'s2', label:'Preferences' } ] },
  { id: 'reports', label: 'Reports', children: [ { id:'r1', label:'Monthly' }, { id:'r2', label:'Quarterly' } ] },
]

const CollapsibleItem: React.FC<{ item: MenuItem }> = ({ item }) => {
  const [open, setOpen] = useState<boolean>(false)
  return (
    <div className="nav-group" aria-label={item.label}>
      <div className="nav-item" onClick={()=>setOpen(!open)} style={{ cursor:'pointer' }}>
        {item.label}
        <span className="chev" style={{ marginLeft: 6 }}>{open ? '▾' : '▸'}</span>
      </div>
      {open && item.children && (
        <div className="nav-children">
          {item.children.map(c => (
            <div key={c.id} className="nav-child">{c.label}</div>
          ))}
        </div>
      )}
    </div>
  )
}

const RecruiterNav: React.FC = () => {
  return (
    <nav className="recruiter-nav" aria-label="Recruiter Navigation">
      {menu.map(m => (
        <CollapsibleItem key={m.id} item={m} />
      ))}
    </nav>
  )
}

export default RecruiterNav
