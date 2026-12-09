import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useState, useCallback, useEffect } from 'react';

const DashboardLayout = () => {
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const[test,setTest]=useState(0)
  console.log("dashbord rendering-")
  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
    
      <Navbar toggleSidebar={toggleSidebar} />
      <button onClick={()=>setTest(test+1)}>clickk</button>
      <div className="flex flex-1">
        <Sidebar isOpen={isSidebarOpen} />
        <main className="flex-1 p-6 bg-gray-50 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;