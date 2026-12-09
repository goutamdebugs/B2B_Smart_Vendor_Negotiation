import api from "./api"
export const categoryApi = {
    getAllCatagories : async () =>{
        const response = await api.get("/categories")
        console.log(response.data.Result)
        return response.data.Result;
    }
}

