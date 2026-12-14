import axios from 'axios'

const API =
  import.meta.env.MODE === 'development'
    ? `http://${window.location.hostname}:4000`
    : import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: API
})

// AUTO ATTACH JWT

api.interceptors.request.use(

  (config) => {

    const token =
      localStorage.getItem('token')

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`
    }

    return config
  }
)

export default api