import axios from 'axios'

const api=axios.create({
    baseURL:import.meta.env.VITE_API_URL2,
withCredentials:true,
timeout: 30_000,
});



export default api;
