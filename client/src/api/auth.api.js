import api from "./api";

export const authApi = {
    buyerLogin: async (x)=>{
        const response = await api.post('/auth/buyer/login',x);
        const data = response.data;
        console.log(data)
        return data.Result;
        
        //get data (accessToken, RefreshToken)
    },
    vendorLogin: async (x)=>{
        const response = await api.post('/auth/vendor/login',x)
        console.log(response.data)
        return response.data.Result;
    },
    getBuyerProfile: async ()=>{
        const response = await api.get('/buyer/profile')
        const data = response.data;
        console.log(data)
        return data.Result;
    },
    getVendorProfile: async () => {
    const response = await api.get('/vendor/profile');
    // console.log(response.data)
    return response.data.Result;
    }
}