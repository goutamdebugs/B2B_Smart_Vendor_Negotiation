import { memo } from "react"
import { useAuth } from "../../hooks/useAuth"

const Navbar = ({toggleSidebar})=>{
  const {user,role,logout} = useAuth()
  const handelLockOut=()=>{
    logout()
    window.location.href = "/login"
  }

  const displayName = role==="buyer"?user.companyName:user.firstName;

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 30px', backgroundColor: '#1e293b', color: 'white' }}>
      
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
       
        <button onClick={toggleSidebar} style={{ padding: '5px 10px', cursor: 'pointer', background: '#334155', color: 'white', border: 'none', borderRadius: '4px' }}>
          ☰
        </button>
        <h2 style={{ margin: 0 }}>B2B Procurement</h2>
      </div>

      <div>
        <span style={{ marginRight: '20px' }}>Welcome, {displayName}</span>
        <button onClick={handelLockOut} style={{ padding: '5px 15px', cursor: 'pointer', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}>
          Logout
        </button>
      </div>
    </nav>
  );

}





export default memo(Navbar);


