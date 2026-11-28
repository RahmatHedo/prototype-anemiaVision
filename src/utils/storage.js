import { request } from '../api/client';

const query = (params = {}) => {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );
  if (entries.length === 0) return '';
  return `?${entries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')}`;
};

export async function loginUser(credentials) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: credentials,
    skipUnauthorized: true,
  });
  return { token: data.token, user: data.user };
}

export async function registerUser(values) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: values,
    skipUnauthorized: true,
  });
  return { token: data.token, user: data.user };
}

export async function getCurrentUser() {
  const data = await request('/auth/me');
  return data.user;
}

export async function updateProfile(values) {
  const data = await request('/auth/profil', { method: 'PUT', body: values });
  return data.user;
}

export async function getUsers(params) {
  const data = await request(`/users${query(params)}`);
  return data.users || [];
}

export async function getUser(id) {
  const data = await request(`/users/${encodeURIComponent(id)}`);
  return data.user;
}

export async function createUser(values) {
  const data = await request('/users', { method: 'POST', body: values });
  return data.user;
}

export async function updateUser(id, values) {
  const data = await request(`/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: values,
  });
  return data.user;
}

export async function resetUserPassword(id, password) {
  return request(`/users/${encodeURIComponent(id)}/reset-password`, {
    method: 'POST',
    body: { password },
  });
}

export async function deleteUser(id) {
  return request(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getSiswa(params) {
  const data = await request(`/siswi${query(params)}`);
  return data.siswi || [];
}

export async function getSiswaById(id) {
  const data = await request(`/siswi/${encodeURIComponent(id)}`);
  return data.siswi;
}

export async function getKader(params) {
  const data = await request(`/kader${query(params)}`);
  return data.kader || [];
}

export async function getSesi(params) {
  const data = await request(`/sesi-skrining${query(params)}`);
  return data.sesi || [];
}

export async function getSesiById(id) {
  const data = await request(`/sesi-skrining/${encodeURIComponent(id)}`);
  return data.sesi;
}

export async function createSesi(values) {
  const data = await request('/sesi-skrining', { method: 'POST', body: values });
  return data.sesi;
}

export async function updateSesi(id, values) {
  const data = await request(`/sesi-skrining/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: values,
  });
  return data.sesi;
}

export async function deleteSesi(id) {
  return request(`/sesi-skrining/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getSkrining(params) {
  const data = await request(`/skrining${query(params)}`);
  return data.skrining || [];
}

export async function getSkriningById(id) {
  const data = await request(`/skrining/${encodeURIComponent(id)}`);
  return data.skrining;
}

export async function saveSkrining(values) {
  const data = await request('/skrining', { method: 'POST', body: values });
  return data.skrining;
}

export async function updateSkrining(id, values) {
  const data = await request(`/skrining/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: values,
  });
  return data.skrining;
}

export async function deleteSkrining(id) {
  return request(`/skrining/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getPemberian(params) {
  const data = await request(`/pemberian-obat${query(params)}`);
  return data.pemberian || [];
}

export async function getPemberianById(id) {
  const data = await request(`/pemberian-obat/${encodeURIComponent(id)}`);
  return data.pemberian;
}

export async function savePemberian(values) {
  const data = await request('/pemberian-obat', { method: 'POST', body: values });
  return data.pemberian;
}

export async function updatePemberian(id, values) {
  const data = await request(`/pemberian-obat/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: values,
  });
  return data.pemberian;
}

export async function deletePemberian(id) {
  return request(`/pemberian-obat/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getMinum(params) {
  const data = await request(`/minum-obat${query(params)}`);
  return data.minum || [];
}

export async function getMinumById(id) {
  const data = await request(`/minum-obat/${encodeURIComponent(id)}`);
  return data.minum;
}

export async function saveMinum(values) {
  const data = await request('/minum-obat', { method: 'POST', body: values });
  return data.minum;
}

export async function updateMinum(id, values) {
  const data = await request(`/minum-obat/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: values,
  });
  return data.minum;
}

export async function deleteMinum(id) {
  return request(`/minum-obat/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getDashboard() {
  return request('/analytics/dashboard');
}

export async function getSesiAnalytics() {
  const data = await request('/analytics/sesi');
  return data.sesi || [];
}

export async function getKaderAnalytics() {
  return request('/analytics/kader');
}

export async function getSiswaDetail(id) {
  return request(`/analytics/siswi/${encodeURIComponent(id)}`);
}
