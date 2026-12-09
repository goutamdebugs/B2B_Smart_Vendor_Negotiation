import axios from 'axios'
const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL:API_URL,
    headers:{
            'Content-Type' : 'application/json',
        },
});

api.interceptors.request.use(
    (config)=>{
        const token = localStorage.getItem('accessToken');
        if(token){
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error)
    }
);

api.interceptors.response.use(
    (response)=>response,
    (error)=>{
        if(error.response && error.response?.status=== 401){
            console.error(`Token expire or unvalide`)
        }
        return Promise.reject(error)
    }
)

export default api;