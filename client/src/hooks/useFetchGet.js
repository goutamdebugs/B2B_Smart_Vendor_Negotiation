import axios from "axios"
import { useEffect, useState } from "react"

export const useFetchGet=(url)=>{
    const [data,setData] = useState(null)
    const[loading, setLoading] = useState(true)
    const [error,setError] = useState(null)
    
    const fetchData = async()=>{
            try {
                setLoading(true)
                const responce = await axios.get(url)
                setData(responce)
            } catch (err) {
                setError(err.message)
            }finally{
                setLoading(false)
            }
        }
    useEffect(()=>{
        fetchData()
    },[url])

    return {data,loading,error}
     
}