const API_BASE = "/api";

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, options);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  return response.json();
}

export async function getSurahs() {
  return request("/surahs");
}

export async function getSurah(number) {
  return request(`/surah/${number}`);
}

export async function searchQuran(query) {
  return request(`/search?q=${encodeURIComponent(query)}`);
}

export async function getRandomAyah() {
  return request("/random");
}

export async function getWords(surah, ayah) {
  return request(`/words/${surah}/${ayah}`);
}

export async function getTafsir(tafsir, surah, ayah) {
  return request(`/tafsir/${tafsir}/surah/${surah}/ayah/${ayah}`);
}

export async function getProgress(userId) {
  return request(`/progress/${userId}`);
}

export async function updateProgress(userId, data) {
  return request(`/progress/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function addFavorite(userId, surah, ayah) {
  return request(`/favorites/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ surah, ayah }),
  });
}

export async function removeFavorite(userId, surah, ayah) {
  return request(`/favorites/${userId}/${surah}/${ayah}`, {
    method: "DELETE",
  });
}