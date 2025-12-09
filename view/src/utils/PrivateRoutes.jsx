
import React from 'react'
import { useAuth } from '../context/authContext'
import {Navigate} from 'react-router-dom'
const PrivateRoutes = ({children}) => {
  
    const {User, loading}= useAuth()
    if(loading){
       return <div>Loading ....</div>
    }


    return User ? children : <Navigate to="/login" />




}

export default PrivateRoutes






