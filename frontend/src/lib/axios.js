import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL;

if (!apiUrl) {
  throw new Error('Missing VITE_API_URL environment variable');
}
const axiosInstance= axios.create({
    baseURL: apiUrl,
    withCredentials: true,  //* browser will send cookies along with requests
});

export default axiosInstance;