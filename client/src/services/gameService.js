import { getCustomerUID } from "../utils/customer";

const API_BASE = import.meta.env.VITE_API_URL;

async function api(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, options);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export async function getLeaderboard() {
  return api("/game/leaderboard");
}

export async function getCustomer() {
  const uid = getCustomerUID();

  const data = await api(`/game/customer/${uid}`);

  return {
    uid,
    ...data,
  };
}
export async function saveGameScore({
    customerUid,
    score,
  }) {
    return api("/game/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer_uid: customerUid,
        score,
      }),
    });
  }
  export async function saveCustomerScore({
    name,
    phone,
    birthDay,
    birthMonth,
  }) {
    return api("/game/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer_uid: getCustomerUID(),
        name,
        phone,
        birthDay,
        birthMonth,
      }),
    });
  }

export async function saveAnonymousScore({
  customerUid,
  score,
}) {
  return api("/game/save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customer_uid: customerUid,
      score,
    }),
  });
}