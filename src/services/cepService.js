export const CepService = {
  normalize(cep) {
    return String(cep || '').replace(/\D/g, '').slice(0, 8);
  },

  async lookup(cep) {
    const normalized = this.normalize(cep);
    if (normalized.length !== 8) throw new Error('CEP inválido. Informe 8 dígitos.');

    const url = `https://viacep.com.br/ws/${normalized}/json/`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Falha ao consultar CEP. Tente novamente.');

    const data = await res.json();
    if (data?.erro) throw new Error('CEP não encontrado.');

    const street = data?.logradouro || '';
    const district = data?.bairro || '';
    const city = data?.localidade || '';
    const state = data?.uf || '';

    const parts = [
      street,
      district ? `${district}` : '',
      city && state ? `${city}/${state}` : city || state || ''
    ].filter(Boolean);

    return {
      cep: normalized,
      street,
      district,
      city,
      state,
      formatted: parts.join(' - ')
    };
  }
};
