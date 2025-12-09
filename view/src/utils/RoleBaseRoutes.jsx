
import React from 'react'
import { useAuth } from '../context/authContext';
import { Navigate } from 'react-router-dom';

const RoleBaseRoutes = ({children, requiredRole}) => {
    const {User, loading} = useAuth();
    if(loading){
       return <div>Loading ...</div>

    }
    if(!requiredRole.includes(User.role)){
       return <Navigate to="/unauthorized"/>

    }

    return User ? children : <Navigate to="/login" />

 
}

export default RoleBaseRoutes

