import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { memo, useState } from 'react';

const Sidebar = ({isOpen}) => {
  const { user, role } = useAuth();
  const [test, setTest] = useState(0);
  
  console.log("sidebar is rendering");
  
  return (
    <aside 
     
      className={`${isOpen ? 'w-64' : 'w-16'} bg-slate-100 p-5 min-h-[calc(100vh-65px)] transition-all duration-300`}
    >
      <ul className="list-none p-0">
        {role === 'buyer' && (
          <ul className="list-none p-0">
            <li className="mb-4">
              <Link to="/buyer/dashboard" className="no-underline text-gray-700 font-bold">
                {isOpen ? 'Dashboard' : '📊'}
              </Link>
            </li>
            <li className="mb-4">
              <Link to="/buyer/requests" className="no-underline text-gray-700 font-bold">
                {isOpen ? 'Request' : '📝'}
              </Link>
            </li>
          </ul>
        )}
      </ul>
    </aside>
  );
};

export default memo(Sidebar);