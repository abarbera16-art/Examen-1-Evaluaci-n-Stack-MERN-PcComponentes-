const GEO_API_URL = 'http://localhost:3003/api/GeoApi';

async function solicitarAccessToken() {
    const response = await fetch(`${GEO_API_URL}/GetAccessToken`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${btoa('AnonymousGeoApi:tryHarder')}`
        },
        body: JSON.stringify({ solicitud: 'accessToken' })
    });

    const respuesta = await response.json();
    if (!response.ok || respuesta.codigo !== 0) {
        throw new Error(respuesta.mensaje || 'No se pudo obtener el token de GeoAPI');
    }

    return respuesta.datos.accessToken;
}

async function solicitarDatos(endpoint) {
    const accessToken = await solicitarAccessToken();
    const response = await fetch(`${GEO_API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });

    const respuesta = await response.json();
    if (!response.ok || respuesta.codigo !== 0) {
        throw new Error(respuesta.mensaje || 'Error al consultar GeoAPI');
    }

    return respuesta.datos;
}

export default class GeoApiService {
    static async getProvincias() {
        const { provincias } = await solicitarDatos('/Provincias');
        return provincias;
    }

    static async getPoblaciones(codProv) {
        const { poblaciones } = await solicitarDatos(
            `/Poblaciones?codProv=${encodeURIComponent(codProv)}`
        );
        return poblaciones;
    }
}