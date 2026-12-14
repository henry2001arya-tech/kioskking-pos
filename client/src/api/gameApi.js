import axios from 'axios';
import { getCustomerUID } from '../utils/customer';

const API_BASE =
  import.meta.env.DEV
    ? `http://${window.location.hostname}:4000`
    : import.meta.env.VITE_API_URL;

// =========================================
// GET CUSTOMER
// =========================================

export async function getCustomer() {

    const customer_uid = getCustomerUID();

    const { data } = await axios.get(
        `${API_BASE}/game/customer/${customer_uid}`
    );

    return data;
}

// =========================================
// REGISTER CUSTOMER
// =========================================

export async function registerCustomer(formData) {

    const customer_uid = getCustomerUID();

    const { data } = await axios.post(
        `${API_BASE}/game/register`,
        {
            customer_uid,
            name: formData.name,
            phone: formData.phone,
            birthDay: formData.birthDay,
            birthMonth: formData.birthMonth
        }
    );

    return data;
}

// =========================================
// GAME DASHBOARD
// =========================================

export async function getGameDashboard() {

  const customer_uid = getCustomerUID();

  const { data } = await axios.get(
      `${API_BASE}/game/dashboard/${customer_uid}`
  );

  return data;
}

// =========================================
// SAVE SCORE
// =========================================

export async function saveScore(score) {

    const customer_uid = getCustomerUID();

    const { data } = await axios.post(
        `${API_BASE}/game/save`,
        {
            customer_uid,
            score
        }
    );

    return data;
}

// =========================================
// LEADERBOARD
// =========================================

export async function getLeaderboard() {

    const { data } = await axios.get(
        `${API_BASE}/game/leaderboard`
    );

    return data;
}