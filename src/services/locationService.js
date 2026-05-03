export const LocationService = {
  getCurrentPosition(options = {}) {
    const getOnce = (opts) =>
      new Promise((resolve, reject) => {
        if (!('geolocation' in navigator)) {
          reject(new Error('Geolocalização não disponível neste dispositivo/navegador.'));
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy
            });
          },
          (err) => {
            const msgByCode = {
              1: 'Permissão de localização negada. Ative a permissão do navegador e tente novamente.',
              2: 'Localização indisponível. Verifique se o dispositivo está com serviços de localização ativos.',
              3: 'Tempo esgotado ao obter localização. Tente novamente (ou use o endereço manualmente).'
            };
            const mapped = msgByCode?.[err?.code] || err?.message || 'Não foi possível obter a localização.';
            const e = new Error(mapped);
            e.code = err?.code;
            reject(e);
          },
          opts
        );
      });

    const base = {
      enableHighAccuracy: false,
      timeout: 20000,
      maximumAge: 60000
    };

    const firstTry = { ...base, ...options };
    const fallbackTry = {
      ...base,
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 0,
      ...options
    };

    return getOnce(firstTry).catch((err) => {
      if (err?.code === 3) return getOnce(fallbackTry);
      return Promise.reject(err);
    });
  },

  async reverseGeocode({ lat, lng }) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Falha ao buscar endereço pela localização.');
    const data = await res.json();
    return data?.display_name || '';
  },

  async getAddressFromCurrentLocation() {
    const coords = await this.getCurrentPosition();
    let address = '';
    try {
      address = await this.reverseGeocode(coords);
    } catch {
      address = '';
    }
    return { coords, address };
  }
};
