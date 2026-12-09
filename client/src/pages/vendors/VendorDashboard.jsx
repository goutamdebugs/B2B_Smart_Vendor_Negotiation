import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
export  default function VendorDashboard(){
    const {user,logout} = useAuth();
    const navigate = useNavigate()
    
    const handelLogOut = () =>{
        logout()
        navigate('/login')
    }
   
    console.log(`------vendor------`,user)
    return (
        <div>
            <div>
                <h2>
                    --Profile Information--
                </h2>
                <h3>
                    Company Name:{user.companyName}
                </h3>
                 <h3>
                    Contact Person:{user.contactPerson}
                </h3>
                 <h3>
                    Phone:{user.phone} 
                </h3>
                <h3>
                    Email:{user.email}
                </h3>
                <h3>
                    Active Status:{user.isActive}
                </h3>

                
            </div>


            <div className="catagories">
                <h2>
                    ----catagories---
                </h2>
                <ul>
                    {user?.categories.map((categories)=>{
                    return(
                        <p key={categories.id}>
                            <strong>Name</strong>:{categories.name}  <strong>Descripton :</strong>{categories.description}
                        </p>
                    )
                })}
                </ul>
            </div>
            <button onClick={handelLogOut}>LogOut</button>

        </div>
    )
}