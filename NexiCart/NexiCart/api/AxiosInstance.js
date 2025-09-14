import axios from "axios";

const API = __DEV__ 
  ? "http://10.0.2.2:8080/api/v1" // local dev
  : "https://naxicart-production.up.railway.app/api/v1"; // production

  const AxiosInstance = axios.create({
    baseURL:API,
    headers:{
        "Content-Type": "application/json",
    }
  })

  export default AxiosInstance;